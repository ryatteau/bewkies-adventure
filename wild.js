import * as T from './vendor/three.module.min.js'
import {Batch,at,shade,ivory,navy,gold,pine,berry} from './scenery.js'
import {build,ball,wood,tan,red,pink,aqua,leaf,blue,road} from './yards.js'
import {prop} from './actors.js'
import {by,range,bearing,wrap,places} from './trail.js'
import {clamp,mix,ease,bump,pulse} from './roster.js'
import {seedRandom} from './sound.js'
import {district} from './district.js'
const cocoa=0x563633,eye=0x201925,silver=0x929195,honey=0xc9763d,cream=0xffe3b1
export function animal(scene,type,s){
 let bird=['hen','goose'].includes(type),dog=['guard','old','puppy'].includes(type),mask=type==='coon',cat=type==='cat'
 let fur=({goose:ivory,hen:0xf7d499,coon:0x6f6869,cat:0x4d4750,old:0x926644,guard:0xc58a50,puppy:0xd89750,possum:silver})[type]
 let g=new T.Group();scene.add(g);g.scale.setScalar(s)
 build(g,0,0,0,b=>{
   b.orb(fur,0,.475,0,.56,.543,.915).orb(cream,0,.43,.217,.46,.481,.594)
   if(bird){
    b.orb(fur,0,.688,.326,.27,type==='hen'?.51:.79,.26)
    for(let j of [-1,1])b.orb(0xe2c39c,j*.236,.546,-.022,.172,.361,.586,.22)
   }
   if(dog)b.pole(type==='old'?aqua:berry,0,.649,.32,.436,.1)
 })
 let head=build(g,0,type==='goose'?1.11:bird?.92:.779,.393,b=>{
   b.orb(fur,0,0,0,bird?.369:.581,bird?.32:.515,bird?.35:.5)
   if(bird){
    b.orb(gold,0,-.041,.181,.224,.109,.268)
    if(type==='hen')for(let j=0;j<3;j++)b.orb(red,0,.139+j*.023,-.111+j*.092,.082,.147,.128)
   }else{
    b.orb(type==='old'?0xded2c2:cream,0,-.09,.197,.355,.241,.27)
    b.orb(type==='possum'?pink:eye,0,-.038,.334,.12,.079,.083)
    if(type==='guard')b.orb(pink,0,-.175,.296,.098,.115,.03)
   }
   for(let k of [-1,1]){
    if(!bird){
     if(type==='old'||type==='puppy')b.orb(cocoa,k*.276,-.036,-.011,.161,.44,.26,0,0,k*.22)
     else if(mask||type==='possum')b.orb(eye,k*.229,.171,-.045,.179,.193,.092)
     else{
      let h=type==='guard'?.481:.3
      b.shape('cone',fur,k*.206,.255,-.012,.296,h,.194,0,0,-k*.4)
      b.shape('cone',pink,k*.208,.265,.047,.172,h*.674,.082,0,0,-k*.4)
     }
     if(mask)b.orb(eye,k*.142,.002,.177,.273,.154,.105,0,0,k*.3)
     if(type==='old')b.orb(0xded2c2,k*.12,.109,.207,.144,.042,.049,0,0,k*-.21)
    }
    let x=k*(bird?.131:.116),z=bird?.102:.218
    b.orb(eye,x,.025,z,.088).orb(white,x-.015,.045,z+.037,.022)
   }
 })
 let tail=build(g,0,.53,-.338,b=>{
  if(mask){for(let j=0;j<6;j++)b.orb(j%2?silver:eye,0,.045*j,-j*.117,.21,.255,.218)}
  else b.orb(fur,0,.159,-.158,.137,.51,.145,-.756)
 })
 let legs=[]
 for(let j of [-1,1])for(let k of bird?[0]:[-1,1]){
   legs.push(build(g,j*.16,.397,.26*k,b=>b.pole(bird?gold:fur,0,-.157,0,bird?.054:.138,.315).orb(bird?gold:cream,0,-.335,.033,.16,.123,.219)))
 }
 let shadow=shade(g,0,0,1.27,1.8,.71,.02)
 g.act=(t,move=0,look=0,tilt=0)=>{
   head.rotation.set(.065*Math.sin(t*2),clamp(look,-.86,.86),tilt+.046*Math.sin(2*t))
   tail.rotation.y=Math.sin(t*(dog?7:3))*.45
   legs.forEach((l,j)=>l.rotation.x=Math.sin(t*13)*(j===1||j===2?1:-1)*move)
 }
 return g
}
const white=0xfffbeb
export function person(scene,x,z,s=1,baker=false){
 let skin=baker?0xae6545:0xe7a177,shirt=baker?ivory:0x229790
 let g=at(new T.Group(),x,0,z,scene);g.scale.setScalar(s)
 build(g,0,0,0,b=>{
   b.orb(shirt,0,1.33,0,.672,.94,.48).orb(skin,0,2,.016,.503,.61,.481)
   b.orb(cocoa,0,2.159,-.047,.536,.389,.494)
   b.orb(cocoa,-.134,2.176,.146,.287,.146,.198)
   b.orb(skin,0,1.977,.247,.106,.097,.084)
   for(let i of [-1,1]){
     b.orb(eye,i*.095,2.036,.246,.037,.055,.026)
     b.orb(berry,i*.112,1.931,.216,.054,.021,.021)
     b.pole(navy,i*.181,.558,0,.231,.949)
     b.orb(wood,i*.181,.109,.066,.239,.21,.406)
   }
   b.bar(shirt,[-.24,1.58,0],[-.426,1.079,.05],.192)
   b.orb(skin,-.426,1.055,.05,.171,.244,.169)
   if(baker)b.pole(ivory,0,2.323,0,.579,.263).orb(ivory,0,2.46,0,.67,.314,.641).box(pink,0,1.224,.205,.52,.75,.129)
 })
 g.arm=build(g,.24,1.54,0,b=>b.bar(shirt,[0,0,0],[.288,.31,.12],.163).bar(skin,[.288,.31,.12],[.343,.611,.165],.128).orb(skin,.341,.65,.17,.201,.236,.133))
 shade(g,0,0,1.3,1.07,.62,.018)
 return g
}
export function life(scene){
 const guard=animal(scene,'guard',.582),friend=person(scene,12.86,21),baker=person(scene,20.66,31,1,true)
 const b=new Batch()
 b.pole(0xc45938,.8,.301,25.7,.712,.6).pole(0xd67952,.8,.101,25.7,.796,.174)
 for(let [x,z] of [[-3,32.2],[3.6,29.7]]){
  b.pole(wood,x,.171,z,.723,.343).pole(tan,x,.299,z,.804,.099)
  if(x<0)b.orb(blue,x,.42,z,.437)
  else for(let i=0;i<5;i++)b.shape('cone',gold,x+.171*Math.sin(i*1.257),.509+.171*Math.cos(i*1.257),z,.23,.29,.18,0,0,-1.257*i)
 }
 for(let i=0;i<11;i++){
   let x=-5.6+i*.926,z=30.85-.15*i+(i%2)*.27
   b.orb(ivory,x,.038,z,.184,.018,.218)
   for(let j=-1;j<=1;j++)b.orb(ivory,x+.14-.043*Math.abs(j),.04,z+.072*j,.053,.02,.06)
 }
 scene.add(b.mesh())
 const bow=build(scene,1.66,.16,26.38,a=>ball(a),.55)
 const button=build(scene,12.52,.766,25.21,a=>a.box(blue,0,0,0,.5,.066,.132).orb(aqua,0,.053,0,.17))
 const robot=build(scene,9.4,0,24,a=>a.pole(navy,0,.126,0,.897,.212).pole(white,0,.226,0,.836,.055).pole(aqua,0,.26,0,.15,.02))
 const mirror=animal(scene,'cat',.64);mirror.position.set(14.48,.124,23.02);mirror.rotation.y=-1.57
 const flapBall=build(scene,.4,.314,21.96,a=>ball(a),1.32)
 const nut=prop('acorn');scene.add(nut)
 const chute=build(scene,-.74,.57,21.89,a=>a.box(tan,0,0,0,1.53,.095,.27,0,0,-.46))
 const print=build(scene,10.47,2.31,14.1,b=>b.orb(aqua,0,0,0,.271).orb(aqua,.12,.13,0,.154).orb(gold,.21,.14,0,.12,.076,.08))
 const patch=build(scene,-4,.017,18,b=>b.orb(wood,0,0,0,1.12,.15,.84).orb(tan,0,.06,0,.57,.12,.34))
 const lid=build(scene,13,.072,28,b=>b.pole(0xaabbcc,0,0,0,.46,.062).pole(gold,0,.04,0,.32,.04))
 const snack=build(scene,0,0,0,b=>b.orb(berry,0,0,0,.57,.16,.17).orb(tan,0,-.06,0,.52,.14,.23))
 const music=build(scene,14,.64,24.86,b=>b.pole(leaf,0,0,0,.15,.427).orb(leaf,0,.166,0,.149).orb(leaf,.03,-.191,0,.19).orb(gold,0,.298,0,.052))
 const bedToy=build(scene,4,.24,26,b=>ball(b))
 const petal=build(scene,8.57,1.94,13,b=>b.box(berry,0,0,0,.104,1,.054).shape('bloom',0xff8074,0,-.48,0,.291,.26,.237))
 const dot=build(scene,8.57,.051,13,b=>b.orb(0xff1812,0,0,0,.193,.052,.19))
 const branch=district(scene)
 let current=-1,elapsed=0
 return {step(g,t,id,q,actor){
  let {s,lead:p}=g,f=s.flags,day=s.time
  if(current!==day){current=day;elapsed=t}
  if(f.trust)guard.position.set(19.18,.051+.107*Math.abs(Math.sin(t*5)),9.46)
  else guard.position.set(.8,.613+((id==='tiny')?.174*Math.abs(Math.sin(q*7)):0),25.7)
  guard.rotation.y=f.trust?2.21:3.15;guard.act(t,0,Math.sin(t*2)*.3,f.tiny?.2:0)
  bow.visible=f.tiny&&!f.bluebow
  if(id==='tiny'){let n=ease(.7,1.66,q);bow.position.set(.821+n*.84,.872-.71*n+.35*Math.sin(Math.PI*n),25.7+n*.68)}
  button.visible=!f.cushion
  friend.rotation.y=Math.PI;friend.arm.rotation.z=.36*Math.sin(t*5)
  if(f.porch){
    let a=f.basket?1:f.carry?.76:f.lead?.49:.24
    friend.position.x=mix(friend.position.x,12.86+a*10,.051)
    friend.position.z=mix(friend.position.z,21.1-a*13.3,.051)
    friend.rotation.y=f.basket?-.72:2.31
  }
  baker.rotation.y=3.57;baker.arm.rotation.z=.28*Math.sin(t*4)
  robot.position.set(id==='robot'?actor[2].x:9.38,.044,id==='robot'?actor[2].z:24)
  mirror.visible=id==='mirror';mirror.act(t,0,.08,.4*Math.sin(q*3))
  flapBall.visible=!f.flap||id==='flap'
  let u=id==='flap'?ease(.28,1.76,q):0
  flapBall.position.x=.4+1.29*u;flapBall.rotation.z=-4*u
   nut.visible=!f.flap||id==='flap';nut.position.set(-1.26+u*1.22,.987-.61*u,21.86);nut.scale.setScalar(1.32)
  patch.visible=!f.dig;lid.visible=!f.lid;lid.rotation.z=.23*Math.sin(t*2)
  snack.visible=id==='picnic'||f.picnic;snack.position.set(id==='picnic'?4.7+ease(1,2,q):2.46,id==='picnic'?.27:.265,id==='picnic'?32:4)
  music.rotation.z=.26*Math.sin(t*3);music.scale.setScalar(f.pickle?1.15+.16*Math.sin(6*t):1)
  bedToy.visible=!s.toy;bedToy.position.set(s.bed?2.79:4,s.bed?.39:.239,s.bed?4:26)
  petal.rotation.z=.37*Math.sin(t*3);dot.visible=day>=2;dot.position.x=8.6+Math.sin(t*3)
  branch(g,t,id,q,actor)
 }}
}
