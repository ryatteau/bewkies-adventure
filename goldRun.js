// Unwrapped metres keep adjacent laps distinct even at the seam.
export const layout=[[0,0],[3,0],[4,2],[-3,2],[-5,1],[3,2],[4,-1],[-4,1],[-3,3],[3,2],
 [4,-1],[-3,-2],[-5,-2],[3,-2],[4,1],[-3,1],[-4,3],[3,3],[5,0],[-4,1],[-3,2],[3,0],[3,0],[3,0]]
export const step=40,length=step*layout.length
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function hoop(n){
 const [x,y]=layout[(n%24+24)%24]
 return {x:n!==0&&Math.hypot(x,y)<3.16?(x<0?-3.55:3.55):x,y,d:step*n+31}
}
export const hazards=[[4,'chimney',0,0],[6,'kite',0,1],[8,'line',0,-1],[14,'arch',0,2.9],[17,'branch',-3,1],[20,'wheel',2,0]]
export function obstacles(d,t){
 return hazards.map(([i,type,x,y])=>({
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
 constructor(){
  Object.assign(this,{x:0,y:0,d:0,vx:0,vy:0,t:0,lead:22,n:0,hits:0,miss:0,boost:0,wobble:0,guide:0,flash:0,won:false})
 }
 get target(){return hoop(this.n)}
 get radius(){return this.miss>=2?2.85:2.15}
 get pip(){
  const n=Math.floor((this.lead-31)/step),a=hoop(n),b=hoop(n+1)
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
  this.d+=10*dt+(this.wobble?0:1.8*Math.min(dt,this.boost))
  this.boost=Math.max(0,this.boost-dt)
  // When overtaken, Pip flies back alongside without teleporting.
  this.lead+=dt*(10+clamp(-old.d*1.8,0,4)-clamp((old.d-23)*.4,0,2))
  const r=this.target
  if(this.d>=r.d){
   const u=(r.d-d)/(this.d-d)
   if(Math.hypot(ox+u*(this.x-ox)-r.x,oy+u*(this.y-oy)-r.y)<=this.radius+.23){
    this.hits++;this.miss=0;this.flash=.83;this.boost=Math.min(3,this.boost+1.2)
   }else this.miss++
   this.n++
  }
  const blocks=obstacles(this.d,this.t)
  for(const o of blocks){
   if(d<o.d&&this.d>=o.d&&Math.abs(o.x-this.x)<o.w+.38&&Math.abs(o.y-this.y)<o.h+.27){
    this.wobble=.55
   }
  }
  this.won=contact(old,this.relative(),blocks.map(o=>({...o,d:o.d-this.d,x:o.x-this.x,y:o.y-this.y})))
 }
}
