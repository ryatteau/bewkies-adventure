// The orchard animals face local +Z. All dimensions are in unscaled model space.
import * as T from './vendor/three.module.min.js'
import {Sculpt,joint,details} from './sculpt.js'
import {shadow} from './pets.js'
const sides=[-1,1],{sin,cos,PI}=Math
const black=0x171419,white=0xfffbde,horn=0xe3ab68

// A slightly cupped vane with a lighter centre shaft and a rounded tip.
function feather(b,base,tip,normal,width,color){
 const p=new T.Vector3(...base),axis=new T.Vector3(...tip).sub(p)
 const side=axis.clone().cross(normal).normalize()
 const tint=new T.Color(color).multiplyScalar(.79+.38*b.r())
 const widths=[.13,.68,.96,1,.84,.55,.025]
 for(let j=0;j<7;j++){
  const u=[0,.21,.46,.69,.86,.96,1][j]
  for(const k of [-1,-.07,0,.07,1]){
   const pt=p.clone().addScaledVector(axis,u).addScaledVector(side,width*k*widths[j])
   pt.addScaledVector(normal,width*(.53*sin(u*PI)+.32*u-.28*Math.abs(k)))
   const l=(k===0?1.34:k<0?.84:1)*(.68+.46*u)
   const n=b.v.length/3
   b.v.push(pt.x,pt.y,pt.z);b.c.push(tint.r*l,tint.g*l,tint.b*l)
   if(j&&k!==-1)b.i.push(n-6,n-5,n,n-6,n,n-1)
  }
 }
}
function gaze(parent,x,y,z,r,amber){
 const eyes=[]
 for(const sign of sides){
  const socket=joint(parent,x*sign,y,z)
  socket.rotation.y=sign*(amber?1.26:.76)
  const e=new Sculpt()
  e.bead(0,0,0,r*1.26,r*1.2,r*.63,amber?0x82371b:0x493832,20)
  e.bead(0,0,r*.29,r,r,r*.57,amber?0xffb12e:0x2e211f,20)
  e.bead(0,0,r*.68,r*(amber?.55:.76),r*(amber?.58:.79),r*.31,black,20)
  e.bead(-r*.23,r*.29,r,.17*r,.17*r,r*.07,white,10).attach(socket)
  eyes.push(socket)
 }
 return t=>{for(const e of eyes)e.scale.y=1-.955*Math.max(0,cos(1.86*t))**118}
}
export function brownHen(o,near){
 const brown=0xa64c22,buff=0xeaa861,copper=0xc56931,comb=0xce3026
 const body=joint(o,0,.512,0)
 const trunk=new Sculpt(827)
 trunk.skin([[-.49,.02,.018,.165],[-.406,.139,.158,.091],[-.313,.216,.221,.01],
 [-.219,.267,.269,-.012],[-.079,.287,.298,-.011],[.064,.277,.303,.006],
 [.18,.246,.275,.028],[.29,.194,.228,.072],[.377,.131,.183,.091],[.433,.038,.081,.112],[.438,.001,.001,.11]],
 (u,v,j)=>j<4||v<-.76?buff:j>6?brown:copper,36,.022,'z')
 for(const s of sides)trunk.bead(.148*s,-.134,-.08,.131,.158,.19,buff,20)
 // Soft rump under the two rows of raised tail feathers.
 trunk.skin([[.006,.159,.119,-.284],[.115,.177,.134,-.335],[.215,.158,.107,-.4],
   [.304,.127,.087,-.46],[.38,.089,.051,-.504],[.445,.03,.022,-.528]],
   (_,v)=>v>.2?0xe99d54:0xf7bd7b,24,.012)
 for(let j=-5;j<=5;j++){
  const x=.027*j,f=Math.abs(j)/5
  feather(trunk,[x*.46,.03,-.24],[x,.485-.17*f,-.557+.048*f],new T.Vector3(x*3,.67,.74).normalize(),.078,j%2?0xffd098:0xf7b772)
  feather(trunk,[x*.6,.01,-.275],[x,.39-.165*f,-.574+.034*f],new T.Vector3(x*4,-.62,-.78).normalize(),.072,0xf4bf84)
 }
 trunk.attach(body)
 const neck=joint(body,0,.112,.236)
 const hackles=new Sculpt(331)
 hackles.skin([[-.223,.102,.082,-.024],[-.162,.148,.14,-.006],[-.095,.179,.176],[-.038,.196,.19],[.063,.173,.166,.022],
 [.145,.139,.136,.048],[.232,.111,.118,.077],[.31,.094,.098,.09],[.363,.062,.076,.091]],(u,v,j)=>j>2?0x893814:brown,32,.019)
 for(let row=0;row<6;row++)for(let j=0;j<21;j++){
  const a=2*PI*(j+.5*(row%2))/21,u=sin(a),v=cos(a),y=.332-row*.072
  const r=.082+row*.021,z=.092-row*.018,edge=row===5?.015:.041
  feather(hackles,[u*r,y,z+v*r],[u*(r+edge),y-.144-.044*hackles.r(),z-.038+v*(r+edge)],
   new T.Vector3(u,.22,v),.023+.004*row,row===5?copper:j%3?brown:0xb55722)
 }
 hackles.attach(neck)
 const head=joint(neck,0,.326,.105)
 const face=new Sculpt()
 face.bead(0,0,0,.108,.113,.128,brown,28)
 for(const s of sides){
  face.bead(.083*s,-.013,.05,.024,.071,.074,0xc74b29,20)
  face.bead(.098*s,-.054,-.011,.015,.047,.029,comb)
 }
 face.skin([[.082,.048,.042,-.013],[.131,.044,.031,-.014],[.183,.024,.018,-.024],
 [.209,.011,.012,-.037],[.217,.002,.002,-.052]],(_,v)=>v>.4?0xf8cc88:0xb87944,18,0,'z')
 for(const s of sides)face.bead(.038*s,-.008,.135,.006,.006,.014,0x542f1c)
 face.bead(0,.093,.001,.025,.034,.128,comb,22)
 for(let j=0;j<6;j++){
  const z=.103-.039*j,y=.137+.04*sin(.81*j)
  face.skin([[.085,.023,.032,z],[.119,.017,.024,z-.006],[y,.004,.003,z-.024]],j%2?comb:0xe13a2e,14)
 }
 face.attach(head)
 const blink=gaze(head,.098,.012,.048,.024,true)
 const jaw=joint(head,0,-.037,.083),chin=new Sculpt()
 chin.skin([[0,.04,.021,0],[.054,.032,.013,-.004],[.113,.004,.003,-.005]],horn,14,0,'z')
 for(const s of sides)chin.bead(s*.024,-.046,.009,.023,.055,.037,0xe0332a,18)
 chin.attach(jaw)
 const limbs=[]
 for(const s of sides){
  const wing=joint(body,.218*s,.134,.152)
  const cover=new Sculpt(89)
  cover.skin([[-.537,.015,.018,-.105,-.068*s],[-.38,.061,.111,-.094],[-.225,.08,.157,-.093,.012*s],
   [-.085,.066,.144,-.088],[.046,.048,.096,-.074],[.09,.007,.02,-.048]],copper,22,.013,'z')
  const normal=new T.Vector3(s,0,0)
  for(let j=0;j<11;j++){
   const a=j*.111-.31
   feather(cover,[.01*s,-.062,-.113],[-.024*s,-.109-.339*sin(a),-.133-.427*cos(a)],normal,.043,j%3?0xf2b374:0xe69954)
  }
  for(let row=0;row<4;row++)for(let j=0;j<8;j++){
   const z=.068-.052*j+.017*(row%2),y=.009-.054*row-.014*cos(j)
   const x=.071-.003*(j-4)**2
   feather(cover,[x*s,y,z],[(x+.026)*s,y-.094,z-.147],normal,.041,row===3?0xd68140:copper)
  }
  cover.attach(wing)
  const leg=joint(o,s*.12,0,-.03),b=new Sculpt()
  b.skin([[.012,.026,.028,0],[.05,.022,.024,-.009],[.18,.019,.021,-.043],[.217,.032,.032,-.047],[.34,.06,.066,.026]],horn,14)
  for(let j=0;j<10;j++)b.bead(0,.044+.014*j,-.004-.0038*j,.023,.009,.022,0xedb677)
  for(const [x,z] of [[-.084,.101],[0,.146],[.084,.101],[0,-.072]]){
   b.stroke([[0,.03,0],[x*.46,.021,z*.47],[x,.013,z]],.013,horn,9)
   b.stroke([[x,.012,z],[x*1.09,.011,z*1.09],[x*1.16,.005,z*1.16]],.005,0xaf7542)
  }
  b.attach(leg);limbs.push({s,leg,wing})
 }
 const pool=shadow(.93,1.34,.66);o.add(pool)
 const pads=limbs.map(({s})=>{
  const pad=shadow(.26,.36,.77)
  pad.position.set(s*.12,.009,0);o.add(pad)
  return pad
 })
 return (t,m,h,a,hop)=>{
   details(o,near(o));blink(t+.47)
   const lift=hop?.flight||0,brace=(hop?.load||0)+(hop?.land||0),spread=hop?.spread||0
   const bite=hop?.bite??0
   const peck=hop?.bite!=null?0:Math.max(0,cos(2.28*t))**8*(hop?.19:.61)
   neck.rotation.set(a+peck+.13*brace+1.4*bite,h,.032*sin(t))
   head.rotation.x=.09+.35*peck-.12*lift-.59*bite
   jaw.rotation.x=.036+.39*Math.max(0,sin(7*t))**6
   body.position.y=.512-.091*brace+.017*lift+.009*sin(t*4)
   body.rotation.set(.55*bite+.21*brace-.135*lift,0,.07*m*sin(9*t))
   for(const {s,leg,wing} of limbs){
    const swing=s*sin(t*9)
    leg.position.y=.08*lift+.092*m*Math.max(0,swing)
    leg.position.z=-.03+s*.13*m*cos(t*9)-.095*lift
    wing.rotation.set(.15*spread,-s*spread*1.19,s*spread*1.48)
   }
   pool.position.y=.007-(hop?hop.y-.03:0)/o.scale.y
   pool.material.opacity=.66-.4*lift
   for(const [i,pad] of pads.entries()){
    pad.position.z=limbs[i].leg.position.z+.025
    pad.position.y=pool.position.y+.001
    pad.material.opacity=.77*Math.max(0,1-3*lift-10*limbs[i].leg.position.y)
   }
 }
}

// Fine two-tone guard hairs follow the slope of the back and flank.
function silverCoat(b,rows){
 const r=b.r
 for(let j=1;j<rows.length-1;j++){
  const [z0,w0,h0,y0]=rows[j-1],[z1,w1,h1,y1]=rows[j]
  for(let k=0;k<790;k++){
   const u=r(),a=r()*PI*2,c=cos(a),s=sin(a)
   const x=s*(w0+u*(w1-w0)),y=y0+u*(y1-y0)+c*(h0+u*(h1-h0)),z=z0+u*(z1-z0)
   const length=(.025+.073*r())*(j===1?.5:1)
   b.f.push(x,y,z,x+length*(.47*s+.2*r()-.1),y+length*(.49*c-.23+.32*r()),z-length*(.65+.45*r()))
   const shade=c>.71&&j>=3&&j<=5?.62+.34*r():r()**3*.62+.038
   b.fc.push(.053,.042,.038,shade,shade*.96,shade*.89)
  }
 }
}
export function opossum(o,near){
 const cream=0xf0e2ce,dark=0x383133,pink=0xd99185,gray=0x786d65
 const body=joint(o,0,.339,0)
 const coat=new Sculpt(738)
 const rows=[[-.578,.009,.034,-.043],[-.526,.133,.159,-.007],[-.446,.203,.232,.031],
 [-.351,.23,.263,.055],[-.268,.229,.265,.062],[-.17,.215,.241,.047],
 [-.055,.195,.208,.029],[.06,.186,.191,.02],[.16,.181,.187,.017],
 [.263,.18,.182,.009],[.34,.142,.151,-.002],[.409,.061,.079,-.016],[.423,.002,.002,-.028]]
 coat.skin(rows,(u,v,j)=>v>.73&&j>=2&&j<=4?0xe6d9c5:v>.80?0x332e34:v<-.61?0x564b43:gray,44,.03,'z')
 silverCoat(coat,rows)
 coat.attach(body)
 const head=joint(body,0,.008,.306)
 const face=new Sculpt(837)
 face.skin([[-.093,.018,.041,0],[-.051,.125,.128,.001],[.021,.164,.166,.015],[.101,.155,.15,.003],
 [.159,.134,.124,-.013],[.211,.11,.097,-.034],[.268,.08,.068,-.053],
 [.336,.047,.044,-.072],[.369,.029,.029,-.073],[.38,.003,.003,-.074]],
 (u,v,j)=>v>.72&&j<5?gray:j===5&&Math.abs(u)>.67&&v>.12&&v<.76?0x79635a:j>6?0xe7c5b7:cream,36,.013,'z')
 // Blend the silver nape into the pale cheeks.
 for(let k=0;k<1400;k++){
  const a=face.r()*PI*2,u=sin(a),v=cos(a),z=.037+.08*face.r()
  const x=.156*u,y=.15*v+.006
  const shade=.31+.43*face.r()
  face.f.push(x,y,z,x+u*.03,y+.03*v-.018,z-.068-.042*face.r())
  face.fc.push(.148,.119,.096,shade,shade*.94,shade*.85)
 }
 const blink=gaze(head,.096,.009,.214,.021,false)
 for(const s of sides){
  const ear=joint(head,.13*s,.114,.072)
  ear.rotation.y=s*.62;ear.rotation.z=-s*.32
  const flap=new Sculpt()
  flap.skin([[-.037,.031,.021],[.003,.055,.026],[.05,.066,.023],[.084,.05,.021],[.099,.026,.011],[.104,.001,.001]],
    (u,v,j)=>j===4&&u*s>.1?0xc29979:v>.57?0x513733:0x28262a,24)
  flap.bead(0,.044,.021,.044,.046,.008,0x332429,20)
  flap.stroke([[-.024*s,-.009,.024],[-.037*s,.032,.029],[-.024*s,.068,.023]],.007,0x946050)
  flap.attach(ear)
  face.stroke([[0,-.101,.361],[s*.052,-.099,.31],[s*.087,-.081,.249]],.003,0x6e4237)
  for(let j=0;j<9;j++){
   const z=.27+.051*face.r(),y=-.05-.036*face.r(),x=(.08-(z-.27)*.52)*s
   face.bead(x,y,z,.0034,.0034,.0034,0x714439,7)
   face.stroke([[x,y,z],[x+.067*s,y+.013*(j-4),z+.019],[s*(.196+.077*face.r()),y+.026*(j-4)-.046,z-.046*face.r()]],.0011,j%3?0xeedac0:0x5d4034,4)
  }
 }
 face.bead(0,-.071,.368,.043,.032,.028,0xe59190,24)
 for(const s of sides)face.bead(s*.021,-.068,.39,.008,.012,.006,0x673b38)
 face.attach(head)
 const feet=[]
 for(const s of sides)for(const front of [true,false]){
  const leg=joint(o,.132*s,0,front?.24:-.326)
  const b=new Sculpt()
  b.skin([[.024,.041,.05,.025],[.06,.046,.054,.006],[.113,.048,.049,-.034],
   [.172,.061,.075,front?-.036:-.021],[.237,.076,.093,front?-.01:.034],
   [.333,.092,front?.093:.138,.016],[.413,.074,.086],[.457,.011,.02]],(u,v,j)=>j<5?dark:gray,20,.03)
  b.bead(0,.033,.055,.061,.029,.076,dark,16)
  for(let j=0;j<(front?5:4);j++){
   const i=j-(front?2:1.5),x=i*.027,z=.148-.011*Math.abs(i)
   b.stroke([[x*.72,.032,.065],[x,.026,z-.025],[x*1.24,.019,z]],.013,pink,8)
   b.stroke([[x*1.24,.019,z],[x*1.29,.016,z+.011],[x*1.34,.006,z+.021]],.0055,0xd7b795)
  }
  if(!front)b.stroke([[-.019*s,.026,.031],[-.061*s,.021,.031],[-.091*s,.022,.02]],.016,pink)
  b.attach(leg)
  feet.push({leg,s,front})
 }
 const segments=[]
 let prev=joint(body,0,-.04,-.48)
 for(let j=0;j<12;j++){
  const r=.038-.0028*j
  const rings=Array.from({length:9},(_,i)=>{
   const u=i/8,w=(r-.0028*u)*(i%2?.94:1)
   return [-.072*u,w,w]
  })
  const piece=new Sculpt().skin(rings,(u,v,i)=>j<3?gray:i%2?0xc59e8e:0xe2bcaa,12,0,'z')
  prev=piece.attach(prev,0,0,j?-.067:0);segments.push(prev)
 }
 const pool=shadow(.96,1.62,.72);o.add(pool)
 for(const foot of feet){
  foot.pad=shadow(.29,.39,.87);o.add(foot.pad)
 }
 return (t,m,h,a)=>{
  details(o,near(o));blink(t+.3)
  const sniff=sin(t*3.26)
  head.rotation.set(.114+a-.19*sniff,h,.052*sin(1.86*t))
  body.position.y=.339+.008*sin(3*t)+.016*m*sin(18*t)
  for(const [j,part] of segments.entries()){
   part.rotation.y=.052+.093*sin(t*1.75-j*.32)
   part.rotation.x=j===0?-.41:j===3?.19:j===8?-.153:.011*cos(t*2-j*.32)
  }
  for(const {leg,s,front,pad} of feet){
   const phase=t*9+(s===1?PI:0)+(front?0:PI)
   leg.position.y=.094*m*Math.max(0,sin(phase))
   leg.position.z=(front?.24:-.326)-.134*m*cos(phase)
   leg.rotation.x=.25*m*cos(phase)
   pad.position.set(leg.position.x,.006,leg.position.z+.06)
   pad.material.opacity=.87*Math.max(0,1-14*leg.position.y)
   pad.visible=Math.abs(o.rotation.z)<.2
  }
  pool.rotation.set(-PI/2,0,-o.rotation.z,'ZXY')
  pool.position.set(-.028*sin(o.rotation.z),.005-.028*(1-cos(o.rotation.z)),0)
 }
}
