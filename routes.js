import {jukebox,porches,fixtures,ropePost,swing,tireZ,creek} from './solids.js'
import {range,bearing,wrap} from './trail.js'
import {clamp,mix,airborne,jumpHeight} from './roster.js'
export const point=(x,z)=>({x,z})
export const high=[[10,14,1.7],[5.5,18,2.1],[3,22.6,2.25],[-4,29.2,2.4],[5.5,30.7,2.4],[12,31,2.5],[18,31.4,2.88],[25,30.4,2.9],[32,29.5,2.65]].map(([x,z,y],i)=>({x,z,y,i}))
export const trees=[[-5.8,5,2.2],[-4,12,2.4],[3.8,7,2.15],[6,11,2.35],[-6.65,24,2.2],[10.6,15.4,2.9],[16,16,2.6],[20,22,2.4],[6,37.98,2.25],[3,37.99,2.3],[14,32,2.25],[-3,38,2.4],[31,8,2.4],[37.8,16.7,2.7],[27,14,2.4],[19,6,2.6],[34,22,2.5],[29,26,2.3],[35,36,2.3],[4,-7.6,2.4],[2,20,1.7]]
export const homes=[['ranch',0,0,0],['yellow',-8,17,Math.PI/2],['blue',-8,31,Math.PI/2],['bakery',18,33.5,Math.PI],['green',33,32.8,Math.PI],['red',35,7,0]]
export const paths=[[[0,0],[0,9],[0,17],[0,25.6],[1,29],[8,28],[17,28],[25,28],[32,29],[36,23],[35,13],[34,10],[26,10],[18,10],[10,10],[5,8],[0,5]],[[1,28],[-5,31],[-6,33.43],[6,33.48],[14,33.55],[16,29]],[[0,17],[5,18],[10,14],[11,21],[11,26],[8,28]],[[25,28],[25,19],[24,10]],[[11,20],[18,17],[23,11]],[[0,5],[-10,5],[-13,2],[-13,-6],[-10,-6]]]
export const walls=[]
const rect=(x,z,w,d,h,type,gate='')=>walls.push({x,z,w,d,h,type,gate})
rect(-.12,-2.12,10.52,4.34,4,'house');rect(3.8,1,3.8,2.54,3,'house')
rect(-9.35,-2,4.9,4.65,3,'house');rect(-10,-5.14,3.5,1.96,3,'house')
rect(jukebox.x,jukebox.z,1.44,.89,1.95,'prop')
for(let x of [-5.13,-3.24,1.9])rect(x,1.9,.15,.15,2.9,'post')
rect(-9.72,17,3.44,6.5,4,'house');rect(-9.72,31,3.44,5.3,4,'house')
rect(18,35.25,6.5,3.65,4,'house');rect(32.2,34.1,7.8,4.26,4,'house');rect(35,5.28,6.6,3.44,5,'house')
for(const a of [[-15.6,14,1,50],[41,14,1,50],[12.5,-10,57,1],[12.5,39,57,1],[-8,22.55,13.6,.8],[3.2,22.55,4.1,.8],[6.7,4,.65,8],[29.5,10,.6,6],[29.5,15,.6,1.2],[17,13,1,5],[17,21,1,5]])rect(...a,1.36,'hedge')
for(const a of [[-7,9,11,.18],[4,9,5,.18],[5.8,25,.17,3.6],[2.125,32,1.75,.14],[-.97,32,1.04,.14],[22.5,21.4,.25,8.8],[27.5,21.4,.25,8.8]])rect(...a,1,'fence')
for(const a of [[0,22.55,2.5,.32,'flap'],[6.7,9,.2,2.1,'nest'],[29.5,13.5,.3,1.6,'hens'],[25,17,5,.24,'panel'],[17,17,.28,3,'prism'],[11,22,2,.2,'invite'],[8,24.5,.2,2,'cushion'],[.4,32.04,1.7,.2,'geese']])rect(...a.slice(0,4),1.2,'door',a[4])
for(const a of [[9,22,2,.16],[13.5,22,3,.16],[11.5,26.25,7,.18],[15,24,.17,4],[8,22.7,.18,1.55],[8,25.9,.18,.8]])rect(...a,2.5,'sun')
for(const a of [[-7,-1.7,.15,3.5],[-6.15,-3.53,1.7,.15]])rect(...a,2.5,'link')
fixtures(walls,trees,high)
// Only followers need extra turning space. Keep the lead's precise controls and
// the original interaction distances around small props and puzzle pieces.
const buildingTypes=new Set(['sun','house','link','post'])
const roomRadius=[.71,.72,.75,.85]
const roomPad=(s,i)=>i===s.pet?0:roomRadius[i]+.035
const bins=new Map(),bin=(x,z)=>Math.floor(x/2)+64*Math.floor(z/2)
for(const w of walls){
 w.building=buildingTypes.has(w.type)||w.gate==='invite'||w.gate==='cushion'||w.action==='mirror'
 for(let u=Math.floor((w.x-w.hx-.92)/2);u<=Math.floor((w.x+w.hx+.92)/2);u++)
 for(let v=Math.floor((w.z-w.hz-.92)/2);v<=Math.floor((w.z+w.hz+.92)/2);v++){
   const k=u+v*64
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(w)
 }
}
export function closed(w,s,i=0){
 if(w.gate==='prism'&&s.flags.porch)return false
 if(w.type==='openFlap')return !!s.flags.flap||s.routes.includes('flap')
 if(w.type==='cart')return w.state===Number(!!s.flags.cart)
 if(w.type==='ramp'||w.type==='basket'||w.type==='canopy')return !!s.flags[w.type]
 if(w.type==='supper')return s.time>=2
 return !w.gate||(!s.routes.includes(w.gate)&&!s.flags[w.gate]&&!(w.gate==='prism'&&i===2))
}
export function separation(w,x,z){
 const dx=x-w.x,dz=z-w.z
 if(w.r)return Math.sqrt(dx*dx+dz*dz)-w.r
 const u=Math.abs(dx*w.c-dz*w.s)-w.w*.5,v=Math.abs(dx*w.s+dz*w.c)-w.d*.5
 return u>0&&v>0?Math.sqrt(u*u+v*v):Math.max(u,v)
}
const heights=[.962,.795,.835,1.15],empty=[]
export function wallAt(x,z,s,i=0,r=.32,h=0,top=h+heights[i],except=null,room=0){
 for(let w of bins.get(bin(x,z))||empty){
   const pad=w.building?Math.max(r,room):r
   if(w===except||w.h<=h||w.base>=top||Math.abs(x-w.x)>w.hx+pad||Math.abs(z-w.z)>w.hz+pad)continue
   if(closed(w,s,i)&&separation(w,x,z)<pad-.00001)return w
 }
}
export function buildingAt(x,z,s,i,r=roomRadius[i]){
 for(const w of bins.get(bin(x,z))||empty)
   if(w.building&&closed(w,s,i)&&separation(w,x,z)<r)return w
}
export function sameRoom(a,b,s,i){
 const steps=Math.ceil(range(a,b)/.12)
 for(let j=0;j<=steps;j++){
   const t=j/(steps||1)
   if(buildingAt(mix(a.x,b.x,t),mix(a.z,b.z,t),s,i,.035))return false
 }
 return true
}
export function sight(a,b,s,i,r=.025,except=null){
 const n=Math.max(1,Math.ceil(range(a,b)/.054)),dy=(b.y??.49)-(a.y??.49)
 for(let j=0;j<=n;j++){
   const u=j/n,h=(a.y??.49)+dy*u
   if(wallAt(mix(a.x,b.x,u),mix(a.z,b.z,u),s,i,r,h-r,h+r,except))return false
 }
 return true
}
export function canReach(p,o,s,limit=1.85){
 if(!o||p.flight||p.onRamp||range(p,o)>limit)return false
 if(p.high!=null){
   if(!['nest','chimes','scout','awning','ramp','shelf'].includes(o.id))return false
   const ledge=nearest(high,o)
   if(ledge.i!==p.high||Math.abs(ledge.y-p.y)>.3)return false
   return sight({...p,y:p.y+.36},{...o,y:ledge.y+.36},s,p.i)
 }
 if(Math.abs((p.y||0)-ground(p.x,p.z))>.46)return false
 // Elevated story actions have a second, ground-level call point for Kiki.
 const surface=walls.find(w=>w.action===o.id&&closed(w,s,p.i)&&w.base<.85&&separation(w,o.x,o.z)<.001)
 const h=ground(p.x,p.z)+Math.min(.56,heights[p.i]*.56)
 return sight({x:p.x,z:p.z,y:h},{x:o.x,z:o.z,y:.44},s,p.i,.006,surface)
}
export function approach(b,s,i){
 if(b.id==='swing')return swing.wait
 if(!b.id||!wallAt(b.x,b.z,s,i,.46))return b
 const custom={boat:[9,33.76],bend:[13,33.74],race:[7.5,33.76],geese:[-6,33.77],chute:[16,29.94],shelf:[34,29.53],tiny:[.8,24.76],round:[-3,31.18],star:[3.6,28.66],trade:[b.x,b.z-.99],turn:[23,9.9],leaves:[23.8,11],scratch:[7,14.2],cart:[18.3,27.32],robot:[10.65,24],petal:[27,8.59],nest:[9.96,13.47],trust:[21,7.84]}
 let coords=custom[b.id]
 if(coords&&!wallAt(...coords,s,i,.48))return point(...coords)
 return stable(b,s,i,.55)
}
export function ground(x,z){
 for(const [u,v,side] of porches){
   const dx=Math.abs(x-u),dz=Math.abs(z-v)
   const edge=Math.min(.76-(side?dx:dz),2.33-(side?dz:dx))
   if(edge>-.12)return .2465*clamp((edge+.12)/.24)
 }
 if(x>-5.27&&x<2.25&&z>0&&z<2.16)return Math.min(.109,(2.16-z)*.285)
 if(x>7.13&&x<13.87&&z>33.21&&z<creek.bank)return .052*clamp(Math.min(x-7.13,13.87-x,z-33.21)/.24)
 if(x>14.87&&x<21.62&&z>29.05&&z<32.95)return .038
 if((x-16)**2+(z-27)**2<.95)return .151*clamp((.95-Math.hypot(x-16,z-27))/.178)
 if(x>29.8&&x<33.8&&z>28.5&&z<29.9)return .22*(x-29.8)/4
 return 0
}
export const radius=i=>[.27,.205,.208,.267][i]||.27
// Centres of the shoulders, sternum and hips fitted to the four posed meshes.
export const bodies=[[[.3,.25],[0,.26],[-.363,.228]],[[.278,.176],[0,.19],[-.263,.18]],[[.289,.186],[0,.195],[-.27,.19]],[[.412,.217],[0,.229],[-.368,.217]]]
const tireHalfDepth=.14
export function bodyHit(p,s,yaw=p.yaw,x=p.x,z=p.z){
 if(p.onRamp)return
 const f=Math.sin(yaw),c=Math.cos(yaw),h=ground(x,z)
 for(let [d,r] of bodies[p.i]){
   let u=x+f*d,v=z+c*d,w=wallAt(u,v,s,p.i,r,h)
   if(w)return w
   if(Math.abs(u-swing.x)<swing.r+r&&Math.abs(v-tireZ(s))<tireHalfDepth+r&&h+heights[p.i]>.61)return swing
 }
}
// The planner leaves room to turn. At a door, test the actual facing so
// companions can still fit through the opening lengthwise.
const outlines=[
 [[-.46,.29],[0,.32],[.39,.32]],
 [[-.91,.19],[-.57,.22],[-.26,.24],[.08,.25],[.43,.26]],
 [[-.96,.2],[-.62,.23],[-.27,.25],[.08,.26],[.46,.27]],
 [[-.84,.21],[-.48,.31],[-.07,.32],[.34,.32],[.69,.27]]
]
export function companionHit(p,s,yaw=p.yaw,x=p.x,z=p.z){
 const hit=bodyHit(p,s,yaw,x,z)
 if(hit)return hit
 const f=Math.sin(yaw),c=Math.cos(yaw)
 for(const [d,r] of outlines[p.i]){
   const w=buildingAt(x+f*d,z+c*d,s,p.i,r)
   if(w)return w
 }
}
// The tire moves even when the pets are standing still or watching the squirrel.
// Carry a touching pet only as far as the moving face, before testing its next step.
export function separateSwing(p,s){
 if(p.flight||p.high!=null||Math.abs(p.x-swing.x)>1.2||Math.abs(p.z-swing.z)>1.2)return
 const z=tireZ(s),f=Math.sin(p.yaw),c=Math.cos(p.yaw)
 let near=Infinity,far=-Infinity,touching=false
 for(const [offset,r] of bodies[p.i]){
   if(Math.abs(p.x+offset*f-swing.x)>=swing.r+r)continue
   const center=z-offset*c,depth=tireHalfDepth+r
   if(Math.abs(p.z-center)<depth)touching=true
   near=Math.min(near,center-depth)
   far=Math.max(far,center+depth)
 }
 if(!touching)return
 const clearZ=p.z-near<far-p.z?near-.0001:far+.0001
 if(!bodyHit(p,s,p.yaw,p.x,clearZ))p.z=clearZ
}
const nearTire=(x,z,r)=>Math.abs(x-swing.x)<swing.r+r&&Math.abs(z-swing.z)<.448+r
export function clear(a,b,s,i,r=radius(i),pad=roomPad(s,i)){
 let n=Math.max(1,Math.ceil(range(a,b)*(r<.1?25:6)))
 for(let j=1;j<=n;j++){
   let x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n)
   if(wallAt(x,z,s,i,r,0,undefined,null,pad)||nearTire(x,z,r))return false
 }
 return true
}
export function stable(p,s,i,r=[.595,.463,.472,.634][i]){
 if(p.id==='swing')return {...swing.wait}
 if(p.id==='scratch')return point(7,14.14)
 if(!Number.isFinite(p.x+p.z)||p.x<-15||p.z<-9.5||p.x>40.5||p.z>38.5)p={x:0,z:4}
 const blocked=(x,z)=>wallAt(x,z,s,i,r,0,undefined,null,roomPad(s,i))||nearTire(x,z,r)
 if(!blocked(p.x,p.z))return point(p.x,p.z)
 for(let d=.12;d<6;d+=.12)for(let a=0;a<6.28;a+=.39){
  let x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d
  if(x>-15&&x<40&&z>-9&&z<38&&!blocked(x,z))return point(x,z)
 }
 return point(0,4)
}
// Lazy clearance grid. Each pet has a distinct footprint, shared doors and restricted links.
const grids=new Map(),key=(x,z)=>x+z*114
function grid(s,i){
 const id=[i,roomPad(s,i),s.time,+!!s.flags.cart,+!!s.flags.ramp,+!!s.flags.basket].join('-')+walls.filter(w=>w.gate&&closed(w,s,i)).map(w=>w.gate).join('.')
 if(grids.has(id))return grids.get(id)
 let cells=new Uint8Array(114*100)
 for(let u=1;u<112;u++)for(let v=2;v<97;v++)cells[key(u,v)]=+!wallAt(u/2-15,v/2-10,s,i,[.51,.423,.426,.53][i],0,undefined,null,roomPad(s,i))
 if(grids.size>14)grids.clear()
 grids.set(id,cells);return cells
}
export function route(a,b,s,i){
 let r=[.565,.455,.472,.61][i],best=stable(approach(b,s,i),s,i,r)
 // A pet can stand inside the planner's safety margin without touching the tire.
 // Start the route on its own side, outside that margin, so help can still walk out.
 if(nearTire(a.x,a.z,radius(i)+.002)){
   const exit=point(a.x,swing.z+(a.z<swing.z?-1:1)*(.448+r+.04))
   if(!wallAt(exit.x,exit.z,s,i,radius(i)))return [exit,...route(exit,b,s,i)]
 }
 if(clear(a,best,s,i,r)||range(a,best)<.18)return [best]
 let g=grid(s,i),from=new Int32Array(g.length).fill(-1),q=[],dist=1e4,end
 const pos=k=>point((k%114)/2-15,Math.floor(k/114)/2-10)
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
  let k=key(Math.round(2*a.x)+30+dx,Math.round(2*a.z)+20+dz)
  if(g[k]&&!nearTire(pos(k).x,pos(k).z,r)&&clear(a,pos(k),s,i,radius(i)+.002,0)){q.push(k);from[k]=-2}
 }
 for(let n=0;n<q.length;n++){
  let k=q[n],p=pos(k),d=range(p,best)
  if(d<dist){end=k;dist=d;if(d<.4)break}
  for(let off of [1,-1,114,-114]){
   let j=k+off
   if(g[j]&&from[j]===-1&&!nearTire((j%114)/2-15,Math.floor(j/114)/2-10,r)){from[j]=k;q.push(j)}
  }
 }
 let raw=[]
 for(let k=end;k>=0;k=from[k])raw.push(pos(k))
 raw.reverse()
 if(dist<2){
   let tip=raw.at(-1)
   if(clear(tip,best,s,i,radius(i)))raw.push(best)
   else for(let t=.96;t>.02;t-=.04){
     let p=point(mix(tip.x,best.x,t),mix(tip.z,best.z,t))
     if(clear(tip,p,s,i,radius(i)+.025)&&canReach({...p,i},b,s)){raw.push(p);break}
   }
 }
 let path=[],start=a
 while(raw.length){
   let m=raw.length-1
   while(m>0&&!clear(start,raw[m],s,i,r))m--
   path.push(start=raw[m]);raw.splice(0,m+1)
 }
 return path
}
// The ground grid keeps the underside solid. Only the low lip and the last
// boardwalk landing connect to the upper face of the deployed cloth.
const landing=high.at(-1),lip=29.43-4.43*Math.cos(.629),runout=24.86
export function rampEntry(p,s,angle,force){
 if(!s.flags.ramp||p.flight||!force)return false
 if(p.high===landing.i)return Math.cos(angle)<-.48
 return p.high==null&&Math.abs(p.x-landing.x)<.82&&p.z>=runout&&p.z<lip+.1&&Math.cos(angle)>.38
}
export function walkRamp(p,angle,force,dt){
 const before={x:p.x,z:p.z,y:p.y}
 p.high=null
 const dz=Math.cos(angle)*force*2.78*dt
 const z=clamp(p.z+dz,runout,landing.z)
 const u=clamp((z-lip)/(landing.z-lip))
 // Allow steering on the fabric, easing into the centre of the final plank.
 const half=.51*clamp((landing.z-z)/.74)+.31*clamp((lip-z)/.84)
 p.x=landing.x+clamp(p.x-landing.x+Math.sin(angle)*force*dt*2,-half,half)
 p.z=z;p.y=landing.y*u+.094*clamp((z-lip+.18)/.3)*clamp((landing.z-z)/.29)
 if(force)p.yaw+=clamp(wrap(angle-p.yaw),-dt*9,dt*9)
 const d=Math.hypot(p.x-before.x,p.z-before.z,p.y-before.y)
 p.speed=0;p.walk+=d;p.idle=d>.002?0:p.idle+dt
 p.gait=mix(p.gait,clamp(d/dt/1.75),1-Math.exp(-dt*15))
 p.onRamp=z>runout&&z<landing.z
 if(z===landing.z){p.high=landing.i;p.gait=0;p.idle=0}
}
export function rampPitch(p){
 return p.onRamp?-.629*clamp((p.z-lip+.22)/.47)*clamp((landing.z-p.z)/.45):0
}
export function advance(p,angle,speed,dt,s,hitTest=bodyHit){
 const v=1-Math.exp(-dt*(speed?13:22)),before=point(p.x,p.z)
 p.speed=mix(p.speed||0,speed,v)
 const dist=p.speed*dt,n=Math.max(1,Math.ceil(dist/.058))
 for(let j=0;j<n;j++){
  let turn=speed?clamp(wrap(angle-p.yaw),-dt*8/n,dt*8/n):0
  let dx=Math.sin(angle)*dist/n,dz=Math.cos(angle)*dist/n,yaw=p.yaw+turn
  if(!hitTest(p,s,yaw,p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz;p.yaw=yaw;continue}
  if(!hitTest(p,s,yaw))p.yaw=yaw
  const hit=hitTest(p,s,p.yaw,p.x+dx,p.z+dz)
  // A straight walk up the path glides past the free end, away from the post.
  if(hit===swing&&dz*(p.z-tireZ(s))<0&&Math.abs(dz)>1.5*Math.abs(dx)&&p.x>=swing.x-.3){
    const x=p.x+dist/n
    if(!hitTest(p,s,p.yaw,x,p.z)){p.x=x;continue}
  }
  if(hit&&hit!==swing){
    const f=Math.sin(p.yaw),c=Math.cos(p.yaw)
    let nx=p.x-hit.x,nz=p.z-hit.z,min=Infinity
    for(const [d,r] of bodies[p.i]){
     let x=p.x+f*d-hit.x,z=p.z+c*d-hit.z
     if(!hit.r){x-=clamp(x,-hit.w*.5,hit.w*.5);z-=clamp(z,-hit.d*.5,hit.d*.5)}
     const l=Math.hypot(x,z)-r
     if(l<min){min=l;nx=x;nz=z}
    }
    let l=Math.hypot(nx,nz)||1
    nx/=l;nz/=l
    let dot=Math.min(0,dx*nx+dz*nz)
    if(hit.r&&Math.abs(dx*nz-dz*nx)<1e-6)continue
    let x=p.x+dx-nx*dot,z=p.z+dz-nz*dot
    if(Math.hypot(x-p.x,z-p.z)>.0001&&!hitTest(p,s,p.yaw,x,z)){p.x=x;p.z=z;continue}
  }
  if(!hitTest(p,s,p.yaw,p.x+dx,p.z))p.x+=dx
  if(!hitTest(p,s,p.yaw,p.x,p.z+dz))p.z+=dz
 }
 let d=range(before,p)
 p.y=ground(p.x,p.z);p.walk+=d;p.gait=mix(p.gait,clamp(d/dt/1.75),v);p.idle=d>.003?0:p.idle+dt
 if(Math.abs(p.x)>42||p.z>39||p.z< -10||!Number.isFinite(p.x+p.z))Object.assign(p,stable({x:s.safe[0],z:s.safe[1]},s,p.i))
 return d
}
export function nearest(list,p){return list.reduce((a,b)=>!a||range(b,p)<range(a,p)?b:a,null)}
export function hop(p,to){
 const board=p.high!=null&&to.i!=null
 const d=range(p,to),rise=(to.y||0)-p.y
 // Time the flight to the height difference, with a ballistic arc between contacts.
 const lift=.41+.032*Math.min(d,3),time=Math.sqrt(2*lift/9.81)+Math.sqrt(2*(lift+Math.abs(rise))/9.81)
 p.flight={from:{x:p.x,z:p.z,y:p.y},to,t:0,phase:0,board,arc:9.81*time*time/8,duration:board?d/3.42:time+.34}
 p.land=0;p.idle=0;p.speed=0
}
export function fly(p,dt,s){
 const f=p.flight,b=f.to,time=f.t=Math.min(f.duration,f.t+dt)
 // A high ledge adds airtime, never a longer wait for the controls to respond.
 const t=f.phase=f.board?time/f.duration:time<.17?.24*time/.17:
   time>f.duration-.17?1-.24*(f.duration-time)/.17:.24+.52*(time-.17)/(f.duration-.34)
 const q=f.board?clamp((t-.12)/.86):airborne(t)
 for(let k of ['x','z','y'])p[k]=mix(f.from[k],b[k]||0,q)
 if(f.board){p.gait=1;p.walk+=range(f.from,b)*dt/(.86*f.duration)}
 else{p.y+=jumpHeight(t)*f.arc;p.gait=0}
 p.yaw=bearing(f.from,b)
 if(t>=1){
  p.high=b.i;p.flight=null;p.land=0;p.gait=0
  if(p.high==null){Object.assign(p,stable(p,s,p.i));p.y=ground(p.x,p.z)}
 }
}
