import {range,bearing,wrap} from './trail.js'
import {clamp,mix} from './roster.js'
export const point=(x,z)=>({x,z})
export const high=[[10,14,1.7],[5.5,18,2.1],[3,22.6,2.25],[-4,29.2,2.4],[5.5,30.7,2.4],[12,31,2.5],[18,31.4,2.55],[25,30.4,2.6],[32,29.5,2.65]].map(([x,z,y],i)=>({x,z,y,i}))
export const trees=[[-5.8,5,2.2],[-4,12,2.4],[3.8,7,2.15],[6,11,2.35],[-4,24,2.2],[10.6,15.4,2.9],[16,16,2.6],[20,22,2.4],[6,36,2.25],[3,34,2.3],[14,32,2.25],[-3,37,2.4],[31,8,2.4],[37.8,16.7,2.7],[27,14,2.4],[19,6,2.6],[34,22,2.5],[29,26,2.3],[35,36,2.3],[5,-2,2.4],[2,20,1.7]]
export const homes=[['ranch',0,0,0],['yellow',-8,17,Math.PI/2],['blue',-8,31,Math.PI/2],['bakery',18,33.5,Math.PI],['green',33,32.8,Math.PI],['red',35,7,0]]
export const paths=[[[0,0],[0,9],[0,17],[0,25.6],[1,29],[8,28],[17,28],[25,28],[32,29],[36,23],[35,13],[34,10],[26,10],[18,10],[10,10],[5,8],[0,5]],[[1,28],[-5,31],[-6,34],[6,35],[14,35],[16,29]],[[0,17],[5,18],[10,14],[11,21],[11,26],[8,28]],[[25,28],[25,19],[24,10]],[[11,20],[18,17],[23,11]],[[0,5],[-10,5],[-13,2],[-13,-6],[-10,-6]]]
export const walls=[]
const rect=(x,z,w,d,h,type,gate='')=>walls.push({x,z,w,d,h,type,gate})
rect(-.12,-2.12,10.52,4.34,4,'house');rect(3.8,1,3.8,2.54,3,'house')
rect(-9.35,-2,4.9,4.65,3,'house');rect(-10,-5.14,3.5,1.96,3,'house')
rect(-10,-6.34,1,.47,1.3,'prop')
for(let x of [-5.13,-3.24,1.9])rect(x,1.9,.15,.15,2.9,'post')
rect(-8.95,17,3.9,6.5,4,'house');rect(-9.2,31,3.8,5.3,4,'house')
rect(18,35.25,6.5,3.65,4,'house');rect(32.2,34.1,7.8,4.26,4,'house');rect(35,5.8,6.6,4.7,5,'house')
for(const [x,z] of trees)rect(x,z,.52,.52,3.3,'wood')
for(const a of [[-15.6,14,1,50],[41,14,1,50],[12.5,-10,57,1],[12.5,39,57,1],[-8,22.55,13.6,.8],[3.2,22.55,4.1,.8],[6.7,4,.65,8],[29.5,10,.6,6],[29.5,15,.6,1.2],[17,13,1,5],[17,21,1,5],[-5,34.9,4,.6]])rect(...a,1.36,'hedge')
for(const a of [[-7,9,11,.18],[4,9,5,.18],[5.8,25,.17,3.6],[1,32,4,.14],[22.5,21.4,.25,8.8],[27.5,21.4,.25,8.8]])rect(...a,1,'fence')
for(const a of [[0,22.55,2.5,.32,'flap'],[6.7,9,.2,2.1,'nest'],[29.5,13.5,.3,1.6,'hens'],[25,17,5,.24,'panel'],[17,17,.28,3,'prism'],[11,22,2,.2,'invite'],[8,24.5,.2,2,'cushion'],[.4,34.8,1.7,.2,'geese']])rect(...a.slice(0,4),1.2,'door',a[4])
for(const a of [[9,22,2,.16],[13.5,22,3,.16],[11.5,26.25,7,.18],[15,24,.17,4],[8,22.7,.18,1.55],[8,25.9,.18,.8]])rect(...a,2.5,'sun')
for(const a of [[-7,-1.7,.15,3.5],[-6.15,-3.53,1.7,.15]])rect(...a,2.5,'link')
for(let [x,z,w,d,h] of [[-1.2,17,.5,.5,3],[.8,25.7,.75,.75,.9],[14.65,23,.18,1.8,1.7],[12.55,25.5,2,.68,.48],[26.95,7,1.3,1.3,3],[20.6,6.3,3,1.5,1.4],[23,8,.9,.9,1.1],[16,30.8,1.5,.6,.8],[18.5,28.7,1.1,.7,.8],[35.8,11.4,.3,.3,1.4],[10,15,.4,.4,2]])rect(x,z,w,d,h,'prop')
for(let i=0;i<4;i++)for(let j of [-1,1])rect(30+i*2+j*1.17,18-i*2+j*1.17,.14,.14,2.14,'post')
for(let i=0;i<3;i++)rect([23.62,25.42,26.42][i],[23,21.35,19.7][i],.26,.19,1.71,'post')
export function closed(w,s,i=0){return !w.gate||(!s.routes.includes(w.gate)&&!s.flags[w.gate]&&!(w.gate==='prism'&&i===2))}
export function wallAt(x,z,s,i,r=.32,h=0){
 for(let w of walls)if(w.h>h&&Math.abs(x-w.x)<w.w*.5+r&&Math.abs(z-w.z)<w.d*.5+r&&closed(w,s,i))return w
}
export function ground(x,z){
 if(x>-5.27&&x<2.25&&z>0&&z<2.16)return Math.min(.109,(2.16-z)*.285)
 if(x>=7&&x<14&&z>33&&z<36.8)return .06+.067*Math.sin((x-7)*3.14/7)
 if(x>29.8&&x<33.8&&z>28.5&&z<29.9)return .22*(x-29.8)/4
 return 0
}
export const radius=i=>[.32,.25,.26,.37][i]||.32
export function clear(a,b,s,i,r=radius(i)){
 let n=Math.ceil(range(a,b)*5)
 for(let j=1;j<=n;j++)if(wallAt(mix(a.x,b.x,j/n),mix(a.z,b.z,j/n),s,i,r))return false
 return true
}
export function stable(p,s,i,r=radius(i)){
 if(!Number.isFinite(p.x+p.z)||p.x<-15||p.z<-9.5||p.x>40.5||p.z>38.5)p={x:0,z:4}
 if(!wallAt(p.x,p.z,s,i,r))return point(p.x,p.z)
 for(let d=.3;d<6;d+=.25)for(let a=0;a<6.28;a+=.39){
  let x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d
  if(x>-15&&x<40&&z>-9&&z<38&&!wallAt(x,z,s,i,r))return point(x,z)
 }
 return point(0,4)
}
// Lazy clearance grid. Each pet has a distinct footprint, shared doors and restricted links.
const grids=new Map(),key=(x,z)=>x+z*114
function grid(s,i){
 const id=i+'-'+walls.filter(w=>w.gate&&closed(w,s,i)).map(w=>w.gate).join('.')
 if(grids.has(id))return grids.get(id)
 let cells=new Uint8Array(114*100)
 for(let u=1;u<112;u++)for(let v=2;v<97;v++)cells[key(u,v)]=+!wallAt(u/2-15,v/2-10,s,i,radius(i)+.045)
 if(grids.size>14)grids.clear()
 grids.set(id,cells);return cells
}
export function route(a,b,s,i){
 let r=radius(i)+.018,best=stable(b,s,i,r+.08)
 if(clear(a,best,s,i,r))return [best]
 let g=grid(s,i),from=new Int32Array(g.length).fill(-1),q=[],dist=1e4,end
 const pos=k=>point((k%114)/2-15,Math.floor(k/114)/2-10)
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
  let k=key(Math.round(2*a.x)+30+dx,Math.round(2*a.z)+20+dz)
  if(g[k]&&clear(a,pos(k),s,i,radius(i))){q.push(k);from[k]=-2}
 }
 for(let n=0;n<q.length;n++){
  let k=q[n],p=pos(k),d=range(p,best)
  if(d<dist){end=k;dist=d;if(d<.4)break}
  for(let off of [1,-1,114,-114]){
   let j=k+off
   if(g[j]&&from[j]===-1){from[j]=k;q.push(j)}
  }
 }
 let raw=[]
 for(let k=end;k>=0;k=from[k])raw.push(pos(k))
 raw.reverse()
 if(dist<.65&&clear(raw.at(-1),best,s,i,r))raw.push(best)
 let path=[],start=a
 while(raw.length){
   let m=raw.length-1
   while(m>0&&!clear(start,raw[m],s,i,r))m--
   path.push(start=raw[m]);raw.splice(0,m+1)
 }
 return path
}
export function advance(p,angle,speed,dt,s){
 const v=1-Math.exp(-dt*(speed?13:22)),before=point(p.x,p.z)
 p.speed=mix(p.speed||0,speed,v)
 if(speed)p.yaw+=clamp(wrap(angle-p.yaw),-dt*8,dt*8)
 let x=p.x+Math.sin(angle)*p.speed*dt,z=p.z+Math.cos(angle)*p.speed*dt,r=radius(p.i)
 if(!wallAt(x,p.z,s,p.i,r))p.x=x
 if(!wallAt(p.x,z,s,p.i,r))p.z=z
 let d=range(before,p)
 p.y=ground(p.x,p.z);p.walk+=d;p.gait=mix(p.gait,clamp(d/dt/1.75),v);p.idle=d>.003?0:p.idle+dt
 if(Math.abs(p.x)>42||p.z>39||p.z< -10||!Number.isFinite(p.x+p.z))Object.assign(p,stable({x:s.safe[0],z:s.safe[1]},s,p.i))
 return d
}
export function nearest(list,p){return list.reduce((a,b)=>!a||range(b,p)<range(a,p)?b:a,null)}
export function hop(p,to){
 const board=p.high!=null&&to.i!=null
 p.flight={from:{x:p.x,z:p.z,y:p.y},to,t:0,board,duration:board?range(p,to)/3.42:.58+range(p,to)*.041}
}
export function fly(p,dt,s){
 let f=p.flight,t=clamp((f.t+=dt)/f.duration),q=clamp((t-.12)/.86),b=f.to
 for(let k of ['x','z','y'])p[k]=mix(f.from[k],b[k]||0,q)
 if(f.board){p.gait=1;p.walk+=range(f.from,b)*dt/(.86*f.duration)}
 else{p.y+=Math.sin(q*Math.PI)*(.46+.04*range(f.from,b));p.gait=.21}
 p.yaw=bearing(f.from,b)
 if(t>=1){
  p.high=b.i;p.flight=null;p.land=.24;p.gait=0
  if(p.high==null)Object.assign(p,stable(p,s,p.i))
 }
}
