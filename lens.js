import * as T from './vendor/three.module.min.js'
import {wallAt,route,ground} from './routes.js'
import {range,bearing} from './trail.js'
import {mix,clamp,ease} from './roster.js'
import {littleDoor} from './solids.js'
import {Batch} from './scenery.js'

// Resolve from the animal's shoulder, including an entire shallow sphere around the near plane.
export function boom(origin,end,s,i){
 const delta=end.clone().sub(origin),n=Math.ceil(delta.length()/.069),q=origin.clone()
 for(let j=1;j<=n;j++){
   const t=j/n
   q.copy(origin).addScaledVector(delta,t)
   let hit=wallAt(q.x,q.z,s,i,.172,q.y-.17,q.y+.17)
   if(hit)return {hit,t:Math.max(0,(j-1)/n)}
 }
 return {t:1}
}
export function safeCamera(anchor,desired,s,i){
 // Keep the boom inside the clear part of the passage while exiting. Ease
 // out of this guide when looking sideways or leaving the doorway behind.
 if(s.flags.flap&&anchor.y<1.2&&Math.abs(anchor.x)<2.6){
   const z=anchor.z-littleDoor.z
   const weight=ease(-.45,.8,z)*(1-ease(2.64,3.94,z))*
      (1-ease(1.28,2.6,Math.abs(anchor.x)))*ease(.72,2.26,anchor.z-desired.z)
   if(weight>0){
     desired=desired.clone()
     // Aim through the free span between the swung leaf and opposing jamb.
     // Allow for the lead's shoulder and the near-plane sweep at the jamb.
     const limit=clamp(.5-.39*Math.max(0,anchor.x),-.24,.25)
     desired.x=mix(desired.x,clamp(desired.x,-.32,limit),weight)
     desired.y=mix(desired.y,Math.min(1.29,desired.y),weight)
   }
 }
 const first=boom(anchor,desired,s,i)
 if(!first.hit)return desired
 let best=desired.clone().lerp(anchor,1-first.t),score=best.distanceTo(anchor)
 const low=first.hit.base>anchor.y
 for(let y of low?[first.hit.base-.25,anchor.y+.21]:[anchor.y+2.07,anchor.y+2.49]){
   const test=desired.clone();test.y=y
   let k=boom(anchor,test,s,i).t
   test.lerp(anchor,1-k)
   const value=test.distanceTo(anchor)-Math.abs(y-desired.y)*.23
   if(value>score+.07){best=test;score=value}
 }
 // On a tight turn ease the boom up on the pet's side of the wall.
 // The next clue can be behind a locked gate. It never controls visibility.
 if(score<2.24){
   const close=1-ease(1.26,2.24,score)
   const high=desired.clone().lerp(anchor,.84)
   high.y=anchor.y+2.58
   const t=boom(anchor,high,s,i).t
   if(t>.64){
     high.lerp(anchor,1-t)
     best.lerp(high,close)
     const safe=boom(anchor,best,s,i).t
     if(safe<1)best.lerp(anchor,1-safe)
   }
 }
 return best
}
export function trailMarks(scene){
 const b=new Batch()
 b.orb(0xffcd47,0,0,-.035,.167,.012,.132)
 for(let i=0;i<4;i++)b.orb(0xffdf76,(i-1.5)*.056,0,.075-Math.abs(i-1.5)*.025,.047,.012,.074)
 const shape=b.mesh(new T.MeshBasicMaterial({color:0xffefbc,transparent:true,depthTest:true,depthWrite:false}))
 const marks=Array.from({length:8},()=>{let m=shape.clone();m.castShadow=false;m.material=shape.material.clone();scene.add(m);return m})
 return g=>{
   for(let m of marks)m.visible=false
   const p=g.lead,dest=g.playingFlowers?g.practiceGoal:g.auto||g.goal
   if(!g.inPlay||g.ride||!dest||p.high!=null||p.flight||range(p,dest)<1.46)return
   if(g.t>(g.crumbTime||0)||g.crumbGoal!==dest.id||!g.crumbs){
    g.crumbs=route(p,dest,g.s,p.i);g.crumbTime=g.t+.31;g.crumbGoal=dest.id
   }
   let path=[p,...g.crumbs],count=0,next=.97+(Math.ceil(p.walk/.98)*.98-p.walk),walk=0
   let max=g.auto||g.hint>=2||g.trail>0||g.pref.trail?8:3
   for(let i=1;i<path.length;i++){
    const a=path[i-1],c=path[i],len=range(a,c),yaw=bearing(a,c)
    for(;next<walk+len&&count<max;next+=.98){
      let m=marks[count++],q=(next-walk)/len,side=(Math.floor(p.walk/.98+next/.98)%2?1:-1)*.118
      let x=mix(a.x,c.x,q)+Math.cos(yaw)*side,z=mix(a.z,c.z,q)-Math.sin(yaw)*side
      if(wallAt(x,z,g.s,p.i,.084)||g.pack.some(p=>range(p,{x,z})<.52))continue
      m.position.set(x,ground(x,z)+(z>=29&&z<=33&&x>14&&x<22?.084:.056),z)
      m.rotation.y=yaw;m.visible=true
      let pulse=g.pref.motion?1:.5+.5*Math.cos(4.5*g.t-count*1.37)
      m.material.color.setRGB(1,.53+pulse*.4,.096+pulse*.53)
      m.material.opacity=clamp((next-.83)*2)*(.64+.34*pulse)
      m.scale.setScalar(1.14+.17*pulse)
    }
    walk+=len
   }
 }
}
