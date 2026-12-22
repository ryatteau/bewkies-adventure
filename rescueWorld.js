import {clump} from './wildflowers.js'
import {huntDisplay} from './pip.js'
import * as T from './vendor/three.module.min.js'
import {forest} from './forest.js'
import {Batch,shade} from './scenery.js'
import {byId,finds} from './rescueTrail.js'
import {ease,mix,clamp} from './roster.js'
import {sequence} from './rescueCinema.js'

const pi=Math.PI,{sin,cos}=Math
const oak=0x74422e,bark=0x522f27,maple=0xd48a45,cream=0xffedc0,gold=0xffb31e,
 red=0xdc282c,blue=0x299ede,teal=0x167475,green=0x65983a,ink=0x283441,pink=0xff969a
const ring=(b,c,x,y,z,w,d=w)=>b.shape('ring',c,x,y,z,w,d,w,pi/2)
function print(b,x,z,n=4,c=bark,y=.024){
 b.orb(c,x,y,z,.245,.015,.19)
 for(let i=0;i<n;i++){
   const a=(i-(n-1)/2)*.59
   b.orb(c,x+.165*sin(a),y,z+.178*cos(a),.077,.018,.1,0,a)
 }
}
function bunny(b,x=0,y=0,z=0){
 b.orb(blue,x,y+.125,z,.22,.25,.19)
 b.orb(cream,x,y+.12,z-.077,.148,.154,.051)
 b.orb(blue,x,y+.282,z,.273,.217,.221)
 for(const s of [-1,1]){
   b.orb(blue,x+.077*s,y+.431,z,.078,.216,.081,0,0,-s*.21)
   b.orb(pink,x+.077*s,y+.434,z-.033,.049,.146,.022,0,0,-s*.21)
   b.orb(ink,x+.059*s,y+.296,z-.099,.031)
   b.orb(blue,x+.091*s,y+.044,z-.062,.108,.084,.128)
   b.orb(blue,x+.109*s,y+.153,z-.037,.071,.151,.085,0,0,.44*s)
 }
 b.orb(cream,x+.094,y+.099,z+.096,.125)
 for(let j=0;j<3;j++)b.box(cream,x-.084+.014*j,y+.46-.017*j,z-.04,.038,.008,.012,0,0,-.55)
 b.orb(cream,x,y+.246,z-.104,.11,.08,.054)
 b.orb(pink,x,y+.264,z-.133,.04,.029,.016)
}
function collectible(b,id,x=0,y=0,z=0){
 if(id==='bunny')bunny(b,x,y,z)
 if(id==='ball'){
   b.orb(red,x,y+.163,z,.331)
   for(const a of [-1,1])ring(b,cream,x,y+.163+.072*a,z,.311)
 }
 if(id==='pine'){
   for(let j=0;j<6;j++)for(let i=0;i<7;i++){
     const a=i*.898+j*.48,r=.124-.005*(j-2)**2
     b.shape('leaf',j%2?oak:maple,x+r*sin(a),y+.067+j*.067,z+r*cos(a),.121,.161,.094,.51,a)
   }
 }
 if(id==='mushroom'){
   b.pole(cream,x,y+.167,z,.189,.334)
   b.orb(red,x,y+.341,z,.522,.293,.522)
   for(let i=0;i<6;i++)b.orb(cream,x+.17*sin(i*pi/3),y+.444,z+.17*cos(i*pi/3),.077,.062,.078)
   b.orb(cream,x,y+.48,z,.092,.044,.092)
 }
 if(id==='feather'){
   for(let i=0;i<9;i++)for(const s of [-1,1])b.orb(i%3?blue:ink,x+s*.051,y+.159+.056*i,z,.089,.179,.048,0,0,-s*.67)
   b.pole(cream,x,y+.311,z,.021,.62)
 }
}
function wild(b,x,z,h,flowers=false,base=0){
 if(flowers)return clump(b,x,base,z,h,flowers==='clue')
 for(let i=0;i<14;i++){
   const a=i*2.4,l=h*(.74+.24*sin(i*14))
   b.shape('leaf',i%2?0x467839:green,x+l*.37*sin(a),l*.36+base,z+l*.37*cos(a),.107,l*1.15,.047,.81,a)
 }
}
function campingPack(b){
 const trim=0x163c40,canvas=0x218581,leather=0x944427,webbing=0xd8934c,brass=0xf6bf63
 // Rounded, stuffed canvas panels. Bake them into the same mesh as the hardware.
 function pad(color,x,y,z,w,h,d,power=.5){
   const geo=new T.SphereGeometry(1,24,16),v=geo.attributes.position
   const curve=a=>Math.sign(a)*Math.pow(Math.abs(a),power)
   for(let i=0;i<v.count;i++)v.setXYZ(i,w*.5*curve(v.getX(i)),h*.5*curve(v.getY(i)),d*.5*curve(v.getZ(i)))
   geo.computeVertexNormals()
   const base=b.v.length/3,c=new T.Color(color)
   for(let i=0;i<v.count;i++){
     b.v.push(x+v.getX(i),y+v.getY(i),z+v.getZ(i))
     b.c.push(c.r,c.g,c.b)
   }
   b.n.push(...geo.attributes.normal.array)
   for(const i of geo.index.array)b.i.push(base+i)
   geo.dispose()
 }
 function seam(color,width,points){
   for(let i=1;i<points.length;i++)b.bar(color,points[i-1],points[i],width)
 }
 function zipper(points){
   const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const teeth=path.getSpacedPoints(Math.ceil(path.getLength()/.018))
   seam(trim,.029,teeth.map(p=>p.toArray()))
   for(const p of teeth)b.orb(brass,p.x,p.y,p.z-.01,.012,.017,.012)
 }
 pad(teal,0,.385,0,.59,.75,.4)
 pad(trim,0,.099,0,.59,.19,.401)
 pad(canvas,0,.644,-.014,.58,.255,.413)
 zipper([[-.267,.47,-.144],[-.235,.561,-.191],[0,.568,-.224],[.235,.561,-.191],[.267,.47,-.144]])
 b.box(brass,.076,.53,-.237,.03,.081,.017,0,0,.21)
 // Top grab loop and bedroll with two cinch belts.
 seam(trim,.037,[[-.103,.71,.118],[-.084,.836,.134],[-.057,.864,.134],[.057,.864,.134],[.084,.836,.134],[.103,.71,.118]])
 const roll=(c,x,w,d)=>b.shape('rod',c,x,.842,-.048,d,w,d,0,0,pi/2)
 roll(0xe9af4e,0,.714,.209)
 for(const s of [-1,1]){
   const x=s*.16
   roll(leather,x,.061,.219)
   roll(webbing,x,.039,.222)
   const spiral=[]
   for(let i=0;i<=52;i++){
     const a=i*.3,r=.103-i*.00175
     spiral.push([s*.358,.842+r*sin(a),-.048+r*cos(a)])
   }
   seam(0xad632d,.009,spiral)
   // Shoulder harness curves away from the back, then returns at the hip.
   const strap=[[x,.68,.122],[x,.659,.25],[x*1.08,.57,.325],[x*1.16,.425,.355],[x*1.23,.265,.319],[x*1.38,.119,.131]]
   for(let j=1;j<strap.length;j++){
     const [a,y,z]=strap[j-1],[u,v,w]=strap[j]
     const angle=Math.atan2(w-z,v-y)
     b.box(trim,(a+u)/2,(y+v)/2,(z+w)/2,.093,Math.hypot(w-z,v-y)+.016,.041,angle)
     b.bar(webbing,[a,y,z+.021],[u,v,w+.021],.026)
   }
   pad(canvas,s*.298,.219,0,.163,.303,.275)
   pad(trim,s*.299,.351,0,.17,.048,.283)
   b.box(webbing,x,.655,-.212,.057,.223,.025)
   b.box(ink,x,.626,-.235,.081,.069,.025)
   b.box(brass,x,.626,-.251,.055,.022,.012)
 }
 b.pole(0xb5c9b6,.313,.439,0,.119,.196)
 b.pole(trim,.313,.551,0,.103,.047)
 // Bellows pocket and blue woven clue, hung from a brass zipper slider.
 pad(leather,0,.272,-.212,.492,.391,.21)
 pad(0xe37632,0,.281,-.224,.476,.357,.209)
 zipper([[-.212,.234,-.297],[-.186,.354,-.307],[-.116,.39,-.317],[0,.397,-.32],[.116,.39,-.317],[.186,.354,-.307],[.212,.234,-.297]])
 b.box(brass,0,.39,-.346,.057,.052,.035)
 b.shape('ring',brass,0,.356,-.367,.074,.074,.074)
 b.box(0x0646ab,.018,.243,-.379,.107,.224,.021,.14,0,.16)
 b.box(0x118aff,.018,.244,-.39,.092,.219,.016,.14,0,.16)
 for(const y of [.163,.18])b.box(0x9beaff,.029,y,-.413,.081,.006,.006,.14,0,.16)
}

function trail(b){
 for(let i=0;i<5;i++)print(b,-1.38-i*.426+i%2*.228,6.48+i*.43)
 for(let i=0;i<3;i++){
   b.bar(bark,[-1.44,.02,7.73],[-1.44+(i-1)*.11,.02,7.94],.032)
   b.orb(bark,-2.77,.019,6.48+i*.181,.204,.021,i===1?.072:.167)
 }
 wild(b,-3.8,9.55,.46,'clue')
 // A curled lock of honey-coloured fur caught on the low stems.
 for(let i=0;i<122;i++){
   const a=i*2.4,w=.052*Math.sqrt(i/122),length=.165+.055*sin(i*15)
   const tint=new T.Color([0xe38a21,0xffcd59,0xffac26,0xffdf8b][i%4])
   for(let j=0;j<=8;j++){
     const t=j/8,k=b.v.length/3
     const r=.006*(1-.96*t*t)
     const x=-3.72+w*cos(a)*(1+.58*t)+.041*sin(4*t+i*.03)
     const y=.067+length*t+w*sin(a)*.56+.03*sin(4*t)
     const z=9.4-.16*t-.082*sin(pi*t)+w*sin(a)*.55
     for(const side of [-1,1]){
       b.v.push(x+side*r*.45,y,z+side*r)
       b.n.push(.81,.54,-.226)
       const f=.61+.51*t
       b.c.push(tint.r*f,tint.g*f,tint.b*f)
     }
     if(j)b.i.push(k-2,k-1,k,k,k-1,k+1,k,k-1,k-2,k+1,k-1,k)
   }
 }
 for(const [x,z,h,w] of [[-5.65,12.43,1.6,.74],[-6,15,.63,1.1],[-6,16,1.26,1.09]]){
   b.pole(oak,x,h/2,z,w,h)
   b.pole(0xf3ba70,x,h,z,w*.84,.01)
   for(const r of [.19,.39,.61])ring(b,maple,x,h+.008,z,r*w)
   for(let i=0;i<12;i++){
     const a=pi*i/6
     b.shape('leaf',i%2?bark:oak,x+.479*w*sin(a),h*.44,z+.479*w*cos(a),.128,h*1.06,.131,.067,a)
   }
   wild(b,x-.55,z,.43)
 }
 for(let i=0;i<3;i++)b.bar(cream,[-5.49,.43+i*.123,12.05],[-5.27,.6+i*.123,12.236],.046)
}
function canopy(b){
 // A low canvas fly with a rolled roof and colour-coded zipper pulls.
 for(const s of [-1,1]){
   b.box(teal,1.14*s,.647,21,.07,1.294,.96)
   // Sewn stripes, cream edging and a ridge seam make the open fly easy to spot.
   for(let j=0;j<7;j++)b.box(j%2?0x49a390:0x328570,.58*s,1.448,20.52+j*.16,1.244,.068,.162,0,0,-.27*s)
   b.bar(cream,[0,1.61,20.425],[1.19*s,1.285,20.425],.054)
   b.bar(cream,[0,1.61,21.575],[1.19*s,1.285,21.575],.054)
   b.bar(cream,[1.143*s,1.307,20.49],[1.143*s,1.307,21.52],.044)
   b.pole(oak,1.14*s,.68,20.49,.091,1.36)
   b.orb(gold,1.14*s,1.36,20.49,.135)
 }
 for(let i=0;i<3;i++){
   const x=-1.318-i*.296
   b.bar(cream,[x,.707,20.465],[-1.14,1.21,20.465],.024)
   b.shape('ring',[red,gold,blue][i],x,.596,20.465,.265,.352,.271)
 }
}
function camp(b){
 b.orb(red,2.49,.076,23.79,.417,.175,.689)
 b.orb(red,2.705,.066,24.01,.52,.161,.267)
 for(let i=0;i<3;i++)b.orb(i===1?teal:cream,2.49,.136,23.55+i*.065,.414,.27,.092)
 b.orb(0xcce33f,1.46,.132,23.76,.268)
}
function fern(b,x,z){
 for(let i=0;i<7;i++){
   const a=i*2.4,h=.53+.26*sin(i*7),dx=sin(a),dz=cos(a)
   let prev=[x,0,z]
   for(let j=1;j<=6;j++){
     const u=j/6,r=.49*u*u,here=[x+r*dx,h*u*(1.4-.42*u),z+r*dz]
     b.bar(green,prev,here,.023)
     const width=.144*sin(u*2.7)
     for(const s of [-1,1])b.bar(j%2?0x528629:0x72a23b,here,
       [here[0]+.06*dx+s*width*dz,here[1]+.053,here[2]+.06*dz-s*width*dx],.049)
     prev=here
   }
 }
}
function hollow(b){
 // Prints lead away from the canoe.
 for(const [x,z,n] of [[4.53,38.7,4],[3.37,39.49,4],[1.2,40.6,4],[-1.91,41.97,4],[-1.48,41.97,3],[-1.05,41.97,2]]){
   b.orb(0x986443,x,.009,z,.561,.025,.714)
   print(b,x,z,n)
 }
 for(const [x,z] of [[-4.52,42.62],[-3.67,42.65],[1.81,53.67],[3.51,55.84],[5.43,56.34]])fern(b,x,z)
 // Split cedar arch. Radial beams leave the entire interior open.
 for(let i=0;i<24;i++){
   if(i>=15&&i<=21)continue // Leave the soil exposed for Chester’s paws.
   const a=i*pi/12,x=-6+.707*cos(a),y=.821+.707*sin(a)
   b.box(i%2?oak:bark,x,y,46.51,.302,.228,2.11,0,0,a)
   for(const s of [-1,1])b.box(maple,x,y,46.51+1.063*s,.266,.201,.024,0,0,a)
 }
 for(const s of [-1,1]){
   // Broken bark flares out into the soil at either side of the passage.
   b.box(bark,-6+.698*s,.213,46.51,.256,.52,2.108,0,0,s*.16)
   for(const end of [-1,1])b.box(maple,-6+.698*s,.213,46.51+end*1.063,.222,.51,.024,0,0,s*.16)
   b.orb(0x577e32,-6+.36*s,1.523,46.51,.859,.304,1.9)
   wild(b,-6+.889*s,45.74,.455,true)
   b.shape('leaf',0x786e69,-4+.3*s,.091,49.48,.68,.341,.607)
 }
 b.orb(0x588da2,-1.9,.014,51.5,1.26,.026,.84)
 b.orb(0x92c72a,-.691,.031,51.41,.887,.106,.665)
 for(let i=0;i<3;i++)b.shape('leaf',ink,.257+i*.248,.03,51.02+i*.11,.35,.23,.32)
}
function meadow(b){
 for(let i=0;i<16;i++){
   const a=i*.393
   wild(b,3.84*cos(a),64+3.27*sin(a),.38,true)
 }
}
function yard(b){
 // Cottage wall, shingle roof, flower boxes and a paw-print welcome mat.
 b.box(cream,0,1.65,-16.18,11.93,3.3,3.8)
 for(let i=0;i<18;i++)b.box(i%2?0xffdfac:0xfad594,0,.09+.183*i,-18.1,11.89,.173,.071)
 for(let i=0;i<5;i++)b.box(i%2?0x904332:0xb95436,0,3.3+i*.26,-18.47+i*.537,12.42,.186,.651,-.45)
 b.box(oak,0,3.14,-18.21,12.159,.194,.28)
 b.box(cream,0,1.28,-18.19,1.83,2.56,.162)
 b.box(teal,0,1.195,-18.31,1.55,2.39,.164)
 b.orb(gold,.572,1.07,-18.43,.151)
 b.shape('ring',maple,0,1.689,-18.424,.893,.893,.98)
 b.shape('rod',0xffc36e,0,1.689,-18.41,.82,.069,.82,pi/2)
 b.orb(red,0,.026,-20,3.06,.062,1.95)
 b.orb(cream,0,.052,-20,2.872,.023,1.756)
 b.orb(teal,0,.064,-20,2.669,.023,1.55)
 for(let i=-2;i<=2;i++)print(b,i*.418,-20.08,4,cream,.087)
 for(const s of [-1,1]){
   const x=s*3.29
   b.box(teal,x,1.85,-18.227,2.59,1.635,.17)
   for(const i of [-1,1])for(const j of [-1,1])b.box(0xffbf66,x+i*.589,1.85+j*.354,-18.325,1.12,.66,.066)
   b.box(maple,x,.932,-18.489,2.69,.362,.65)
   for(let j=-2;j<=2;j++)wild(b,x+j*.498,-18.489,.394,true,1.106)
   for(let j=-4;j<=4;j++)wild(b,s*7.98,-24+j*1.28,.587,true)
   // Wardrobe, toy chest and reading shelves, facing into the yard.
   for(const a of [-1,1]){
     if(a===-1&&s===-1)continue
     const X=s*4,Z=a===1?-20.2:-27.46,h=a===1&&s===1?.665:1.48
     b.box(teal,X,h/2,Z+.307*a,1.936,h,.085)
     for(const j of [-1,1])b.box(maple,X+.94*j,h/2,Z,.108,h,.709)
     for(const y of [.107,h])b.box(oak,X,y,Z,2.06,.123,.797)
     if(a===-1)b.box(maple,X,.741,Z,1.912,.082,.698)
   }
 }
 b.box(red,4,.371,-20.54,1.789,.449,.089)
 b.box(gold,4,.493,-20.61,.248,.25,.093)
 b.box(oak,-4,1.363,-20.2,1.844,.071,.071)
 for(let i=0;i<5;i++){
   const x=-4.673+i*.326,c=[red,cream,blue,gold,pink][i]
   b.shape('ring',gold,x,1.258,-20.204,.176,.239,.261)
   b.box(c,x,.825,-20.227,.235,.752,.32)
   b.box(cream,x,.561,-20.227,.238,.044,.323)
 }
 for(let j=0;j<2;j++)for(let i=0;i<11;i++){
   const h=.356+.149*sin(i*7+j),y=.17+j*.614,x=3.196+i*.16
   b.box([red,blue,cream,gold,teal][(i+j)%5],x,y+h/2,-27.48,.146,h,.458)
   b.box(maple,x,y+.132,-27.24,.133,.029,.038)
 }
 for(const x of [5.42,6,6.58])b.pole(0xe76f48,x,.315,-27.46,.357,.289)
 for(const x of [5.42,6,6.58])b.orb(green,x,.547,-27.46,.394,.267,.406)
}
export function world(scene){
 const landscape=forest(scene)
 const woods=new T.Group(),home=new T.Group()
 scene.add(woods,home)
 const display=huntDisplay(home)
 const light=new T.MeshBasicMaterial({vertexColors:true})
 function prop(parent,name,draw,lit=false){
   const b=new Batch()
   draw(b)
   const m=b.mesh(lit?light:undefined)
   m.name=name
   if(lit)m.castShadow=false
   parent.add(m)
   return m
 }
 const sections=[trail,camp,hollow,meadow].map(f=>prop(woods,f.name,f))
 shade(woods,-3.8,9.55,.89,.79,.48,.022)
 const pack=prop(woods,'Camping backpack',campingPack)
 pack.position.set(-4.52,0,18.4)
 const centers=[10,23,47,64]
 prop(home,'Garden cottage',yard)
 const quilt=prop(woods,'Padded camp quilt',b=>{
   for(let j=0;j<10;j++){
     const shade=[0xffde94,0xffb13f,0xdd5537,0xd9432b,0xe25d37][Math.min(j,4)]
     b.orb(shade,0,0,j*.154,1.31,1.104-.024*j,.391)
   }
 })
 const collar=prop(woods,'Lost collar',b=>{
   for(let i=0;i<4;i++)ring(b,red,0,.03+i*.026,0,.51)
   b.orb(gold,0,.061,-.264,.169,.062,.17)
   b.box(cream,-.237,.088,0,.089,.067,.089)
 })
 const fly=prop(woods,'Canvas shelter',canopy)
 const flap=prop(woods,'Canvas flap',b=>{
   for(let i=0;i<8;i++)b.box(i%2?teal:0x3db4a9,(i-3.5)*.27,-.59,0,.276,1.18,.043,0,.26)
   b.box(blue,0,-1.17,0,2.2,.059,.116)
   for(let i=-6;i<=6;i++)b.box(cream,i*.159,-1.17,-.069,.099,.018,.022)
 })
 flap.position.set(0,1.26,20.51)
 const rollUp=prop(woods,'Rolled canvas',b=>{
   b.bar(teal,[-1.09,1.23,20.47],[1.09,1.23,20.47],.154)
   for(const x of [-.77,.77])b.bar(cream,[x-.044,1.23,20.47],[x+.044,1.23,20.47],.17)
 })
 const log=prop(woods,'Fallen cedar',b=>{
   for(const s of [-1,1])b.bar(gold,[.72*s,.09,-.45],[.86*s,.21,-.395],.091)
   b.bar(oak,[-1.27,0,0],[1.27,0,0],.778)
   for(let i=0;i<12;i++){
     const a=pi*i/6
     b.box(i%2?bark:oak,0,.39*sin(a),.39*cos(a),2.47,.177,.087,-a)
   }
   for(const s of [-1,1]){
     b.bar(cream,[1.27*s,0,0],[1.288*s,0,0],.701)
     for(const w of [.273,.477])b.shape('ring',maple,1.291*s,0,0,w,w,w,0,pi/2)
   }
 })
 const plank=prop(woods,'Repair plank',b=>{
   b.box(maple,0,-.042,0,3.57,.108,.518)
   for(const j of [-1,1])for(const i of [-1,1])b.pole(ink,i*1.432,.014,j*.131,.053,.019)
 })
 prop(woods,'River bank',b=>{
   b.bar(oak,[2.29,.04,29.69],[3.09,.044,29.41],.089)
   b.shape('leaf',0x928b7b,3.74,.109,29.415,.44,.321,.518)
 })
 const toy=prop(woods,'Lost bunny',b=>bunny(b))
 const rings=prop(woods,'Whimper',b=>{
   for(let i=1;i<=3;i++)ring(b,cream,0,i*.194,0,.246*i)
 },true)
 const loot=finds.map(([id,x,z])=>{
   const m=prop(woods,id,b=>collectible(b,id))
   m.position.set(x,0,z)
   return m
 })
 const glow=prop(woods,'Fireflies',b=>{
   for(let i=0;i<42;i++){
     const u=i/42
     b.orb(0xfff367,-5.19+8.59*u+sin(i*7.85),.87+.422*sin(i*5),48.46+4.44*u+cos(i*2.41),.064)
   }
   b.orb(cream,-4,1.32,49,.18)
   for(let i=0;i<9;i++)b.orb(i%2?gold:cream,-.691+.32*sin(i*2),.21+.054*i,51.41+.21*cos(i*2),.083)
 },true)
 const gifts={}
 for(const [id,x,y,z] of [['feather',3.57,1.55,-27.36],['pine',4.33,1.55,-27.36],['mushroom',5.98,.66,-27.46],['bunny',3.51,.739,-20.19],['ball',4.48,.739,-20.19]]){
   gifts[id]=prop(home,id,b=>collectible(b,id))
   gifts[id].position.set(x,y,z)
 }
 gifts.chimes=prop(home,'Garden chimes',b=>{
   b.pole(maple,-1.59,2.82,-18.667,.613,.089)
   for(let i=0;i<6;i++){
     const x=-1.59+.237*sin(i*1.047),z=-18.667+.237*cos(i*1.047)
     b.pole(ink,x,2.658,z,.016,.302)
     b.pole(gold,x,2.351-i*.039,z,.084,.411+i*.08)
   }
 })
 gifts.lantern=prop(home,'Firefly lamp',b=>{
   b.pole(ink,-4.53,1.618,-27.46,.418,.119)
   b.pole(gold,-4.53,1.927,-27.46,.332,.526)
   b.shape('cone',teal,-4.53,2.267,-27.46,.536,.239,.536)
   b.shape('ring',gold,-4.53,2.449,-27.46,.222,.243,.202)
 })
 gifts.lantern.position.set(-1.54,-1.55,0)
 const fetchToys=['ball','bunny'].map(id=>prop(home,id,b=>collectible(b,id)))
 return (game,t,low,less,actors,mouth)=>{
   const {film,act,p,stage,base}=game
   const inside=game.home&&!film
   const [x,,z]=film?sequence(film).aim:[p.x,p.y,p.z]
   landscape.update({t,stage,low,less,home:inside,x,z})
   woods.visible=!inside
   home.visible=inside
   const u=act?.duration?clamp(act.t/act.duration):0
   if(inside){
     display(less?0:t)
     const playing=act?.id==='fetch'
     for(const [id,m] of Object.entries(gifts)){
       m.visible=(['chimes','mushroom','lantern'].includes(id)?base.placed:base.earned).includes(id)&&!(playing&&id===base.toy)
     }
     fetchToys.forEach((m,i)=>{
       m.visible=playing&&base.toy===(i?'bunny':'ball')
       if(!m.visible)return
       const scale=i?.62:.78,center=i?.19:.163
       const spin=act.phase==='chase'?Math.min(act.t/act.flight,1)*pi*(i?2:4):0
       const {x,y,z}=act.toy
       m.scale.setScalar(scale)
       m.rotation.set(spin,act.grip?p.yaw+pi:0,i?1.24*act.grip:0,'YXZ')
       m.position.set(x,y+center*scale,z)
       if(mouth)m.position.lerp(mouth,act.grip)
       m.position.sub(new T.Vector3(0,center*scale,0).applyQuaternion(m.quaternion))
     })
     return
   }
   const curl=act?.id==='nap'?actors[game.pet].curl:0
   quilt.visible=!!curl
   if(curl){
     quilt.position.set(-4.63,.114,27.78-1.19*curl)
     quilt.scale.set(1,curl*([.88,.82,.84,1.13][game.pet]+.02*sin(t*2.54)),curl)
   }
   sections.forEach((m,i)=>{m.visible=Math.abs(z-centers[i])<(low?22:33)})
   const idx=film?[0,3,7,10,16,20,24,27,32][film.id]:game.s.index
   const phase=id=>idx>byId[id]?1:act?.id===id?ease(0,1,u):0
   const drop=film?.id===0?clamp((film.t-2.22)/.416):1
   collar.visible=idx===0&&drop>0
   collar.position.set(0,.27*(1-drop),5+.21*(1-drop))
   if(!film&&idx===byId.tag&&(game.ready||act)&&actors?.[4]){
     const pup=actors[4],fit=phase('tag')
     collar.visible=fit<.94
     collar.scale.setScalar(1-.52*fit)
     collar.position.set(mix(p.x-.54,pup.x,fit),.38*fit,pup.z-.46*(1-fit))
   }else collar.scale.setScalar(1)
   pack.visible=sections[0].visible
   fly.visible=flap.visible=sections[1].visible
   flap.scale.y=1-.94*phase('zip')
   rollUp.visible=fly.visible&&phase('zip')>.92
   const roll=phase('roll')
   log.position.set(5+2.59*roll,.428,27+phase('log')+1.51*roll)
   log.rotation.x=(log.position.z-27)*2.36
   log.rotation.y=roll*.86
   const mend=phase('mend')
   const lift=phase('board')*(1-mend)
   plank.position.set(3*(1-lift-mend)+p.x*lift,.073*(1-mend)+.48*lift+.32*sin(mend*pi),
     30.09*(1-lift-mend)+(p.z+.78)*lift+32.5*mend)
   toy.visible=idx<=byId.toy||idx===byId.friend||idx===byId.offer
   if(idx<=byId.toy)toy.position.set(2.036,0,23.12)
   else toy.position.set(4.46+.28*phase('offer'),.21*sin(pi*phase('offer')),55.29+.35*phase('offer'))
   const time=less?0:t
   rings.visible=!film&&['listen','whimper','call'].includes(game.step?.id)
   if(rings.visible){
     rings.position.set(game.step.x,.37+.106*sin(time*3),game.step.z+.38)
     rings.scale.setScalar(.89+.161*cos(time*3))
   }
   glow.visible=stage>=5
   glow.position.set(.124*cos(time*2),.179*sin(time*2.3),.142*sin(time))
   loot.forEach((m,i)=>{
     m.visible=!base.earned.includes(finds[i][0])&&!film
     m.rotation.y=time*.91
     m.position.y=.096+.064*sin(time*3)
   })
 }
}
