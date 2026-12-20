// Three littermates. Each has a round skull, short muzzle, loose folded ears,
// a deep belly, little hocks and broad soft paws. No adult mesh or scale animation.
import * as T from './vendor/three.module.min.js'
import {joint,Sculpt,details} from './sculpt.js'
import {shadow} from './pets.js'
import {ease,clamp,bump} from './roster.js'

const cream=0xfff4de,ink=0x25171a
const coats=[
 // back, mask, ears, eyebrows, chin
 [0xe5a05e,0xe4a061,0xb86c39,0xeeb478,0xd89252],
 [0xd68a46,0xd99253,0xa55c30,0xe6a866,0xc47c43],
 [0xf1b778,0xefb47a,0xc47c45,0xf7ca96,0xe09e61]
]
// Tapered sides and a plaited lip surround a flat, padded surface for the pups.
export function cradle(b){
 b.pole(0x96603a,0,.17,0,1.23,.29)
 for(let k=0;k<7;k++){
   const radius=1.027+.021*k
   b.shape('ring',k%2?0xb07440:0xc48c50,0,.044+.053*k,0,radius*2.15,1.06+.059*k,1.01,Math.PI/2)
 }
 for(let k=0;k<56;k++){
   const a=k*Math.PI/28,x=Math.cos(a),z=Math.sin(a)
   b.bar(k%2?0xd49b62:0xbd8147,[1.016*x,.056,.491*z],[1.147*x,.361,.64*z],.038)
   b.orb(k%2?0xb97c42:0xe2ad6c,1.145*x,.368,.643*z,.146,.102,.085,0,-a+Math.PI/2,.29)
 }
 b.orb(0xbf5f59,0,.327,0,2.251,.169,1.27)
 b.orb(0xffdfb0,0,.397,0,2.15,.123,1.18)
 for(let k=0;k<38;k++){
   const a=k*Math.PI/19
   b.orb(k%2?0xffddac:0xbd6761,1.045*Math.cos(a),.405,.556*Math.sin(a),.205,.128,.161,0,-a+Math.PI/2)
 }
}
function puppyModel(root,i,sleeping=false){
 const [coat,mask,ear,brow,chin]=coats[i]
 // Build the shoulder, waist and rounded haunch as one continuous coat.
 const trunk=joint(root,0,.464,0)
 const torso=new Sculpt(100+i)
 torso.skin([[-.449,.008,.018,.017],[-.426,.095,.108,.029],[-.385,.147,.151,.036],
   [-.325,.166,.165,.042],[-.246,.173,.162,.039],[-.16,.164,.151,.034],[-.076,.173,.165,.016],
   [.007,.182,.185,.003],[.09,.19,.201,.005],[.169,.19,.216,.017],[.23,.174,.205,.024],
   [.294,.15,.167,.04],[.334,.108,.135,.047],[.352,.033,.071,.07],[.355,.002,.002,.078]],
   (u,v,j)=>j>=11&&v<.55&&Math.abs(u)<.63||v<-.88&&j>=8?cream:v<-.66?chin:coat,44,.016,'z')
 if(!sleeping)torso.skin([[-.131,.084,.08,.201],[-.052,.149,.134,.21],[.033,.17,.158,.196],
   [.101,.166,.162,.191],[.164,.151,.151,.202],[.211,.138,.143,.227],[.265,.126,.138,.255],[.307,.09,.093,.269]],
   (u,v,j)=>v>.79&&Math.abs(u)<[.52,.56,.63,.48,.39,.33,.27,.21][j]?cream:coat,40,.016).attach(trunk)
 // Downward sweep, thick at the root and tapered to a fine tip.
 const tail=joint(trunk,0,.099,-.36)
 new Sculpt().skin([[0,.06,.061],[.066,.054,.053,.006],[.139,.045,.044,.019],
   [.207,.036,.035,.034],[.286,.029,.028,.042],[.359,.021,.02,.041],
   [.415,.013,.012,.027],[.447,.002,.002,.011]],coat,20,.014).attach(tail)

 const head=joint(trunk,0,.294,.285)
 const face=new Sculpt(900+i)
 face.skin([[-.142,.043,.071,.042],[-.126,.101,.113,.034],[-.096,.139,.142,.021],
   [-.055,.159,.161,.012],[-.013,.171,.169,.007],[.024,.175,.164,.001],
   [.056,.174,.166,-.003],[.098,.168,.163,-.012],[.131,.155,.145,-.018],
   [.158,.136,.123,-.017],[.184,.101,.096,-.019],[.2,.062,.064,-.018],
   [.207,.023,.031,-.018],[.209,.001,.001,-.018]],
   (u,v,j)=>j<2?chin:v>.91&&j>5&&Math.abs(u)<.13?brow:mask,56,.013)
 // Nose bridge and broad, softly squared muzzle.
 face.skin([[.095,.108,.103,-.036],[.133,.119,.094,-.042],[.16,.113,.087,-.047],
  [.186,.102,.078,-.053],[.215,.089,.069,-.063],[.244,.074,.059,-.065],
  [.269,.061,.047,-.067],[.281,.028,.022,-.067]],(u,v)=>v<-.76?chin:mask,36,.01,'z')
 const ears=[],lids=joint(head,0,.038,.142)
 const eyes=new Sculpt()
 for(const sign of [-1,1]){
   const ex=.084*sign
   face.bead(.048*sign,-.093,.217,.069,.06,.062,chin,26)
   face.stroke([[0,-.117,.276],[.035*sign,-.137,.266],[.072*sign,-.14,.247],[.098*sign,-.121,.23]],.0037,ink)
   for(const [x,y,z] of [[.056,-.086,.279],[.075,-.092,.274],[.087,-.081,.267],[.068,-.105,.275],[.091,-.104,.263]])
     face.bead(x*sign,y,z,.0026,.0027,.002,0x704426,8)
   // Dark lid rim, shaded amber iris, pupil and two reflected highlights.
   eyes.bead(ex,0,-.004,.04,.037,.026,0x47281c,26)
   eyes.bead(ex,-.001,.002,.035,.033,.024,0x201714,28)
   eyes.bead(ex,-.003,.008,.029,.029,.021,0x794324,26)
   eyes.bead(ex,-.002,.012,.023,.025,.019,0x211710,24)
   eyes.bead(ex,.003,.018,.018,.02,.015,0x100f10,24)
   eyes.bead(ex-.009,.012,.032,.0068,.0057,.0025,0xfffcf3,16)
   eyes.bead(ex+.009,.006,.032,.0025,.0025,.002,0xb3ccd0,10)
   face.stroke([[.047*sign,.042,.164],[.06*sign,.062,.164],[.086*sign,.073,.155],[.112*sign,.065,.136],[.13*sign,.044,.112]],.012,mask,12)
   // A high folded attachment fans out, then narrows into a hanging rounded tip.
   const hinge=joint(head,sign*.106,.133,.011)
   const flap=new Sculpt(300+i)
   flap.skin([[-.269,.004,.009,.062,.06*sign],[-.262,.012,.039,.056,.067*sign],
    [-.24,.017,.066,.045,.077*sign],[-.201,.021,.091,.027,.089*sign],
    [-.158,.025,.105,.012,.101*sign],[-.11,.029,.113,.005,.112*sign],
    [-.071,.033,.112,.001,.107*sign],[-.035,.037,.104,.003,.089*sign],
    [.004,.042,.089,.002,.058*sign],[.024,.036,.071,.004,.031*sign],
    [.032,.017,.042,.011,.014*sign],[.029,.002,.004,.019,0]],
    (u,v,j)=>u*sign<-.5&&j<8?ear:v>.8?brow:coat,36,.012)
   flap.stroke([[.014*sign,.016,.065],[.047*sign,.002,.089],[.075*sign,-.042,.108],
     [.09*sign,-.114,.117],[.078*sign,-.19,.121],[.066*sign,-.24,.107]],.006,mask,10)
   flap.attach(hinge)
   ears.push(hinge)
 }
 eyes.attach(lids)
 let closed
 if(sleeping){
   const lid=new Sculpt()
   for(const s of [-1,1])lid.stroke([[s*.047,.036,.167],[s*.076,.024,.165],[s*.102,.027,.149],[s*.124,.042,.125]],.0048,ink)
   closed=lid.attach(head)
 }
 face.bead(0,-.133,.185,.082,.036,.071,cream,22)
 face.skin([[-.084,.012,.011,.276],[-.076,.031,.018,.279],[-.055,.051,.026,.278],
    [-.039,.055,.029,.276],[-.024,.052,.027,.274],[-.015,.035,.019,.275],
    [-.012,.012,.013,.275]],(u,v,j)=>j>3?0x4d4138:0x302925,32)
 for(const sign of [-1,1]){
   face.bead(.03*sign,-.051,.3,.012,.009,.005,0x100d0c,16)
   face.stroke([[.018*sign,-.049,.302],[.029*sign,-.04,.303],[.041*sign,-.045,.297]],.002,0x60524a)
 }
 face.stroke([[0,-.069,.293],[0,-.094,.279],[0,-.12,.275]],.003,0x3f271c)
 if(i===2){
   face.bead(0,-.141,.24,.05,.025,.022,ink)
   face.bead(0,-.159,.26,.035,.027,.018,0xe69591)
 }
 face.attach(head)
 const legs=[]
 for(const sign of [-1,1])for(const fore of [true,false]){
   const foot=joint(root,sign*.119,0,fore?.181:-.25)
   const b=new Sculpt(700+i)
   const front=[[.031,.048,.051,.026],[.072,.057,.064,.01],[.105,.055,.057,.001],
    [.148,.05,.053,-.003],[.204,.05,.057,-.007],[.26,.054,.061,-.012],[.315,.063,.073,-.018],
    [.376,.072,.083,-.012],[.44,.078,.091,.002],[.515,.065,.079,.009],[.552,.023,.036,.002]]
   const back=[[.035,.046,.05,.019],[.078,.052,.058,-.003],[.123,.046,.051,-.025],
    [.17,.043,.048,-.042],[.209,.048,.057,-.049],[.249,.05,.065,-.02],[.282,.061,.085,.015],
    [.328,.07,.103,.036],[.397,.079,.121,.032],[.459,.081,.121,.004],[.52,.07,.106,-.009],[.569,.028,.052,-.012]]
   // The sleeping paws lie flat. Bend the wrist back to the shoulder
   // above the toes, leaving the pads on the cushion.
   const tucked=[[.029,.046,.048,.02],[.068,.058,.059,0],[.094,.061,.069,-.061],
    [.107,.069,.077,-.135],[.135,.071,.088,-.214],[.208,.078,.087,-.266],
    [.265,.064,.066,-.298],[.287,.01,.01,-.301]]
   b.skin(sleeping?tucked:fore?front:back,(u,v,j)=>j<2||j===2&&v>.55&&fore?cream:coat,28,.013)
   b.bead(0,.05,.043,.071,.047,.083,cream,22)
   b.bead(0,.013,.033,.045,.013,.038,0x865642,16)
   for(const toe of [-1.5,-.5,.5,1.5]){
     const z=.106-.012*Math.abs(toe),x=.034*toe
     b.bead(x,.037,z,.021,.033,.043,cream,16)
     b.bead(x,.013,z,.015,.009,.021,0x96664f,12)
     b.bead(x,.024,z+.042,.006,.009,.012,0xba9274,10)
   }
   b.attach(foot)
   legs.push({foot,fore,sign})
 }
 // Keep individual flyaway hairs subtle against a dark doorway.
 let fuzz
 root.traverse(part=>{
   if(part.fuzz){
     if(!fuzz){fuzz=part.fuzz.material.clone();fuzz.opacity=.16}
     part.fuzz.material=fuzz
   }
 })
 const pool=shadow(.89,1.27,.78)
 pool.position.set(0,.006,.032);root.add(pool)
 if(sleeping){
   pool.visible=false
   const neck=new Sculpt()
   neck.skin([[-.172,.068,.086,.207],[-.09,.134,.146,.194],[.007,.149,.147,.196],
     [.106,.147,.137,.191],[.15,.118,.115,.198],[.177,.013,.026,.202]],coat,26,.01)
   neck.attach(trunk)
   for(const {foot,fore,sign} of legs){
     foot.position.set(sign*(fore?.124:.09),.003,fore?.462+sign*.021:-.061)
   }
   tail.rotation.set(-1.94,.85,0)
   tail.scale.setScalar(.53)
   return (t,awake,low)=>{
     const breath=Math.sin(t*2.26)
     trunk.position.y=.208+.009*breath+.041*awake
     head.position.set(.013,.042+.108*awake,.288)
     head.rotation.set(.168-.32*awake,-.42+.131*awake,.143-.12*awake)
     ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*(.13+.19*awake))
     lids.visible=awake>.5
     lids.scale.y=ease(.47,.91,awake)*.69
     closed.visible=awake<.51
     details(root,!low)
   }
 }
 return (t,stride,moving,settle,low,held=0)=>{
   const phase=(stride/.42+i*.29)*Math.PI*2
   const breath=Math.sin(t*3.26+i),sniff=Math.cos(t*2.91+i*1.92)
   const wiggle=Math.sin(phase)*moving
   trunk.position.y=.464+.008*breath+.024*moving*Math.sin(2*phase)-.141*settle
   trunk.position.x=wiggle*.019
   trunk.rotation.set(.072*settle,.073*wiggle,.06*wiggle)
   head.rotation.set(-.05+.083*sniff+.069*wiggle+.085*settle,
     .184*Math.sin(t*1.89+2*i),.153*Math.sin(t*1.44+2.8*i)-.09*wiggle)
   head.position.y=.294+.015*sniff-.069*settle
   tail.rotation.set(-2.47+.59*settle-.12*breath,0,.622*Math.sin(t*10+i)*(.93-.71*settle))
   lids.scale.y=1-.96*Math.pow(Math.max(0,Math.cos(t*1.81+2*i)),127)
   ears.forEach((ear,n)=>{
     ear.rotation.z=(n?1:-1)*(-.079+.058*sniff+.177*moving*Math.sin(2*phase-.68))
     ear.rotation.x=.083*Math.sin(t*3+i)+.15*wiggle
   })
   for(const {foot,fore,sign} of legs){
     const step=phase+(sign===1?Math.PI:0)+(fore?0:Math.PI)
     const lift=Math.max(0,Math.sin(step))*moving
     foot.position.y=.054*lift
     foot.position.z=(fore?.181:-.25)-.084*moving*Math.cos(step)+(fore?.123:-.067)*settle
     foot.rotation.x=.219*moving*Math.cos(step)+(fore?-.59:.336)*settle
   }
   pool.visible=held<.07
   head.rotation.x-=held*.23
   head.rotation.y+=held*.19
   for(const {foot,fore} of legs)foot.rotation.x+=held*(fore?-.81:.55)
   details(root,!low)
 }
}
export function puppy(parent,i){
 const root=joint(parent)
 root.name='Puppy '+(i+1)
 const size=[.53,.48,.514][i]
 root.scale.setScalar(size)
 let pose
 return (t,id,q,basket,visible,low)=>{
   // Start just inside the kennel. Stagger first steps and let each pup settle separately.
   const start=1.13+i*.454,u=id==='trust'?clamp((q-start)/1.59):1
   root.visible=visible&&u>0
   if(!root.visible)return
   pose??=puppyModel(root,i)
   const walk=ease(0,1,u),travel=1.25*walk
   const settle=basket?(id==='basket'?ease(.58+i*.621,2.03+i*.621,q):1):0
   const facing=[.26,.031,-.216][i]
   root.position.set((basket?20.92:20.69)+(i-1)*(basket?.416:.493),basket?.477:.029,
     basket?7.79+(i===1?.076:0):6.76+travel+(i===1?.067:0))
   const held=i===2&&id==='basket'?bump(q,.83,1.97,3.36,4.46):0
   root.position.x+=.465*held
   root.position.y+=.661*held
   root.position.z+=.694*held
   root.rotation.set(-.647*held,facing*walk+1.726*held,0,'YXZ')
   pose(t,travel/size,Math.min(1,6*u*(1-u)),settle*(1-held),low,held)
 }
}

// Otis uses the golden dog's full rig in a prone pose on the porch.
export function porchDog(parent){
 const bed=joint(parent)
 bed.name='Otis'
 const cushion=new Sculpt()
 cushion.skin([[-.063,.717,.408],[-.031,.786,.437],[.057,.78,.456],
  [.092,.724,.431],[.112,.67,.391],[.122,.015,.012]],
  (u,v,j)=>j===3?0xe6a15c:j>3?0xba603c:0x973e29,44).attach(bed)
 const dog=joint(bed,0,.122,0)
 dog.rotation.y=1.173
 dog.scale.setScalar(1.035)
 const pose=puppyModel(dog,0,true)
 const quilt=new Sculpt()
 const n=30
 for(let j=0;j<=32;j++){
   const u=j/32,z=-.553+.739*u
   const fold=.015*Math.sin(u*26)+.022*Math.cos(u*9)
   for(let i=0;i<=n;i++){
     const a=(i/n-.5)*Math.PI,k=quilt.v.length/3
     const high=(.448+fold-.068*ease(.81,1,u))*(.34+.66*ease(0,.26,u))
     quilt.v.push((.294+.44*fold)*Math.sin(a),.013+high*Math.cos(a),
       z+.034*Math.sin(a*3.2)-.043*Math.abs(Math.sin(a)))
     const tint=j===30||j===31?0xffbf47:j%6<2?0x4faaa4:0x26787d
     const c=new T.Color(tint)
     quilt.c.push(c.r,c.g,c.b)
     if(j&&i)quilt.i.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
   }
 }
 const cover=quilt.attach(dog)
 return (x,z,t,awake=0,low=false)=>{
   bed.position.set(x,.184,z)
   cover.scale.y=1+.019*Math.sin(t*2.26)+.084*awake
   pose(t,awake,low)
 }
}
