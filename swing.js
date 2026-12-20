import * as T from './vendor/three.module.min.js'
import {swing,angleAt,tireAngle} from './solids.js'
import {build,wood,tan} from './yards.js'
import {shade,at} from './scenery.js'
import {clamp,ease} from './roster.js'
import {squirrel} from './squirrel.js'
import {details} from './sculpt.js'
const {x,y,z,arm,r,inner}=swing
export {angleAt}
export function pendulum(sc){
 const pivot=at(new T.Group(),x,y,z,sc),cord=arm-r
 build(pivot,0,0,0,b=>{
   b.pole(0xb08048,0,-cord/2,0,.043,cord)
   for(let i=0;i<=30;i++)b.pole(i%2?0xe9bd7d:0xc78f51,0,-cord*i/30,0,.049,.028)
   for(let k of [-1,1])b.bar(tan,[0,-cord+.095,0],[k*.043,-cord-.14,k*.073],.048)
   for(let i=-1;i<=1;i++)b.shape('ring',0xd7aa6b,.037*i,-cord-.07,0,.193,.24,.39,0,1.57)
 })
 const wheel=at(new T.Group(),0,-arm,0,pivot)
 const tire=new T.Mesh(new T.TorusGeometry((r+inner)/2,(r-inner)/2,16,72),new T.MeshStandardMaterial({color:0x302d2d,roughness:.83}))
 tire.scale.z=1.69;tire.receiveShadow=tire.castShadow=true;wheel.add(tire)
 build(wheel,0,0,0,b=>{
   for(let j=0;j<52;j++){
    let a=j*2*Math.PI/52
    for(let i of [-1,1])b.box(0x3b3836,(r-.008)*Math.sin(a),(r-.008)*Math.cos(a), .06*i,.078,.034,.104,0,.31*i,-a)
   }
   for(let i of [-1,1])b.shape('ring',0x47413c,0,0,.127*i,r+inner,r+inner,.29)
 })
 const seat=at(new T.Group(),0,-inner,0,wheel)
 seat.rotation.y=Math.PI
 const animal=squirrel();seat.add(animal)
 const shadow=shade(sc,x,z,2.12,.58,.71,.035)
 const releasePos=new T.Vector3()
 const groundShadow=shade(sc,0,0,.78,.57,.72,.039)
 function update(g,nut,red){
   const q=g.show?.t||0,t=g.swingTime||0,f=g.s.flags,id=g.scene
   let coming=id==='squeak',going=id==='swing'
   const angle=tireAngle(g)
   pivot.rotation.x=angle
   const centre=wheel.getWorldPosition(new T.Vector3())
   shadow.position.set(x,.04,centre.z);shadow.scale.y=.58+.31*Math.abs(angle)
   animal.visible=f.squeak&&!f.swing&&(!coming||q>=3.84)||going&&q<.56
   if(animal.visible){
     animal.pose(t,going?'look':'seat',angle)
     details(animal,!g.pref.low)
   }
   if(coming&&q>3.2){
     let u=ease(3.2,3.84,q)
     nut.position.set(x,.035+u*.71+Math.sin(u*Math.PI)*.56,15.08+1.92*u)
     nut.position.lerp(seat.getWorldPosition(new T.Vector3()),u)
     nut.rotation.y=Math.PI*u;nut.pose(t,u<.97?'leap':'perch',angle,u)
     nut.visible=q<3.84
     red.position.set(.035,.244,16.59)
   }
   if(going){
     red.visible=true;red.position.set(.035,.244,16.59)
     nut.visible=q>=.56&&q<3.33
     let a=angleAt(t-q+.56,null,g.pref.motion)
     releasePos.set(x,y-(arm+inner)*Math.cos(a),z-(arm+inner)*Math.sin(a))
     let leap=clamp((q-.56)/.64),run=clamp((q-1.2)/1.85)
     nut.position.set(x+.72*leap+.182*run,releasePos.y*(1-leap)+.028*leap+Math.sin(leap*Math.PI)*.484,releasePos.z+(18.16-releasePos.z)*leap+3.84*run)
     nut.rotation.y=Math.PI*(1-ease(0,.72,leap))-.99*ease(.84,1,run)
     nut.pose(t,leap<.06?'look':leap<1?'leap':run<1?'run':'perch',0,leap)
   }
   groundShadow.visible=nut.visible&&nut.position.y<1.23
   groundShadow.position.set(nut.position.x,.048,nut.position.z)
   groundShadow.material.opacity=.64/(1+nut.position.y*3)
 }
 return {pivot,seat,wheel,animal,update}
}
