import {Sculpt,joint} from './sculpt.js'
import {bump} from './roster.js'

const skin=0xd88958,cheek=0xdf8956,hair=0x341e19,red=0xdb3823,teal=0x117973,denim=0x30425a,cream=0xffefd2

// Local +Z faces the road. Keep the cap and curls attached to the turning head.
function portrait(parent){
 const face=new Sculpt(91)
 face.skin([[-.153,.012,.018,.057],[-.146,.056,.065,.048],[-.121,.09,.1,.029],
 [-.084,.121,.124,.013],[-.046,.14,.136,.008],[-.012,.143,.137,.003],
 [.038,.146,.145],[.092,.139,.14],[.14,.103,.106],[.167,.016,.026]],
 (u,v,j)=>j===4&&v>.4?cheek:skin,32)
 face.bead(0,-.028,.136,.023,.039,.014,skin)
 face.bead(0,-.047,.149,.027,.018,.021,0xdc8151)
 const eyes=new Sculpt()
 for(const s of [-1,1]){
   face.bead(.143*s,-.043,.014,.033,.046,.029,skin)
   face.bead(.154*s,-.042,.038,.015,.027,.008,0xb15d40)
   face.bead(.014*s,-.055,.162,.006,.003,.004,0x793a29)
   eyes.bead(.059*s,0,.124,.037,.031,.018,0xffeddc,18)
   eyes.bead(.056*s,0,.14,.023,.026,.008,0x583121,16)
   eyes.bead(.056*s,.001,.146,.015,.019,.005,0x211616)
   eyes.bead(.056*s-.006,.01,.151,.0056,.0056,.003,0xffffff)
   eyes.stroke([[.025*s,.006,.139],[.056*s,.03,.138],[.081*s,.025,.128],[.095*s,.006,.112]],.0037,hair)
   face.stroke([[.03*s,.047,.145],[.054*s,.053,.14],[.078*s,.05,.13],[.098*s,.04,.115]],.009,hair)
   for(let k=0;k<3;k++)face.bead(s*(.067+k*.009),-.046+.004*(k%2),.129-k*.005,.002,.002,.002,0xab5837)
 }
 face.stroke([[-.056,-.077,.125],[-.039,-.089,.132],[0,-.095,.136],[.039,-.089,.132],[.056,-.077,.125]],.0046,0x703021)
 face.stroke([[-.025,-.102,.132],[0,-.104,.133],[.025,-.102,.132]],.004,0xec9969)
 face.bead(0,.021,-.044,.15,.14,.121,hair,22)
 for(let k=0;k<32;k++){
   const a=k*2*Math.PI/32,h=.081-.052*Math.sin(a)**2-.142*Math.max(0,-Math.cos(a))
   const x=Math.sin(a)*.141,z=Math.cos(a)*.14
   face.bead(x,h+.012*face.r(),z*.955,.026,.031,.026,k%2?hair:0x44271b)
   face.bead(x*.91,h+.032,z*.86,.032,.031,.03,hair)
   if(Math.cos(a)<-.17)face.bead(x*.98,h+.072,z-.018,.03,.049,.033,hair)
 }
 face.skin([[.068,.163,.171,-.008],[.078,.174,.181,-.008],[.106,.172,.179,-.009],
 [.147,.153,.16,-.012],[.186,.108,.113,-.011],[.208,.054,.06,-.01],[.216,.002,.002,-.01]],red,32)
 face.bead(0,.215,-.01,.018,.01,.018,0xa02b1e)
 face.skin([[.074,.124,.007,.092],[.123,.158,.01,.091],[.191,.148,.011,.09],
 [.234,.111,.009,.086],[.252,.067,.008,.084],[.26,.003,.002,.083]],red,24,0,'z')
 for(const a of [0,1.3,-1.3,Math.PI]){
   face.stroke([[.174,.079],[.17,.113],[.142,.161],[.096,.195],[.01,.216]].map(([r,y])=>[r*Math.sin(a),y,(r+.008)*Math.cos(a)-.009]),.0021,0xb7291d)
 }
 const head=face.attach(parent,0,1.458,.102)
 const gaze=eyes.attach(head,0,.001,0)
 return (t,look)=>{
   head.rotation.y=look
   head.rotation.x=.065+.032*Math.sin(2*t)+Math.abs(look)*.28
   gaze.scale.y=1-.96*bump(t%3.49,1.38,1.45,1.48,1.56)
 }
}

function leg(parent,s){
 const x=s*.117
 const thigh=new Sculpt().skin([[-.385,.012,.012],[-.37,.054,.054],[-.33,.073,.075],
 [-.25,.072,.079],[-.116,.087,.091],[0,.089,.09],[.058,.054,.059],[.075,.004,.003]],denim).attach(parent,x,.923,-.224)
 const shin=new Sculpt().skin([[-.344,.059,.059],[-.29,.062,.067],[-.272,.069,.068],
 [-.26,.066,.062],[-.15,.076,.078],[-.067,.069,.074],[-.043,.077,.077],[0,.071,.07],[.044,.05,.052],[.062,.004,.004]],denim)
 shin.skin([[-.355,.06,.063],[-.35,.071,.075],[-.312,.071,.076],[-.309,.062,.063]],0x899194)
 const calf=shin.attach(parent)
 const foot=new Sculpt()
 foot.skin([[-.079,.004,.004,.05],[-.078,.061,.124,.046],[-.056,.064,.128,.046],
 [-.051,.063,.126,.046],[-.024,.062,.12,.045],[-.009,.057,.106,.036],
 [.016,.054,.075,.008],[.036,.052,.059],[.04,.004,.004]],(u,v,j)=>j<3?0xb47a48:v<-.72?red:cream)
 for(let j=0;j<4;j++)foot.stroke([[-.034,.017-j*.009,.055+j*.017],[0,.021-j*.009,.066+j*.017],[.034,.017-j*.009,.055+j*.017]],.004,0xe6c491)
 const shoe=foot.attach(parent)
 const pedal=new Sculpt().bead(0,0,0,.073,.016,.041,0x252e39).attach(parent)
 const crank=new Sculpt().stroke([[s*.062,0,0],[s*.073,0,.113],[x,0,.113]],.012,0xc7c5ba).attach(parent,0,.276,-.066)
 pedal.name='Pedal'+s;shoe.name='Shoe'+s;crank.name='Crank'+s
 return a=>{
   const y=.276+.113*Math.sin(a),z=-.066+.113*Math.cos(a)
   pedal.position.set(x,y,z)
   crank.rotation.x=-a
   shoe.position.set(x,y+.092,z-.05)
   // Two equal links meet in front of the hip. The shoe stays level on the pedal.
   const dy=.923-shoe.position.y,dz=shoe.position.z+.224
   const base=Math.atan2(dz,dy),bend=Math.acos(Math.min(1,Math.hypot(dy,dz)/.68))
   thigh.rotation.x=-base-bend
   calf.position.set(x,.923-.34*Math.cos(base+bend),-.224+.34*Math.sin(base+bend))
   calf.rotation.x=bend-base
 }
}

export function cyclist(bike){
 bike.name='Bicycle'
 const root=joint(bike)
 root.rotation.y=Math.PI/2
 const body=new Sculpt()
 body.bead(0,.94,-.225,.184,.109,.13,denim,22)
 body.skin([[1.258,.051,.054,.008],[1.29,.056,.051,.032],
 [1.316,.056,.054,.058],[1.368,.066,.069,.091]],skin,20)
 body.skin([[.939,.148,.116,-.224],[.952,.178,.131,-.216],[.973,.181,.136,-.211],
 [.989,.169,.128,-.209],[1.014,.175,.134,-.197],[1.042,.157,.129,-.18],
 [1.123,.16,.131,-.139],[1.198,.174,.127,-.079],[1.243,.182,.111,-.043],
 [1.275,.134,.102,0],[1.289,.083,.085,.027],[1.294,.058,.055,.036]],(u,v,j)=>j===2||j===10?0x0c605d:teal,24)
 for(const s of [-1,1]){
   // Cross sections run from shoulder to wrist and wrap around each grip.
   body.skin([[.063,.055,.055,1.154,.176*s],[.115,.049,.048,1.116,.192*s],
   [.162,.044,.044,1.082,.197*s],[.184,.045,.044,1.075,.199*s],
   [.222,.045,.045,1.072,.196*s],[.311,.032,.034,1.063,.183*s],[.354,.031,.03,1.057,.177*s]],skin,16,0,'z')
   body.skin([[-.118,.01,.013,1.208,.145*s],[-.093,.061,.072,1.212,.145*s],
   [-.031,.074,.084,1.208,.154*s],[.023,.072,.077,1.183,.163*s],
   [.09,.068,.071,1.136,.18*s],[.106,.069,.072,1.127,.182*s],[.108,.052,.056,1.127,.182*s]],(u,v,j)=>j===5?0x0c605d:teal,18,0,'z')
   body.bead(s*.178,1.061,.36,.05,.031,.046,skin)
   for(let j=0;j<4;j++)body.bead(s*(.144+.022*j),1.044,.393,.012,.031,.015,skin)
   body.bead(s*.134,1.037,.351,.018,.019,.036,skin)
 }
 body.attach(root)
 const turn=portrait(root),left=leg(root,-1),right=leg(root,1)
 return (distance,t,look=0)=>{
   // Local +Z is forward. The leading pedal travels down on the power stroke.
   const a=-distance*1.92
   left(a);right(a+Math.PI)
   turn(t,look)
 }
}
