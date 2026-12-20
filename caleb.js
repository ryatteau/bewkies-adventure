import * as T from './vendor/three.module.min.js'
import {Sculpt,joint} from './sculpt.js'
import {Batch} from './scenery.js'
import {shadow} from './pets.js'
import {bakerSpot,grillSpot} from './solids.js'
import {ease,bump} from './roster.js'

const skin=0xd68b60,hair=0x30201c,navy=0x303448,canvas=0xf2d5a4,denim=0x292d3a
const seam=0xc69d68,leather=0x8f4828,steel=0xcad4da,iron=0x222731,red=0xb63922

function portrait(root){
 const head=joint(root,0,2.19,.042),face=new Sculpt(23),eyes=new Sculpt()
 face.skin([[-.246,.069,.09,.055],[-.184,.158,.154,.031],[-.105,.19,.18,.014],
 [-.035,.206,.192,.004],[.05,.203,.194],[.137,.204,.204,-.012],
 [.202,.169,.182,-.024],[.247,.071,.093,-.025],[.255,.002,.002]],skin,32)
 // Sideburns and the chin share a curved edge below the smile.
 face.skin([[-.316,.015,.02,.108],[-.302,.092,.093,.099],[-.265,.152,.143,.074],
 [-.203,.186,.182,.045],[-.147,.199,.193,.02],[-.116,.196,.178,.015],
 [-.087,.18,.147,.024]],(u,v,j)=>j<2?hair:0x432b22,32,.014)
 face.skin([[-.082,.017,.01,.206],[-.069,.047,.035,.21],[-.047,.041,.047,.209],
 [.01,.023,.021,.19],[.052,.018,.009,.185]],skin,18)
 face.stroke([[-.073,-.133,.205],[-.045,-.151,.219],[0,-.156,.224],[.046,-.15,.219],[.073,-.133,.205]],.013,0x562c25)
 face.stroke([[-.053,-.14,.218],[0,-.147,.234],[.053,-.14,.218]],.007,0xffe6c9)
 for(const s of [-1,1]){
   face.bead(.206*s,-.026,-.009,.038,.071,.043,skin)
   face.bead(.222*s,-.023,.019,.018,.042,.023,0xb0674d)
   face.bead(.193*s,.03,.049,.023,.097,.055,hair)
   face.bead(.026*s,-.068,.237,.009,.005,.006,0x8d4836)
   face.stroke([[.033*s,.067,.192],[.074*s,.081,.188],[.116*s,.078,.165],[.148*s,.06,.134]],.015,hair)
   eyes.bead(.083*s,0,.174,.042,.026,.019,0xffedda,18)
   eyes.bead(.081*s,0,.191,.021,.022,.009,0x63331a)
   eyes.bead(.081*s,0,.198,.014,.016,.005,0x211818)
   eyes.bead(.081*s-.005,.007,.203,.005,.005,.003,0xffffff)
   eyes.stroke([[.044*s,.005,.19],[.08*s,.026,.185],[.117*s,.014,.159]],.004,hair)
   face.stroke([[.009*s,-.102,.213],[.047*s,-.106,.221],[.092*s,-.126,.196],[.124*s,-.165,.161]],.027,0x42291d,10)
   for(let i=0;i<7;i++){
     const a=.55+i*.143
     face.stroke([[s*.2*Math.sin(a),-.075-.026*Math.cos(a),.19*Math.cos(a)],
      [s*.19*Math.sin(a),-.173,.041+.18*Math.cos(a)],
      [s*.148*Math.sin(a),-.265,.071+.143*Math.cos(a)]],.014,i%2?hair:0x493026)
   }
 }
 face.bead(0,.065,-.105,.211,.211,.147,hair,24)
 face.skin([[.125,.21,.204,-.011],[.17,.226,.23,-.014],[.239,.207,.209,-.012],
 [.29,.133,.146,-.01],[.314,.008,.009]],hair,28,.008)
 for(let j=0;j<9;j++){
   const h=.115+j*.014
   face.stroke([[-.18,h+.018,.097-j*.014],[-.1,h+.026,.175-j*.011],
    [.044,h,.194-j*.007],[.144,h+.036,.133-j*.009],[.19,h+.02,.049-j*.012]],.023,j%3?hair:0x412b22,10)
 }
 face.attach(head)
 const gaze=eyes.attach(head,0,.016,0)
 return (t,attention,down)=>{
   gaze.scale.y=1-.965*bump(t%4.13,1,1.07,1.11,1.2)
   head.rotation.set(.48-.34*attention+.21*down+.04*Math.sin(2*t),
     -.21+.86*attention,.04*Math.sin(t)+.072*attention)
 }
}

// Curved cloth panels wrap the front of the shirt, leaving the back open.
function panel(art,rows,color){
 const cols=20
 for(let j=0;j<rows.length;j++){
   const [y,w,z,curve]=rows[j]
   for(let k=0;k<=cols;k++){
     const u=2*k/cols-1,i=art.v.length/3
     art.v.push(w*u,y,z-curve*u*u)
     const c=new T.Color(k===0||k===cols?seam:color)
     art.c.push(c.r,c.g,c.b)
     if(j&&k)art.i.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1)
   }
 }
}

function clothes(root){
 const art=new Sculpt()
 art.skin([[.99,.311,.21],[1.17,.337,.234],[1.38,.309,.227],[1.54,.336,.241],
 [1.73,.38,.217],[1.82,.361,.195],[1.88,.241,.16],[1.92,.137,.128]],navy,32)
 art.skin([[1.87,.13,.114],[2.13,.12,.118]],skin)
 art.skin([[1.854,.174,.164],[1.918,.151,.145]],denim)
 art.skin([[1.266,.342,.238],[1.334,.326,.24]],canvas,30)
 panel(art,[[.791,.338,.292,.094],[.805,.34,.296,.094],[1.161,.343,.282,.117],
 [1.33,.318,.267,.109],[1.461,.233,.264,.054],[1.69,.192,.242,.032],[1.72,.192,.24,.032]],canvas)
 panel(art,[[.997,.225,.307,.05],[1.018,.23,.307,.05],[1.251,.23,.293,.052]],0xe5c395)
 panel(art,[[1.475,.121,.269,.014],[1.49,.126,.269,.014],[1.638,.126,.254,.014]],0xe7c99f)
 art.stroke([[0,1,.308],[0,1.25,.295]],.004,seam)
 art.stroke([[-.079,1.254,.292],[0,1.254,.297],[.079,1.254,.292]],.019,leather)
 for(const s of [-1,1]){
   art.stroke([[s*.161,1.71,.216],[s*.184,1.858,.135],[s*.185,1.897,-.012],[s*.155,1.853,-.139]],.021,canvas)
   art.bead(.068*s,1.254,.314,.009,.009,.006,0xffc35b)
   art.bead(.16*s,1.687,.229,.012,.012,.006,leather)
   art.stroke([[0,1.304,-.231],[s*.138,1.35,-.249],[s*.163,1.284,-.243],[0,1.304,-.231],[s*.074,1.026,-.23]],.018,canvas)
   const x=.173*s
   art.skin([[.11,.116,.122,.012,x],[.175,.136,.136,0,x],[.199,.121,.127,0,x],
    [.392,.123,.142,-.023,x],[.573,.131,.135,0,x],[.615,.144,.144,.006,x],
    [.676,.134,.141,0,x],[.902,.159,.165,0,x],[1.169,.162,.183,0,.146*s]],denim,18)
   art.skin([[0,.112,.212,.074,x],[.037,.123,.222,.077,x],[.047,.12,.22,.077,x],
    [.097,.115,.209,.071,x],[.141,.111,.15,.02,x],[.198,.109,.112,0,x]],(_,v,j)=>j<2?0x33231b:0x603a27,20)
   for(let j=0;j<3;j++)art.stroke([[x-.073,.14-.009*j,.133+.026*j],[x,.15-.01*j,.16+.025*j],[x+.073,.14-.009*j,.133+.026*j]],.006,0xbe8954)
 }
 art.skin([.923,.966,.985,1,1.021,1.262,1.324].map(y=>[y,.074,.028,.22,.307]),(u,v,j)=>j===2||j===4?red:0xffefd5)
 art.attach(root)
}

function arms(root){
 const upper=new Sculpt()
 upper.skin([[-.474,.039,.045],[-.442,.082,.081],[-.34,.092,.099],[-.24,.095,.1]],skin)
 upper.skin([[-.305,.093,.099],[-.294,.13,.128],[-.271,.131,.131],[-.08,.139,.15],
  [.014,.133,.141],[.084,.092,.102],[.109,.016,.011]],(u,v,j)=>j===1?denim:navy,20)
 const fore=()=>new Sculpt().skin([[-.397,.055,.058],[-.315,.062,.066],[-.19,.084,.091],
 [-.097,.096,.095],[0,.082,.082],[.056,.033,.038]],skin)
 const idle=upper.attach(root,.378,1.735,0)
 idle.rotation.z=.22
 const hand=fore()
 hand.bead(0,-.43,0,.053,.092,.078,skin)
 for(let i=-1.5;i<=1.5;i++)hand.stroke([[0,-.449,i*.037],[-.007,-.518,i*.034],[-.027,-.558+.013*Math.abs(i),i*.032]],.017,skin)
 hand.bead(-.035,-.44,.068,.027,.063,.028,skin)
 hand.attach(idle,0,-.42,0).rotation.x=-.28
 const arm=upper.attach(root,-.361,1.735,0)
 const lower=fore().attach(arm,0,-.42,0)
 const grip=joint(root,-.361,0,0),fist=new Sculpt()
 fist.bead(0,.018,-.022,.072,.065,.082,skin)
 for(let i=-1.5;i<=1.5;i++)fist.bead(-.005,-.015-.017*i,.031*i,.072,.05,.023,skin)
 fist.bead(.047,.026,.018,.028,.052,.061,skin)
 fist.attach(grip)
 const tool=new Batch()
 tool.bar(leather,[0,.067,-.111],[0,-.074,.122],.058)
 tool.bar(steel,[0,-.074,.122],[0,-.229,.30],.024)
 for(let i=-2;i<=2;i++)tool.box(steel,i*.037,-.229,.379,.024,.011,.17)
 for(const z of [.306,.461])tool.box(steel,0,-.229,z,.177,.012,.029)
 for(const z of [-.084,.088])tool.orb(0xffbf52,.029,-.6*z,z,.014)
 grip.add(tool.mesh())
 return (t,lift,retract)=>{
   idle.rotation.x=-.062+.034*Math.sin(t*1.7)
   grip.position.set(-.361,1.309+lift,.44-retract)
   const dy=arm.position.y-grip.position.y,dz=grip.position.z
   const bend=Math.acos(Math.min(1,Math.hypot(dy,dz)/.84))
   arm.rotation.x=bend-Math.atan2(dz,dy)
   lower.rotation.x=-2*bend
 }
}

function kettle(parent){
 const bowl=new Sculpt()
 bowl.skin([[.622,.082,.082],[.641,.191,.191],[.686,.289,.289],[.765,.37,.37],
 [.87,.423,.423],[.982,.447,.447],[1.04,.448,.448],[1.047,.429,.429],[.96,.419,.419]],
 (u,v,j)=>j===6?steel:j===1?0x454850:0x20202a,40).attach(parent)
 const b=new Batch()
 for(const s of [-1,1]){
   b.bar(steel,[s*.302,.105,.129],[s*.22,.742,.103],.039)
   b.shape('ring',iron,s*.302,.108,.129,.193,.193,.52,0,Math.PI/2)
   b.orb(steel,s*.302,.108,.129,.051,.134,.134)
   for(const z of [-.127,.127])b.bar(steel,[s*.4,.963,z],[s*.524,.986,z],.023)
   b.bar(iron,[s*.524,.986,-.145],[s*.524,.986,.145],.054)
   b.bar(steel,[0,.18,-.302],[s*.292,.18,.129],.014)
 }
 b.bar(steel,[0,.698,-.218],[0,.014,-.33],.041)
 b.pole(steel,0,.54,0,.312,.069)
 b.bar(steel,[-.302,.108,.129],[.302,.108,.129],.023)
 b.pole(iron,0,.925,0,.844,.071)
 for(let i=0;i<48;i++){
   const a=i*2.4,r=.053*Math.sqrt(i)
   b.orb(i%4?0x503b34:0xee5b27,Math.sin(a)*r,.966,Math.cos(a)*r,.106,.068,.102)
 }
 for(let i=-9;i<=9;i++){
   const z=i*.045,d=Math.sqrt(.43**2-z*z)
   b.bar(0x8b8a87,[-d,1.052,z],[d,1.052,z],.014)
 }
 b.shape('ring',steel,0,1.046,0,.943,.943,.356,Math.PI/2)
 // Hinged tongs hang from the rail beside the grate.
 for(const s of [-1,1]){
   b.bar(steel,[-.526,.999,0],[-.526,.53,.068*s],.019)
   b.bar(leather,[-.526,.916,.012*s],[-.526,.737,.039*s],.033)
   b.orb(steel,-.526,.501,.064*s,.047,.102,.04)
 }
 for(const z of [.166,.256]){
   b.orb(0xba4920,.016,1.115,z,.426,.097,.089)
   for(let j=-2;j<=2;j++)b.box(0x74361c,.016+j*.061,1.158-.003*j*j,z,.013,.008,.063,0,.23)
 }
 parent.add(b.mesh())
 const patty=new Batch()
 patty.pole(0x783318,0,0,0,.224,.058)
 for(const s of [-1,1])for(let j=-2;j<=2;j++)
   patty.box(0x452017,.036*j,.029*s,0,.012,.006,.206-.014*j*j)
 const burgers=[[-.171,-.022],[.141,-.157],[.236,.031]].map(([x,z])=>{
   const m=patty.mesh();m.position.set(x,1.09,z);parent.add(m);return m
 })
 const shade=shadow(1.26,1.14,.62)
 shade.position.y=.006;parent.add(shade)
 return burgers[0]
}

export function barbecue(scene){
 const {x,y,z,scale}=bakerSpot
 const caleb=joint(scene,x,y,z),grill=joint(scene,grillSpot.x,y,grillSpot.z)
 caleb.name='baker';grill.name='Caleb grill'
 for(const part of [caleb,grill]){
   part.rotation.y=Math.PI
   part.scale.setScalar(scale)
 }
 clothes(caleb)
 const face=portrait(caleb),reach=arms(caleb),burger=kettle(grill)
 const shade=shadow(1.23,.89,.6)
 shade.position.y=.005;caleb.add(shade)
 let greeted
 caleb.act=(t,travel,down=0,near=false)=>{
   if(!caleb.visible)return
   if(!near)greeted=undefined
   else greeted??=t
   const u=t%5.2,attention=Math.max(down,bump(t-(greeted??t),0,.46,1.31,2.1))
   face(t,attention,down)
   const lift=.168*bump(u,.88,1.61,2.08,2.94)
   const retract=.115*(1-bump(u,.24,.89,2.95,3.65))
   reach(t,lift,retract)
   // The patty leaves the blade briefly and lands flipped on the same spot.
   const flip=Math.min(1,Math.max(0,(u-1.61)/.47))
   burger.position.y=1.116+lift+.169*4*flip*(1-flip)-.026*ease(0,.1,retract)
   burger.rotation.x=Math.PI*flip
 }
 caleb.act(0)
 return {caleb,grill}
}
