import * as T from './vendor/three.module.min.js'
export const pipLines=['Bet you can’t catch me!','You caught me!']
export function group(parent,x=0,y=0,z=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
export function shape(parent,geometry,color,x,y,z,shine=false){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:shine?.28:.78,metalness:shine?.28:0,side:T.DoubleSide}))
 m.position.set(x,y,z);parent.add(m);return m
}
export function ell(p,c,x,y,z,w,h=w,d=w){
 const m=shape(p,new T.SphereGeometry(1,20,14),c,x,y,z);m.scale.set(w,h,d);return m
}
export function loop(p,c,x,y,z,r,t){
 return shape(p,new T.TorusGeometry(r,t,10,56),c,x,y,z,true)
}
export function wing(p,c,points,depth=.046){
 const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return shape(p,new T.ExtrudeGeometry(path,{depth,bevelThickness:.02,bevelSize:.025,bevelSegments:2}),c,0,0,0)
}
// Balloon passenger. Local forward is -Z in the chase camera.
export function makePip(scene){
 const body=group(scene),head=group(body,0,.17,-.42),tail=group(body,0,.02,.52)
 const yellow=0xffd229,ink=0x24191c,brown=0x874522,leather=0x713924
 const arms=[],eyes=[],ears=[],feet=[]
 const V=T.Vector3
 function cord(parent,c,r,points){
  const path=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
  return shape(parent,new T.TubeGeometry(path,points.length*4,r,6,false),c,0,0,0)
 }
 function lathe(parent,c,profile){
  return shape(parent,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24),c,0,0,0)
 }
 ell(body,yellow,0,0,.075,.414,.36,.591)
 ell(head,yellow,0,0,0,.434,.417,.391)
 for(const s of [-1,1]){
  const ear=group(head,.225*s,.284,.016)
  ears.push(ear)
  lathe(ear,yellow,[[.062,0],[.083,.1],[.097,.22],[.094,.31],[.08,.41]])
  lathe(ear,ink,[[.08,.41],[.059,.49],[.025,.57],[0,.606]])
  ell(head,0xf03a27,s*.319,-.104,-.25,.1,.104,.042).rotation.y=-s*.69
  const eye=group(head,s*.202,.066,-.344)
  eye.rotation.y=-s*.42
  ell(eye,ink,0,0,0,.073,.079,.039)
  ell(eye,0xffffff,.017,.028,-.033,.023)
  eyes.push(eye)
  cord(head,ink,.009,[[0,-.084,-.386],[.056*s,-.108,-.378],[.115*s,-.084,-.373]])
  const arm=group(body,s*.277,.016,-.216)
  ell(arm,yellow,.232*s,0,0,.303,.116,.143)
  for(let k=-2;k<=2;k++)ell(arm,yellow,(.521-.012*k*k)*s,.002,k*.04,.043,.033,.029)
  arms.push(arm)
  const foot=group(body,.253*s,-.18,.374)
  ell(foot,yellow,0,-.064,.103,.097,.103,.204)
  feet.push(foot)
 }
 ell(head,ink,0,-.008,-.392,.03,.018,.014)
 ell(head,0x672234,0,-.154,-.362,.095,.089,.019).rotation.x=-.35
 ell(head,0xff8295,0,-.19,-.36,.069,.046,.017).rotation.x=-.44
 // Two coat stripes hug the curve of the back.
 for(const z of [.235,.406]){
  const r=Math.sqrt(1-((z-.075)/.591)**2)
  cord(body,brown,.036,Array.from({length:13},(_,i)=>{
   const a=(i-6)*.19
   return [.394*r*Math.sin(a),.347*r*Math.cos(a),z]
  }))
 }
 const belt=loop(body,leather,0,0,-.054,.4,.033)
 belt.scale.y=.88
 loop(body,0xd89b45,0,.418,-.054,.061,.016).rotation.y=Math.PI/2
 wing(tail,brown,[[-.05,0],[.1,.18],[.04,.24],[.18,.36],[.26,.28],[.17,.21],[.23,.15],[.045,-.03]],.055)
 wing(tail,yellow,[[.104,.31],[.296,.49],[.133,.684],[.764,1.036],[.748,.732],[.452,.613],[.553,.427],[.219,.224]],.06)
 const lift=group(body,0,.463,-.054)
 const colors=[0xf64e41,0x5eb8ff,0x58cf72,0xad6ce3,0xff83ac,0xffcf2e,0xff6384,0x65beff]
 const bunch=[[0,1.56,0],[-.4,1.37,-.19],[.464,.995,.025],[-.489,.972,.083],
  [-.104,1.106,-.396],[.282,1.335,-.313],[.375,1.335,.208],[.015,1.086,.354]]
 bunch.forEach(([x,y,z],i)=>{
  const balloon=group(lift,x,y,z)
  balloon.rotation.z=-Math.atan2(x,y)
  balloon.rotation.x=Math.atan2(z,y)
  const skin=lathe(balloon,colors[i],[[.01,-.326],[.077,-.286],[.163,-.212],[.228,-.109],[.25,.018],[.232,.129],[.18,.217],[.105,.269],[0,.292]])
  skin.material.roughness=.23
  skin.material.emissive.setHex(colors[i]).multiplyScalar(.12)
  shape(balloon,new T.CylinderGeometry(.014,.042,.055,10),colors[i],0,-.346,0)
  cord(lift,0x493730,.006,[[0,0,0],[x*.46,y*.46,z*.46],[x,y,z]])
 })
 body.pose=(t,bank,look,excite,tag)=>{
  body.rotation.z=bank
  lift.rotation.z=-bank*1.27+.055*Math.sin(t*2)
  lift.rotation.x=.16+.074*Math.sin(t*2.4)
  tail.rotation.y=-.59+.15*Math.sin(t*3)-bank
  tail.rotation.x=.24+.1*Math.sin(t*4)
  head.rotation.y=look*2.64
  head.rotation.z=.065*Math.sin(t*3)
  arms.forEach((arm,i)=>{
   const s=i?1:-1
   arm.rotation.z=s*(-.12+.17*Math.sin(t*(excite?12:5))+(i?tag*1.15:0))
   feet[i].rotation.x=.29+s*.19*Math.sin(t*6)
   ears[i].rotation.z=-s*(.59+.056*Math.sin(t*5))
   ears[i].rotation.x=.32+.12*Math.sin(t*4+s)
   eyes[i].scale.y=t%4<.1?.09:1
  })
 }
 return body
}
export function huntDisplay(home){
 const root=group(home,-4,0,-27.46),gold=0xffb423,navy=0x123b48
 for(const [r,y,h,c] of [[.82,.08,.16,navy],[.74,.19,.07,gold],[.59,.29,.17,0x217978],[.52,.411,.087,gold]]){
  shape(root,new T.CylinderGeometry(r,r+.04,h,48),c,0,y,0)
 }
 const ball=group(root,0,1,0)
 for(const i of [0,1])shape(ball,new T.SphereGeometry(.568,48,20,0,Math.PI*2,i*Math.PI/2,Math.PI/2),i?0xfff0ce:0xd92728,0,0,0,true)
 loop(ball,gold,0,0,0,.557,.045).rotation.x=Math.PI/2
 for(const s of [-1,1])for(let j=0;j<3;j++)ell(ball,gold,s*(.49-j*.045),.13-j*.096,.37,.334-j*.046,.066,.07).rotation.z=s*(.44-j*.12)
 ell(ball,navy,0,0,.54,.254,.254,.066)
 loop(ball,gold,0,0,.581,.226,.023)
 ell(ball,gold,0,-.057,.611,.107,.078,.02)
 for(const s of [-1,1])for(const j of [0,1])ell(ball,gold,s*(.046+j*.079),.1-j*.052,.612,.034,.045,.018)
 const c=document.createElement('canvas');c.width=896;c.height=208
 const b=c.getContext('2d');b.fillStyle='#ffbe39';b.beginPath();b.roundRect(0,0,896,208,62);b.fill()
 b.fillStyle='#103d49';b.beginPath();b.roundRect(10,10,876,188,54);b.fill()
 b.textAlign='center';b.fillStyle='#fff2c9';b.font='96px Lilita, sans-serif';b.fillText("Catch ’em all",448,117,819)
 b.fillStyle='#ffcf5b';b.font='900 42px Nunito, sans-serif';b.fillText('★   GOLD RING CHASE   ★',448,174)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(2.55,.595),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide}))
 sign.position.y=1.96;root.add(sign)
 for(const s of [-1,1])shape(root,new T.CylinderGeometry(.047,.063,1.94),navy,s*.88,.97,-.13)
 return t=>{ball.rotation.y=.3*Math.sin(t*1.8)}
}
