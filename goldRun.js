import {seedRandom} from './sound.js'

// Unwrapped metres keep adjacent laps distinct even at the seam.
export const layout=[[0,0],[3,0],[4,2],[-3,2],[-5,1],[3,2],[4,-1],[-4,1],[-3,3],[3,2],
 [4,-1],[-3,-2],[-5,-2],[3,-2],[4,1],[-3,1],[-4,3],[3,3],[5,0],[-4,1],[-3,2],[3,0],[3,0],[3,0]]
export const step=40,length=step*layout.length
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function hoop(n,path=layout){
 const [x,y]=path[(n%24+24)%24]
 return {x:n!==0&&Math.hypot(x,y)<3.16?(x<0?-3.55:3.55):x,y,d:step*n+31}
}
export const hazards=[[4,'chimney',0,0],[6,'kite',0,1],[8,'line',0,-1],[14,'arch',0,2.9],[17,'branch',-3,1],[20,'wheel',2,0]]
const skies=[
 ['Treetop Trail',0x8fd1ef,0x89b659,[0x498858,0x77aa4b,0xa0bc4b]],
 ['Copper Valley',0xffcb8e,0xc99a53,[0xb74e31,0xe88134,0xffbf39]],
 ['Blue Harbor',0x86d7df,0x77b4a2,[0x286964,0x3e9688,0x7bc686]],
 ['Cherry Heights',0xffcbd5,0x9ec56a,[0xcf658b,0xf998ae,0xffc3ba]],
 ['Snowcap Pass',0xb9d4ff,0xe4f6ff,[0x38748b,0x92bcca,0xe8fbff]],
 ['Sunset Ridge',0xe298ad,0x93819e,[0x4c4674,0x885988,0xe38e81]]
]
export function flightCourse(number){
 const tier=Math.min(5,number-1)
 const [name,sky,grass,leaves]=skies[(number-1)%skies.length]
 const rand=seedRandom(Math.imul(number,2654435761))
 const phase=rand()*Math.PI*2
 const bend=d=>{
   const u=2*Math.PI*d/length
   if(number===1)return 18*Math.sin(2*u)+9*Math.sin(4*u)
   return 17*Math.sin(2*u)*Math.cos(phase)+10*Math.sin(3*u+phase)-10*Math.sin(phase)+5*Math.sin(5*u)
 }
 // Use paired banks and occasional reversals. Keep the other hoops outside
 // the assisted radius of a glider with its controls left at neutral.
 let side=rand()<.5?-1:1
 const path=number===1?layout:layout.map((_,j)=>{
   if(!j)return [0,0]
   if(rand()<.43+.075*tier)side=-side
   return [side*(3.2+rand()*(1+.24*tier)),Math.round(rand()*(3.5+.38*tier)-1.4-.2*tier)]
 })
 const blocks=number===1?hazards:hazards.map(([,type,x,y],j)=>{
   const index=2+j*4+Math.floor(rand()*3)
   return [index,type,type==='arch'?0:clamp(x+(rand()-.5)*3,-4,4),y]
 })
 return {number,tier,name,sky,grass,leaves,bend,path,blocks,speed:10+.52*tier,radius:2.15-.104*tier}
}
export function obstacles(d,t,pattern=hazards){
 return pattern.map(([i,type,x,y])=>({
  type,d:i*step+51+length*Math.round((d-i*step-51)/length),
  x:x+(type==='kite'?2*Math.sin(t*.84):0),y,
  w:type==='line'?3.5:type==='arch'?5:1.18,h:type==='arch'?.38:.95
 }))
}
export function contact(a,b,blocks=[]){
 const u=b.x-a.x,v=b.y-a.y,w=b.d-a.d
 const t=clamp(-(a.x*u+a.y*v+a.d*w)/(u*u+v*v+w*w||1),0,1)
 return Math.hypot(a.x+t*u,a.y+t*v,a.d+t*w)<1.64&&!blocks.some(o=>
   o.d>=Math.min(0,b.d)-.24&&o.d<=Math.max(0,b.d)+.24&&
   Math.abs(o.x-b.x*clamp(o.d/(b.d||1),0,1))<o.w&&Math.abs(o.y-b.y*clamp(o.d/(b.d||1),0,1))<o.h)
}
export class Flight{
 constructor(number=1){
  this.course=flightCourse(number)
  this.streak=this.best=this.bumps=0
  Object.assign(this,{x:0,y:0,d:0,vx:0,vy:0,t:0,lead:22+this.course.tier,n:0,hits:0,miss:0,boost:0,wobble:0,guide:0,flash:0,won:false})
 }
 get points(){
  // Cap scoring at one lap so circling indefinitely cannot farm points.
  return Math.max(0,100*Math.min(24,this.hits)+25*Math.min(24,this.best)-30*this.bumps+
    (this.won?Math.max(0,1500-Math.round(this.t*10)):0))
 }
 hoop(n){return hoop(n,this.course.path)}
 get target(){return this.hoop(this.n)}
 get radius(){return this.miss>=2?2.85:this.course.radius}
 get pip(){
  const n=Math.floor((this.lead-31)/step),a=this.hoop(n),b=this.hoop(n+1)
  const u=.5-.5*Math.cos(Math.PI*(this.lead-a.d)/step)
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,d:this.lead}
 }
 relative(){const p=this.pip;return {x:p.x-this.x,y:p.y-this.y,d:p.d-this.d}}
 update(dt,x,y){
  while(dt>1e-7&&!this.won){const h=Math.min(dt,1/120);this.move(h,x,y);dt-=h}
 }
 move(dt,x,y){
  const old=this.relative(),d=this.d,ox=this.x,oy=this.y
  this.t+=dt
  for(const k of ['wobble','guide','flash'])this[k]=Math.max(0,this[k]-dt)
  const f=1-Math.exp(-dt*9)
  this.vx+=(clamp(x,-1,1)*6-this.vx)*f
  this.vy+=(clamp(y,-1,1)*4.9-this.vy)*f
  this.x=clamp(this.x+this.vx*dt,-7,7);this.y=clamp(this.y+this.vy*dt,-3.5,4)
  this.d+=this.course.speed*dt+(this.wobble?0:1.8*Math.min(dt,this.boost))
  this.boost=Math.max(0,this.boost-dt)
  // When overtaken, Pip flies back alongside without teleporting.
  this.lead+=dt*(this.course.speed+clamp(-old.d*1.8,0,4)-clamp((old.d-23-this.course.tier)*.4,0,2))
  const r=this.target
  if(this.d>=r.d){
   const u=(r.d-d)/(this.d-d)
   if(Math.hypot(ox+u*(this.x-ox)-r.x,oy+u*(this.y-oy)-r.y)<=this.radius+.23){
    this.hits++;this.best=Math.max(this.best,++this.streak);this.miss=0;this.flash=.83;this.boost=Math.min(3,this.boost+1.2)
   }else{this.miss++;this.streak=0}
   this.n++
  }
  const blocks=obstacles(this.d,this.t,this.course.blocks)
  for(const o of blocks){
   if(d<o.d&&this.d>=o.d&&Math.abs(o.x-this.x)<o.w+.38&&Math.abs(o.y-this.y)<o.h+.27){
    this.bumps++;this.streak=0;this.wobble=.55
   }
  }
  this.won=contact(old,this.relative(),blocks.map(o=>({...o,d:o.d-this.d,x:o.x-this.x,y:o.y-this.y})))
 }
}
