import {seedRandom} from './sound.js'

// Metres in the vertical plane of the cairn. Each outline also drives its mesh.
export const site={x:3.32,z:48.14}
export const nearRocks=g=>g.mode==='play'&&!g.home&&!g.busy&&!g.nav&&g.dist(site.x,site.z)<2.45
export const shapes=[
 ['Sand',.51,.148,.38,.35,.02,3.8,0xd6a36c],
 ['Slate',.46,.125,.34,.32,-.02,3.1,0x454954],
 ['Granite',.405,.164,.31,.26,.02,2.4,0x868599],
 ['Rust',.316,.132,.237,.19,-.024,1.4,0xbc6042],
 ['Pearl',.225,.114,.158,.13,.012,1.9,0xffe8bc]
].map(([name,w,h,b,t,s,m,color])=>({name,w,h,m,color,points:[
 [-b,-h],[b,-h],[w*.94,-h*.61],[w,-h*.14],[w*.92,h*.46],[t+s,h],[s-t,h],[-w*.89,h*.67],[-w,h*.12],[-w*.965,-h*.49]
]}))
const dt=1/120,limit=x=>Math.max(-1.33,Math.min(1.33,x))
const names=['Pebble Patch','Slate Shelf','Honey Ridge','Quartz Peak','Needle Point','Eagle Rock']
export const stackName=n=>names[(n-1)%names.length]
function quarry(number){
 const tier=Math.min(5,number-1),rand=seedRandom(Math.imul(number,2654435761))
 const width=.61-tier*.081,x=tier?(number%2?-1:1)*(.12+.044*tier+.1*rand()):0
 const stand={x,y:0,a:0,width,points:[[-width,0],[width,0],[width+.08,-.08],[-width-.08,-.08]]}
 const stones=shapes.map(s=>{
   const sx=1-tier*(.025+.065*rand()),sy=1+tier*(rand()-.5)*.056
   // Leave room on both sides of center for discrete D-pad steps on
   // consecutive stones. The ledges can still be asymmetric.
   const top=s.points[5][0]*sx,left=s.points[6][0]*sx
   const margin=Math.min(.072,(top-left)*.5)
   const skew=Math.max((margin-top)/s.h,Math.min((-margin-left)/s.h,tier*(rand()-.5)*.22))
   return {...s,sx,sy,skew,w:s.w*sx,h:s.h*sy,m:s.m*sx*sy,
     points:s.points.map(([x,y])=>[x*sx+y*skew,y*sy]),
     tilt:tier*(.05+.065*rand()),flip:tier&&rand()<.5?-1:1}
 })
 return {stand,stones,tier}
}
export function outline(p){
 const c=Math.cos(p.a),s=Math.sin(p.a)
 return p.points.map(([x,y])=>[p.x+c*x-s*y,p.y+s*x+c*y])
}
// The first contact of two convex polygons translated vertically is a
// vertex against an edge. Test both directions, including shared endpoints.
function contact(p,q){
 const a=outline(p),b=outline(q)
 let gap=Infinity,pivot=0
 function scan(points,edges,sign){
  for(const [x,y] of points)for(let i=0;i<edges.length;i++){
   const [u,v]=edges[i],[r,s]=edges[(i+1)%edges.length]
   if(x<Math.min(u,r)-1e-8||x>Math.max(u,r)+1e-8||Math.abs(r-u)<1e-8)continue
   const d=sign*(y-v-(s-v)*(x-u)/(r-u))
   if(d<gap){gap=d;pivot=x}
  }
 }
 scan(a,b,1);scan(b,a,-1)
 return {gap,pivot}
}
function landing(p,layers,base){
 let gap=Math.min(...outline(p).map(v=>v[1]))+.08,support=null,pivot=p.x
 for(const q of [base,...layers]){
  const hit=contact(p,q)
  if(hit.gap<gap){gap=hit.gap;support=q;pivot=hit.pivot}
 }
 return {y:p.y-gap,support,pivot}
}
function joint(p,q,base){
 const a=outline(p),b=outline(q)
 // Intersect the actual bearing faces once the dropped stone has rocked flat.
 const left=Math.max(a[0][0],b[q===base?0:6][0]),right=Math.min(a[1][0],b[q===base?1:5][0])
 return {left,right}
}
function overload(layers,base){
 let mass=0,moment=0
 for(let i=layers.length-1;i>=0;i--){
  const p=layers[i],q=layers[i-1]||base
  mass+=p.m;moment+=p.m*p.x
  const {left,right}=joint(p,q,base),x=moment/mass
  if(x<left||x>right)return {i,edge:x<left?left:right,dir:x<left?-1:1}
 }
}
export class Stack{
 constructor(hit=()=>{},win=()=>{},number=1){
  this.number=number;Object.assign(this,quarry(number))
  this.streak=this.best=this.hints=0
  this.hit=hit;this.win=win;this.layers=[];this.fallen=[];this.phase='choose'
  this.selected=0;this.time=this.clock=this.beat=this.spills=this.balance=0
 }
 get points(){return Math.max(100,1000+this.best*100+Math.max(0,600-Math.floor((this.finished??this.time)*6))-this.spills*60-this.hints*20)}
 stone(i,x=0,a=0){return {i,x,a,y:0,v:0,vy:0,spin:0,...this.stones[i]}}
 get loose(){return shapes.map((_,i)=>i).filter(i=>!this.layers.some(p=>p.i===i)&&this.held?.i!==i&&!this.fallen.some(p=>p.i===i))}
 get top(){return this.layers.at(-1)||this.stand}
 get height(){return this.top.y+(this.top.h||0)}
 choose(dir){
  const a=this.loose
  this.selected=a[(a.indexOf(this.selected)+dir+a.length)%a.length]
  this.hint=null
 }
 pickup(){
  // Start outside the current bearing face, even on a leaning tower.
  // A retry repeats the same challenge until the support changes.
  const i=this.selected,n=this.layers.length
  const [left,right]=this.top===this.stand?[-this.stand.width,this.stand.width]:[this.top.points[6][0],this.top.points[5][0]]
  const side=(n%2?-1:1)*this.stones[i].flip,margin=.26+.04*((i+2*n)%4)
  let x=this.top.x+(side>0?right+margin:left-margin)
  if(Math.abs(x)>1.25)x=this.top.x+(side>0?left-margin:right+margin)
  const angle=[.45,-.63,-.36,.72,-.54][i]
  this.held=this.stone(i,x,this.stones[i].flip*(angle+Math.sign(angle)*this.stones[i].tilt));this.phase='hold';this.tap=this.time;this.aim(0,0)
 }
 aim(dx,da){
  if(this.phase!=='hold')return
  const p=this.held
  p.x=limit(p.x+dx);p.a=Math.max(-1.45,Math.min(1.45,p.a+da))
  const low=Math.min(...outline({...p,y:0}).map(v=>v[1]))
  p.y=this.height+.21-low
  this.shadow=landing(p,this.layers,this.stand).y+low
 }
 suggest(){
  if(!this.hint)this.hints++
  const ids=this.held?[this.held.i,...this.loose]:this.loose
  for(const id of ids)for(let n=0;n<=134;n++){
   const p=this.stone(id,limit(this.stand.x+(n%2?-1:1)*Math.ceil(n/2)*.02))
   if(!overload([...this.layers,p],this.stand)){
    p.y=this.height+p.h
    this.hint=p;this.selected=this.held?.i??id;return
   }
  }
  this.hint=null
 }
 place(){
  this.phase='drop';this.hint=null;this.rest=0
 }
 retry(){
  this.fallen=[];this.held=null;this.phase='choose';this.selected=this.loose[0];this.hint=null
 }
 spill(start,dir,edge){
  this.spills++;this.streak=0;this.phase='spill';this.balance=0;this.elapsed=0
  this.fallen=this.layers.splice(start)
  if(this.held)this.fallen.push(this.held)
  this.held=null;this.dir=dir;this.edge=edge
  this.pivotY=this.height
  this.pivotTime=edge==null?0:.24
 }
 tick(seconds,dx=0,da=0){
  this.clock+=seconds
  while(this.clock+1e-10>=dt){
   this.clock-=dt;this.time+=dt
   if(this.phase==='hold'&&(dx||da))this.aim(dx*dt*1.14,da*dt*1.62)
   if(this.phase==='drop')this.drop()
   else if(this.phase==='spill')this.tumble()
   else if(this.phase==='balance'){
    if(overload(this.layers,this.stand))this.balance=0
    else if(++this.balance===360){this.phase='won';this.finished=this.time;this.win()}
   }else if(this.phase==='won')this.beat+=dt
  }
 }
 drop(){
  const p=this.held
  p.vy-=9.8*dt;p.y+=p.vy*dt
  const {y,support,pivot}=landing(p,this.layers,this.stand)
  if(p.y>y)return
  p.y=y
  if(p.vy<-.45)this.hit(-p.vy)
  p.vy*=-.115
  const dir=Math.sign(p.x-pivot)||Math.sign(p.x)||1
  // Only a shallow landing can rock onto the flat face. The smaller
  // upper ledges give less room to catch a tilted stone.
  const grip=.195-.018*this.layers.length-.009*this.tier
  if(support!==this.top||Math.abs(Math.tan(p.a))>grip||p.a*(p.x-pivot)<-.002){
   this.spill(this.layers.length,dir,support===this.top?pivot:null);return
  }
  if(Math.abs(p.a)>.002){
   p.a-=Math.sign(p.a)*Math.min(Math.abs(p.a),dt*2.7)
   p.y=landing(p,this.layers,this.stand).y;return
  }
  p.a=0;p.y=landing(p,this.layers,this.stand).y
  if(++this.rest<16)return
  this.layers.push(p);this.held=null
  const fail=overload(this.layers,this.stand)
  if(fail)this.spill(fail.i,fail.dir,fail.edge)
  else{
   this.best=Math.max(this.best,++this.streak)
   if(this.layers.length===5)this.phase='balance'
   else this.retry()
  }
 }
 tumble(){
  const d=this.dir
  this.elapsed+=dt
  for(const p of this.fallen){
   if(this.elapsed<this.pivotTime){
    const a=-d*dt*(.45+11*this.elapsed),x=p.x-this.edge,y=p.y-this.pivotY
    p.x=this.edge+x*Math.cos(a)-y*Math.sin(a)
    p.y=this.pivotY+y*Math.cos(a)+x*Math.sin(a);p.a+=a
    p.v=d*(1.14+2.3*y);p.spin=-d*(2.8+y);p.vy=-d*x*2
    continue
   }
   if(!p.free){p.free=true;if(!p.v){p.v=d*.52;p.spin=-d*2.5}}
   p.x+=dt*p.v;p.vy-=9.8*dt;p.y+=dt*p.vy;p.a+=dt*p.spin
   // Loose pieces deflect off ledges and each other on their way down.
   const supports=this.layers.filter(q=>p.y>=q.y)
   for(const q of this.fallen)if(q.y<p.y&&q!==p)supports.push(q)
   const hit=landing(p,supports,this.stand)
   if(p.y<hit.y){
    if(p.vy<-.62)this.hit(-p.vy)
    p.y=hit.y;p.vy=Math.abs(p.vy)*.19
    if(hit.support){p.v=d*Math.max(.88,Math.abs(p.v));p.spin=-d*2}
    else {
     p.spin*=.81;p.v*=.83
     if(Math.abs(p.v)<.46){
      const flat=Math.round(p.a/Math.PI)*Math.PI
      p.a+=(flat-p.a)*.14
      p.y=landing(p,supports,this.stand).y
     }
    }
   }
  }
  if(this.elapsed>1.6)this.retry()
 }
}
