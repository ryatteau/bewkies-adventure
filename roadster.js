import * as T from './vendor/three.module.min.js'
import {Batch,at,ivory,gold,navy} from './scenery.js'
import {shadow} from './pets.js'
import {rig,trot,jumpPose} from './motion.js'
import {toyCar} from './coinRun.js'
const wood=0xbd6536,black=0x222334
export const colors=[0xe43122,0x049c93,0xf5a62a,0x368ae3]
export function paw(b,x,y,z,s,c){
 b.orb(c,x,y-.08*s,z,.48*s,.36*s,.09*s)
 for(let i of [-1.5,-.5,.5,1.5])b.orb(c,x+.17*s*i,y+(.28-.078*Math.abs(i))*s,z,s*.14,s*.19,.08*s,0,0,-i*.35)
}
function badge(i){
 const b=new Batch()
 b.shape('rod',ivory,0,0,0,.29,.032,.29,Math.PI/2)
 if(!i)b.orb(0xf43b27,0,0,.03,.18).box(gold,0,0,.117,.123,.023,.02)
 if(i===1)for(let d of [-1,1])for(let f of [-1,1])b.box(navy,d*.066,f*.03,.022,.096,.014,.016,0,0,d*f*.31)
 if(i===2)b.orb(wood,0,0,.02,.126,.18,.07).orb(0x76372c,0,.056,.025,.164,.089,.09)
 if(i===3)paw(b,0,0,.026,.32,navy)
 return b.mesh()
}
export function roadster(i,model){
 const body=new T.Group(),b=new Batch(),color=colors[i],trim=[gold,ivory,0x953f24,ivory][i]
 const cushion=[.337,.381,.357,.331][i]
 b.box(wood,0,.221,0,1.06,.114,1.69)
 for(let j=-3;j<=3;j++)b.box(0xe8a154,j*.143,.285,0,.133,.03,1.63)
 b.orb(0x763632,0,cushion-.047,-.285,i===0?.89:.78,.141,.71)
 b.orb(0x9d4934,0,cushion+.061,-.558,.764,.29,.314)
 b.box(color,0,.411,.639,1.013,.278,.502).orb(color,0,.54,.637,1.01,.144,.538)
 b.box(trim,0,.599,.65,.118,.023,.349)
 for(const d of [-1,1]){
   for(let j=0;j<3;j++)b.box(j===2?trim:color,d*.507,.323+j*.103,0,.081,.094,1.676)
   for(const f of [-1,1]){
    b.orb(color,d*.565,.514,f*.557,.391,.158,.751)
    b.orb(0xffe3a3,d*.366,.45,f*.885,.139,.14,.073)
    b.box(color,d*.28,.37,f*.811,.435,.225,.085)
    b.orb(trim,d*.46,.378,f*.856,.044)
    b.bar(navy,[d*.54,.244,f*.81],[d*.431,.238,f*.971],.071)
   }
   b.bar(navy,[-.435,.238,d*.971],[.435,.238,d*.971],.071)
   at(badge(i),0,.436,d*.921,body).rotation.y=d===1?0:Math.PI
 }
 b.orb(gold,-.363,.647,.52,.154,.142,.154).pole(navy,-.363,.724,.52,.042,.034)
 b.bar(navy,[0,.332,.411],[0,.644,.26],.055)
 body.add(b.mesh())
 const wheel=new Batch().shape('ring',navy,0,0,0,.384,.384,.65)
 wheel.bar(navy,[-.164,0,0],[.164,0,0],.035).orb(gold,0,0,0,.155,.155,.068)
 paw(wheel,0,0,-.036,.161,navy)
 const helm=at(wheel.mesh(),0,.639,.272,body)
 helm.rotation.x=.36
 const tires=[],caps=[]
 for(const d of [-1,1])for(const f of [-1,1]){
  const mount=at(new T.Group(),d*.608,.238,f*.56,body)
  const w=new Batch()
  for(const [diam,len,col] of [[.474,.182,black],[.325,.195,ivory],[.123,.209,trim]])w.shape('rod',col,0,0,0,diam,len,diam,0,0,Math.PI/2)
  for(let k=0;k<6;k++)w.box(wood,d*.1,Math.sin(k*1.047)*.104,Math.cos(k*1.047)*.104,.013,.026,.084,-k*1.047)
  const tire=w.mesh();mount.add(tire);tires.push({mount,tire,f})
  const cap=new Batch().shape('rod',gold,0,0,0,.284,.034,.284,Math.PI/2)
  paw(cap,0,0,.024,.297,0x83471a)
  caps.push(at(cap.mesh(),d*.116,0,0,tire));caps.at(-1).rotation.y=d*Math.PI/2
 }
 at(shadow(1.93,2.47,.75),0,.019,0,body)
 const pet=model?.copy()
 if(pet){rig(pet);body.add(pet.actor);body.fur=pet.strands}
 body.pose=(t,c,award,seat=1,motion=false,look=0,sniff=0)=>{
  helm.rotation.z=c.turn*.45
  for(const {mount,tire,f} of tires){
   if(f>0)mount.rotation.y=-c.turn*.48
   tire.rotation.x=c.travel/.237
  }
  for(const cap of caps)cap.visible=!!award
  if(!pet)return
  const scale=[.88,.916,.915,.814][i],air=Math.sin(seat*Math.PI)
  const rest=1-seat,lean=motion?0:c.turn*.078
  pet.actor.scale.setScalar(scale)
  pet.actor.position.set(rest*(1.47-.08*sniff),cushion*seat+air*.53,-.164*seat+.343*rest)
  pet.actor.rotation.set(0,-rest*1.43,lean*seat)
  const paws=[-1,1].map(d=>new T.Vector3(.163*d,.042,0).applyEuler(helm.rotation).add(helm.position)
    .sub(pet.actor.position).applyAxisAngle(new T.Vector3(0,0,1),-lean).divideScalar(scale))
  trot(pet,t,{scale,sit:seat*1.86,sploot:sniff*.95,clearance:1,turn:-c.turn*.31+look*seat+.26*(c.happy||0),tilt:lean,nod:rest*.29+.49*sniff-.067,ear:c.speed*.014,tail:.28,
   jump:air>.01?jumpPose(seat,i===1||i===2):null,driver:{paws,weight:Math.max(0,seat*2-1)}})
 }
 return body
}
export function parked(sc){
 const car=at(roadster(0),toyCar.x,.034,toyCar.z,sc)
 car.rotation.y=.19;car.scale.setScalar(.435)
 return car
}
