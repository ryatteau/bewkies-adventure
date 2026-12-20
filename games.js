import {build,tan,wood,blue,aqua} from './yards.js'
import {ivory,navy,berry,gold,shade} from './scenery.js'
import {chutePath,acornPath,squirrelCatch} from './moments.js'
import {ease} from './roster.js'

// Both activities have an approach at the left, a running surface, and a catch at the right.
function catcher(b,x,z,base){
 for(let j=0;j<19;j++){
  const a=2*Math.PI*j/19
  b.pole(j%2?tan:0xbb703a,x+.315*Math.sin(a),base+.141,z+.315*Math.cos(a),.086,.282)
 }
 for(let j=0;j<6;j++)b.shape('ring',j%2?0xbb783e:0xe7ad59,x,base+.049*j+.047,z,.743,.742,.72,1.57)
 b.pole(0x864128,x,base+.025,z,.61,.05)
 b.orb(0xf5c369,x,base+.052,z,.617,.061,.602)
 b.shape('ring',aqua,x,base+.229,z,.773,.774,.74,1.57)
}
export function playTables(sc,b){
 const chute=30.86
 // A nonslip step for Chester. The red ball meets the sloping bed at its lower tangent.
 b.box(wood,14.418,.181,chute,.94,.269,.715)
 b.box(blue,14.418,.322,chute,.937,.024,.725)
 for(let i=0;i<5;i++)b.box(0x6fc6c5,14.124+.15*i,.337,chute,.07,.008,.71)
 const angle=-Math.atan(.334/1.82)
 b.box(tan,16.053,.461,chute,2.054,.084,.494,0,0,angle)
 for(let k of [-1,1]){
  b.box(wood,16.065,.517,chute+k*.224,2.046,.102,.058,0,0,angle)
  b.box(0xe6b56d,16.065,.576,chute+k*.224,2.046,.019,.062,0,0,angle)
  for(let j=0;j<3;j++){
    const x=15.48+.46*j
    b.box(ivory,x,.497-.184*(x-16),chute+k*.054,.15,.015,.042,0,.72*k,angle)
  }
  for(let x of [15.15,16.73]){
    const y=.403-.184*(x-16)
    b.box(wood,x,.046+y/2,chute+k*.138,.115,y,.088)
  }
 }
 catcher(b,17.44,chute,.046)
 shade(sc,16,chute,4.41,1.08,.49,.056)
 const ball=build(sc,0,0,0,b=>{
   b.orb(0xe82f26,0,0,0,.278)
   for(const a of [-.41,.41])b.shape('ring',ivory,0,0,0,.285,.285,.34,0,a,.14)
   b.orb(gold,0,.03,-.135,.075,.075,.021)
 })
 ball.name='Chester’s ball'
 const shelf=30.35
 b.box(wood,32.781,.098,shelf,1.023,.196,.712)
 b.box(aqua,32.781,.201,shelf,1.024,.017,.715)
 for(let j=0;j<6;j++)b.box(ivory,32.385+.158*j,.212,shelf,.036,.007,.71)
 for(let i of [-1,1]){
  for(let k of [-1,1])b.box(0x72402b,34.16+.694*i,.182,shelf+.206*k,.104,.366,.104)
  b.box(wood,34.16,.233,shelf+.194*i,1.45,.112,.075)
 }
 for(let j=0;j<3;j++)b.box(j%2?tan:0xcd814a,34.16,.353,shelf+.191*(j-1),1.72,.081,.184)
 b.box(0x176568,34.16,.323,shelf-.282,1.72,.063,.03)
 shade(sc,34,shelf,3.7,1.05,.61,.017)
 catcher(b,35.59,shelf,.006)
 const acorn=build(sc,0,0,0,b=>{
   b.orb(0xc16a25,0,0,0,.237,.298,.237)
   b.orb(0x95491a,0,-.142,0,.04,.04,.04)
   b.orb(0x723911,0,.093,0,.267,.138,.267)
   for(let j=0;j<14;j++){
    const a=j*.449
    b.orb(0x8c4b1d,.11*Math.sin(a),.096,.11*Math.cos(a),.054,.076,.054)
   }
   b.bar(wood,[0,.136,0],[.035,.226,0],.041)
   b.orb(0x5c8e3a,.106,.218,0,.184,.063,.101,0,.19,.46)
 })
 acorn.name='Chester’s acorn'
 const spot=shade(sc,0,0,.46,.32,.74)
 return (id,t,flags)=>{
  const inChute=id==='chute',atShelf=id==='shelf'
  const p=chutePath(inChute?t:flags.chute?8:0),a=acornPath(atShelf?t:flags.shelf?8:0)
  ball.position.set(p.x,p.y,p.z);ball.rotation.z=p.roll
  acorn.position.set(a.x,a.y,a.z);acorn.rotation.set(0,a.roll*.35,a.roll)
  if(atShelf&&t>4.96){
    const {x,y,z,yaw,lift}=squirrelCatch(t)
    acorn.position.x+=(x+.257*Math.sin(yaw)-a.x)*lift
    acorn.position.y+=(y+.125-a.y)*lift
    acorn.position.z+=(z+.257*Math.cos(yaw)-a.z)*lift
    acorn.rotation.x=-.36*lift
    acorn.rotation.y*=1-lift
    acorn.rotation.z+=(-.59-a.roll)*lift
  }
  spot.visible=atShelf||inChute
  spot.position.set(inChute?p.x:a.x,inChute?p.y-.132:.397,inChute?p.z:a.z)
  spot.material.opacity=.72*(1-ease(inChute?4:3.66,inChute?4.1:3.77,t))
 }
}
export function flowerLights(sc,x,z,i){
 const front=build(sc,x,1.1,z,b=>{
  b.shape('ring',0x60e9bb,0,0,0,1.354,1.354,.85)
  for(let side of [-1,1]){
    b.bar(ivory,[-.111,.009,side*.236],[-.027,-.077,side*.236],.057)
    b.bar(ivory,[-.027,-.077,side*.236],[.139,.105,side*.236],.057)
    b.orb(0x027460,0,0,side*.19,.366,.365,.053)
  }
 })
 const dots=Array.from({length:i+2},(_,j)=>build(sc,x+(j-(i+1)/2)*.19,.338,z,b=>{
   for(let side of [-1,1])b.orb(gold,0,0,side*.092,.162)
 }))
 return n=>{
  front.visible=n===i+2
  dots.forEach((d,j)=>d.visible=j<n)
 }
}
