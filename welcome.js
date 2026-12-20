import * as T from './vendor/three.module.min.js'
import {joint,Sculpt} from './sculpt.js'
import {shadow} from './pets.js'
import {bump,clamp,ease,mix} from './roster.js'

const skin=0xf5af87,rose=0xe49576,cream=0xfff8ed,knit=0xd6bea5,edge=0xecd6bb
const denim=0x354566,boot=0x683a29,espresso=0x43261f,chestnut=0x653722,honey=0xaf6938
const vec=(...xyz)=>new T.Vector3(...xyz)

// Taper each lock along a curved parting. The outer streak follows the same strand.
function lock(art,path,width,tint){
 const curve=new T.CatmullRomCurve3(path.map(p=>vec(...p)))
 const rows=[],sheen=[]
 for(let i=0;i<=18;i++){
   const u=i/18,p=curve.getPoint(u),w=width*(.7+.3*Math.sin(Math.PI*u))*(1-ease(.65,1.02,u))
   rows.push([p.y,w,w*.73,p.z,p.x])
   sheen.push([p.y,w*.128,w*.108,p.z+Math.sign(p.z)*w*.694,p.x+w*.18])
 }
 art.skin(rows,tint,10).skin(sheen,tint===espresso?0x81462a:honey,7)
}

function portrait(chest){
 const head=joint(chest,0,1.012,.03)
 const face=new Sculpt(76),eyes=new Sculpt(),mouth=new Sculpt()
 face.skin([[-.229,.025,.042,.096],[-.215,.074,.092,.065],[-.181,.119,.132,.033],
  [-.131,.149,.156,.021],[-.078,.172,.173,.012],[-.042,.185,.184,.008],
  [.014,.181,.18,.006],[.074,.183,.192],[.137,.179,.19,-.011],
  [.19,.154,.16,-.018],[.226,.104,.117,-.013],[.247,.01,.011]],
  (u,v,j)=>j===5&&v>.41&&Math.abs(u)>.36?0xeea17d:skin,40)
 face.skin([[-.084,.012,.011,.195],[-.075,.035,.024,.202],[-.061,.032,.036,.206],
  [-.048,.023,.032,.201],[.007,.017,.015,.184],[.049,.019,.009,.176]],skin,18)
 for(const s of [-1,1]){
   face.bead(.018*s,-.075,.219,.008,.004,.006,0xb5654c)
   face.bead(.182*s,-.056,0,.03,.057,.038,rose)
   face.bead(.193*s,-.095,.026,.016,.017,.015,0xffe5ae)
   face.bead(.195*s,-.091,.036,.01,.01,.007,cream)
   face.stroke([[.036*s,.047,.185],[.08*s,.058,.177],[.109*s,.059,.157],[.14*s,.043,.123]],.0085,0x69402d,9)
   eyes.bead(.078*s,0,.17,.04,.022,.017,0xfff5e7,20)
   eyes.bead(.075*s,0,.185,.019,.02,.006,0x516047,18)
   eyes.bead(.075*s,-.001,.189,.012,.015,.005,0x201916)
   eyes.bead(.075*s-.006,.006,.194,.005,.005,.003,0xffffff)
   eyes.stroke([[.042*s,-.001,.184],[.07*s,.02,.184],[.098*s,.018,.168],[.124*s,.009,.147]],.0047,espresso)
   eyes.stroke([[.047*s,-.008,.184],[.075*s,-.021,.179],[.112*s,-.009,.152]],.003,0xb66a52)
 }
 // Scale the smile around its centre, including the lips and teeth.
 mouth.stroke([[-.078,.025,.157],[-.052,.002,.173],[0,-.002,.18],[.052,.002,.173],[.078,.025,.157]],.012,0x994033)
 mouth.bead(0,-.003,.181,.061,.019,.008,0x87322b,18)
 mouth.stroke([[-.06,.009,.177],[-.035,.002,.187],[0,.001,.19],[.035,.002,.187],[.06,.009,.177]],.01,cream,12)
 mouth.stroke([[-.065,.004,.172],[-.036,-.018,.182],[0,-.021,.186],[.036,-.018,.182],[.065,.004,.172]],.007,0xcf685d)
 const smile=mouth.attach(head,0,-.132,0)
 face.attach(head)
 const gaze=eyes.attach(head,0,.001,0)
 const hair=new Sculpt(17)
 hair.bead(0,.058,-.082,.213,.23,.169,espresso,28)
 hair.skin([[.135,.196,.212,-.02],[.181,.198,.206,-.021],[.23,.179,.181,-.021],
 [.269,.129,.14,-.008],[.289,.063,.081,.002],[.297,.009,.01]],espresso,30)
 for(let j=-5;j<=5;j++){
   const x=j*.036
   lock(hair,[[x,.18,-.106],[x*1.11,.025,-.18+.06*(j/5)**2],
     [x*1.08+.023,-.174,-.173],[x*1.23-.013,-.374,-.21],
     [x*1.28+.014,-.564,-.239],[x*1.14,-.776+.065*Math.cos(j*3),-.286]],.067,j%2?espresso:chestnut)
 }
 for(let j=0;j<5;j++){
   const h=j*.013
   lock(hair,[[.059,.268,.093-h],[-.029,.239+h*.6,.154-h],[-.136-h,.133+h,.161-h],
    [-.187-h,.021,.082-h],[-.188-h,-.143,.096-h]],.045,j%2?espresso:chestnut)
   lock(hair,[[.056,.26,.08-h],[.141,.191,.12-h],[.18+h,.077,.087-h],
    [.174+h,-.066,-.034-h],[.209+h,-.31,-.104-h],[.215+h,-.457,-.19-h]],.038,j%2?espresso:chestnut)
 }
 hair.attach(head)
 const fall=new Sculpt()
 for(let j=0;j<6;j++){
   const d=j*.021
   lock(fall,[[-.184-d*.38,1.046,.06],[-.18-d,.874,.124],
    [-.123-d,.754,.228],[-.182-d,.609,.239],[-.142-d,.487,.259],
    [-.188-d,.311+.051*Math.sin(2*j),.283]],.037,j%2?chestnut:espresso)
 }
 const waves=fall.attach(chest)
 return (t,joy,pitch,yaw,tilt)=>{
   const blink=Math.pow(Math.max(0,Math.cos(t*2.04)),124)
   gaze.scale.y=(1-.95*blink)*(1-.16*joy)
   smile.scale.set(.78+.26*joy,.24+.86*joy,1)
   head.rotation.set(pitch,yaw,tilt,'YXZ')
   waves.rotation.y=yaw*.18+.025*Math.sin(t*2)
 }
}

// Open cardigan with a longer hem at the front and rolled waterfall lapels.
function outfit(chest){
 const b=new Sculpt(28)
 b.skin([[-.099,.246,.16],[.086,.266,.177],[.24,.224,.153],[.363,.21,.154],
 [.493,.245,.193],[.597,.278,.196],[.69,.282,.161],[.761,.172,.123]],cream,30)
 b.skin([[.728,.114,.096],[.904,.098,.092]],skin)
 b.skin([[.704,.149,.145],[.75,.121,.128],[.769,.102,.101]],cream)
 for(const s of [-1,1]){
   const rows=[[-.236,.343,.25,.58],[-.207,.345,.25,.56],[-.082,.34,.231,.52],
    [.109,.313,.214,.49],[.286,.271,.18,.55],[.486,.289,.217,.6],
    [.61,.317,.201,.56],[.697,.316,.165,.53],[.756,.228,.129,.65],[.774,.14,.114,1]]
   const rim=[]
   rows.forEach(([y,w,d,open],j)=>{
     for(let k=0;k<=20;k++){
       const a=mix(open,Math.PI,k/20),i=b.v.length/3,ripple=Math.cos(a*8)*.013
       const x=s*Math.sin(a)*(w+ripple),z=Math.cos(a)*(d+ripple)
       const height=y-.128*(1-ease(-.24,.26,y))*Math.exp(-((a-.95)**2)/.182)
       b.v.push(x,height,z)
       const color=new T.Color(k===0||!j?edge:knit).multiplyScalar(.94+.06*Math.cos(a*8))
       b.c.push(color.r,color.g,color.b)
       if(k&&j)b.i.push(i-22,i-21,i,i-22,i,i-1)
       if(!k)rim.push([x,height,z])
     }
   })
   b.stroke(rim,.012,edge)
   b.stroke([[.113*s,.763,.08],[.139*s,.624,.186],[.135*s,.452,.207],[.169*s,.25,.166],[.23*s,.147,.125]],.032,0xe2ccb6)
 }
 b.attach(chest)
}

function legs(hips,s){
 const leg=new Sculpt().skin([[-.566,.092,.094],[-.515,.11,.111],[-.397,.117,.122],
  [-.233,.136,.142],[-.103,.141,.154],[.031,.129,.136],[.084,.069,.084]],denim,20).attach(hips,s*.135,0,0)
 const shin=new Sculpt()
 shin.skin([[-.49,.081,.084],[-.21,.098,.105],[-.11,.108,.112],[-.036,.108,.119],
  [.012,.106,.108],[.061,.067,.075],[.078,.01,.015]],denim,18)
 shin.skin([[-.51,.091,.096],[-.429,.092,.102],[-.406,.106,.107],[-.382,.094,.104],
  [-.335,.108,.117],[-.291,.103,.111],[-.173,.121,.127],[-.136,.13,.128],
  [-.115,.127,.13],[-.112,.109,.113]],(u,v,j)=>j===7?0x874c2d:boot,20)
 shin.stroke([[s*.097,-.366,-.045],[s*.096,-.391,.052],[s*.063,-.408,.08]],.016,espresso)
 shin.bead(.103*s,-.391,.036,.009,.024,.028,0xe9b958)
 const calf=shin.attach(leg,0,-.52,0)
 const shoe=new Sculpt().skin([[-.119,.103,.198,.069],[-.091,.109,.214,.076],
  [-.079,.106,.21,.076],[-.039,.101,.202,.069],[.002,.096,.128,.02],
  [.047,.094,.097],[.094,.091,.095]],(u,v,j)=>j<2?espresso:boot,22).attach(calf,0,-.52,0)
 return (step,fold)=>{
   const swing=step*s*.43,lift=Math.max(0,step*s)*.33
   leg.rotation.x=-swing-lift+(s<0?-1.54:.07)*fold
   calf.rotation.x=2*lift+(s>0?1.69:1.51)*fold
   shoe.rotation.x=-leg.rotation.x-calf.rotation.x+(s>0?2.17*fold:0)
 }
}

const downAxis=vec(0,-1,0)
function arm(root,s){
 const sleeve=new Sculpt()
 sleeve.skin([[-.461,.047,.051],[-.426,.079,.08],[-.382,.083,.086],[-.207,.097,.101],
  [-.049,.104,.112],[.016,.1,.107],[.072,.07,.081],[.097,.012,.018]],knit,18)
 const upper=sleeve.attach(root)
 const forearm=new Sculpt()
 forearm.skin([[-.398,.062,.068],[-.367,.067,.072],[-.357,.073,.074],[-.331,.069,.072],
  [-.219,.077,.083],[-.108,.088,.087],[-.036,.08,.086],[.011,.081,.081],
  [.058,.052,.062],[.071,.01,.01]],(u,v,j)=>j<=1?cream:knit,18)
 const fore=forearm.attach(root)
 const fingers=new Sculpt()
 fingers.bead(0,-.037,0,.055,.091,.035,skin)
 for(let k=0;k<4;k++){
   const x=(k-1.5)*.027,r=.17-.015*Math.abs(k-1)
   fingers.stroke([[x,-.076,0],[x*1.19,-.122,.003],[x*1.28,-r,.016]],.013,skin,8)
   fingers.bead(x*1.28,-r,.016,.013,.014,.013,skin)
 }
 fingers.stroke([[-s*.038,-.02,.004],[-s*.067,-.053,.016],[-s*.079,-.087,.034]],.019,skin)
 const palm=fingers.attach(root)
 return (shoulder,wrist,pole,angle,twist)=>{
   // Intersect the two arm lengths in the plane selected by the elbow pole.
   const axis=wrist.clone().sub(shoulder)
   const len=clamp(axis.length(),.04,.812)
   axis.normalize()
   const along=(len*len+.42**2-.395**2)/(2*len)
   pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,.42**2-along**2)))
   upper.position.copy(shoulder)
   fore.position.copy(elbow)
   palm.position.copy(shoulder).addScaledVector(axis,len)
   upper.quaternion.setFromUnitVectors(downAxis,elbow.clone().sub(shoulder).normalize())
   fore.quaternion.setFromUnitVectors(downAxis,palm.position.clone().sub(elbow).normalize())
   palm.rotation.set(angle,0,twist)
 }
}

export function welcome(scene){
 const root=joint(scene),hips=joint(root),chest=joint(hips)
 root.name='friend'
 const stance=[-1,1].map(s=>legs(hips,s)),arms=[-1,1].map(s=>arm(root,s))
 const look=portrait(chest)
 outfit(chest)
 const shade=shadow(1.17,.94,.57)
 shade.position.y=.006;root.add(shade)
 let noticed,fold=0,interest=0
 root.act=(t,travel,pet,dt,id,q,settled,reduce)=>{
   if(!root.visible){noticed=undefined;fold=interest=0;return}
   const walking=travel!=null,meeting=id==='basket'
   const local=vec(pet.x,pet.y,pet.z).sub(root.position).applyAxisAngle(vec(0,1,0),-root.rotation.y)
   const range=Math.hypot(local.x,local.z),near=!walking&&!id&&range<4.6
   if(near&&noticed===undefined)noticed=t
   if(!near&&(id||range>5.15))noticed=undefined
   const since=id==='wave'?q-2.34:t-(noticed??t)
   const wave=(near||id==='wave')?bump(since,.08,.54,1.46,1.98):0
   const k=dt>0?1-Math.exp(-dt*5):1
   interest=mix(interest,near?1:0,k)
   const reach=near?1-ease(1.28,2.25,range):0
   fold=mix(fold,reach*ease(.65,1.65,since),k)
   const kneel=meeting?1:id?0:Math.max(settled,fold)
   const hug=meeting?bump(q,.83,1.97,3.36,4.46):0
   const bend=meeting?bump(q,.08,.83,4.46,4.94)*(1-hug):0
   const joy=Math.max(interest,wave,hug,id ? .71 : 0)
   const step=walking?Math.sin(travel*Math.PI/.72):0
   hips.position.set(0,1.16-.52*kneel-.064*Math.abs(step),0)
   chest.rotation.x=.017*Math.sin(2.5*t)+.145*interest+.154*kneel+.52*bend-.066*hug
   stance.forEach(fn=>fn(step,kneel))
   const tilt=reduce?0:.074*joy*Math.sin(t*2.7)
   look(t,joy,meeting?.23+.24*bend-.15*hug:.051+.37*interest+.18*kneel,
    meeting?-.21+.61*hug:interest*clamp(Math.atan2(local.x,local.z),-.64,.64),tilt+.18*hug)
   for(let j=0;j<2;j++){
     const s=j?1:-1,waveHand=j?wave:0
     const shoulder=vec(s*.293,.65,0).applyEuler(chest.rotation).add(hips.position)
     const wrist=vec(.399*s,hips.position.y-.131,.081+.256*step*s)
     let angle=-.16,twist=.08*s
     const pole=vec(s*.47,-1,-.42)
     if(meeting){
       const hold=vec(j?.298:.011,j?1.106:1.267,j?.586:.371)
       const collect=vec(j?-.077:-.306,j?.744:.718,.998)
       wrist.lerp(collect,bend).lerp(hold,hug)
       pole.x=s*.86;angle=-1.79*(bend+hug);twist=-s*.67*hug
     }else if(kneel){
       const hand=j?vec(.115,.674,.489):vec(-.23,.479,.706)
       if(!j&&!settled){
         hand.x=clamp(local.x,-.46,.21)
         hand.y=clamp(local.y+.09,.385,1.029)
         hand.z=clamp(local.z-.075,.34,.84)
         hand.y+=.032*Math.sin(t*6)
       }
       wrist.lerp(hand,kneel);angle-=kneel*(j?.56:1.49)
     }
     if(waveHand){
       wrist.lerp(vec(.543+.079*Math.sin(11*since),2.034,.352),waveHand)
       pole.set(1,-.7,0)
       angle=mix(angle,-Math.PI,waveHand)
       twist+=waveHand*.43*Math.sin(11*since)
     }
     arms[j](shoulder,wrist,pole,angle,twist)
   }
 }
 return root
}
