// A ground-to-ground tire jump and a player-controlled pendulum share the same rim.
// Keep the saved position on dry ground until the landing is complete.
import {swing,tireAngle} from './solids.js'
import {wrap} from './trail.js'
import {airborne,clamp,ease,jumpHeight,mix} from './roster.js'

const {x,y,z,arm,inner}=swing
const runUp=1.53,seatDrop=arm+inner+.253
const omega=Math.sqrt(9.81/seatDrop)
export function nearTire(g){
 const p=g.lead
 return g.inPlay&&p.i===0&&!!g.s.flags.swing&&!g.auto&&!g.ride&&!p.flight&&p.high==null&&
   p.x>x-.67&&Math.abs(p.x-x)<1.44&&Math.hypot(p.x-x,p.z-z)<2.64
}
export function playTire(g,ride){
 if(!nearTire(g))return
 const p=g.lead,dir=p.z<=z?1:-1
 const dz=z-dir*runUp-p.z,dx=x-p.x
 const duration=.18+Math.hypot(dx,dz)/2.53
 g.ride={phase:'lineup',seat:ride,dir,from:{x:p.x,z:p.z,yaw:p.yaw},duration,
   startAngle:tireAngle(g),angle:tireAngle(g),t:0,u:0,clock:0,power:0,off:false}
 g.contact=g.rest=g.coast=null
 g.zoom=g.hint=g.idle=g.againUntil=0
 Object.assign(p,{age:9,speed:0,idle:0,act:'',gait:0,land:0})
 g.page('play')
}
export function tireButton(g,getOff){
 const r=g.ride
 if(r.phase!=='sway'||r.off)return
 if(getOff){r.off=true;return}
 if(r.clock<(r.nextPump||0))return
 r.nextPump=r.clock+.43
 r.power=Math.min(1,r.power+.42)
 g.fx('paw')
}
function phase(r,next){r.phase=next;r.t=0;r.u=0}
export function moveTire(g,dt){
 const p=g.lead,r=g.ride,{dir,from}=r
 const yaw=dir===1?0:Math.PI
 const old=r.t
 r.clock+=dt;r.t+=dt
 if(r.phase==='lineup'){
   // Step clear of the sidewall before lining up on the centreline.
   const u=clamp(r.t/r.duration),v=ease(0,1,u)
   const wide=Math.abs(from.z-z)<.68
   const px=mix(from.x,x,wide?ease(.43,1,u):v),pz=mix(from.z,z-dir*runUp,wide?ease(0,.59,u):v)
   const dist=Math.hypot(px-p.x,pz-p.z)
   p.gait=clamp(dist/dt/1.32);p.walk+=dist
   p.x=px;p.z=pz;p.yaw=from.yaw+wrap(yaw-from.yaw)*v
   r.angle=r.startAngle*(1-v)
   if(u===1){p.gait=0;p.yaw=yaw;phase(r,r.seat?'mount':'jump')}
   return
 }
 if(r.phase==='sway'){
   const wave=Math.sin(omega*r.t)
   r.power*=Math.exp(-dt*.55)
   const wanted=(.265+.204*r.power)*(g.pref.motion?.34:1)
   r.amplitude=mix(r.amplitude,wanted,1-Math.exp(-dt*4))
   r.angle=-dir*r.amplitude*wave
   p.y=y-seatDrop*Math.cos(r.angle)-.026
   p.z=z-seatDrop*Math.sin(r.angle)
   // Dismount at the bottom of the arc. Let the empty tire coast behind him.
   if(r.off&&(old<.08||wave*Math.sin(omega*old)<=0)){
     r.speed=-dir*omega*r.amplitude*Math.cos(omega*r.t)*.53
     r.angle=0;p.z=z;p.y=y-seatDrop-.026;phase(r,'leave')
     g.fx('climb')
   }
   return
 }
 const mount=r.phase==='mount',leave=r.phase==='leave'
 const duration=r.phase==='jump'?1.31:1.13
 const u=r.u=clamp(r.t/duration),f=airborne(u)
 const start=leave?0:-runUp,end=mount?0:runUp
 p.x=x;p.yaw=yaw;p.z=z+dir*mix(start,end,f)
 p.y=(y-seatDrop-.026)*(mount?f:leave?1-f:0)+(mount||leave?.516:.671)*jumpHeight(u)
 if(leave)r.angle=r.speed*Math.exp(-r.t)*Math.sin(2.06*r.t)/2.06
 if(old<duration*.24&&u>=.24)g.fx('climb')
 if(old<duration*.76&&u>=.76)g.fx('paw')
 if(u<1)return
 if(mount){
   phase(r,'sway');r.amplitude=g.pref.motion?.09:.265
   return
 }
 if(leave)g.coast={time:g.swingTime-r.t,speed:r.speed}
 g.ride=null;g.release=(g.swingTime||0)-20
 g.page('play');g.yaw=yaw;g.pitch=0;g.lookWait=0;g.resetCamera=true
 p.idle=0;p.land=0;p.y=0
 g.save()
}
