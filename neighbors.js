// Cast geometry and animation. The four household pets supply rigged meshes for their cousins.
import * as T from './vendor/three.module.min.js'
import {Sculpt,joint,eyes,details,paw} from './sculpt.js'
import {brownHen,opossum} from './orchard.js'
import {shadow} from './pets.js'
import {rig,trot,jumpPose} from './motion.js'
import {ease,jumpHeight} from './roster.js'
const milk=0xf9e8c9,coal=0x292329,stone=0x8c8074,rose=0xad534b
let leads,state
export function prepareCast(models,g){leads=models;state=g}
function pool(o,w,d){
 const m=shadow(w,d,.66);m.position.y=.007;o.add(m);return m
}
const near=o=>!state||!state.pref.low&&Math.hypot(state.lead.x-o.position.x,state.lead.z-o.position.z)<5.8
function cousin(o,type,s){
 const cat=type==='cat',old=type==='old'
 const original=leads[cat?(s>.7?1:2):type==='guard'?0:3]
 const model=original.copy()
 rig(model)
 const tint=cat?(s>.7?[.49,.33,.23]:s<.62?[.92,.77,.69]:[.43,.51,.64]):old?[.5,.32,.19]:[.92,.62,.34]
 for(let mesh of [model.skin,model.strands]){
   // Reuse the rig, UV-free coat pattern and buffers. The only extra state is pose and coat.
   const m=mesh.material
   m.uniforms.coat={value:new T.Vector3(...tint)}
   m.uniforms.senior={value:old?1:0}
   m.vertexShader='uniform vec3 coat; uniform float senior;\n'+m.vertexShader.replace('C=pigment.rgb;',`
    C=pigment.rgb;
    if(id<3.5){
      float l=dot(C,vec3(.36,.47,.17));
      float marking=smoothstep(.6,.96,l);
      vec3 hair=coat*(.42+.65*l);
      C=mix(hair,vec3(.97,.88,.76),marking);
      if(id>0.5&&id<2.5){
       C=mix(C,vec3(.88,.826,.71),senior*smoothstep(.61,.8,p.z));
      }
    }`)
 }
 o.add(model.actor)
 const contact=pool(o,.94,1.48)
 model.skin.castShadow=true;model.skin.frustumCulled=model.strands.frustumCulled=true
 let whiskers
 if(cat){
   let b=new Sculpt()
   for(let i of [-1,1])for(let k=-1;k<=1;k++)
     b.stroke([[.065*i,-.058,.147],[.19*i,-.063+k*.03,.183],[.285*i,-.08+k*.061,.189]],.0023,0xebddc4,4)
   whiskers=b.attach(o,...model.meta.head)
 }
 return (t,m,h,a,leap)=>{
   const close=near(o)
   // Move the mesh inside the root. The soft shadow remains on the pedestal.
   let jump
   if(type==='guard'){
     const lift=leap?jumpHeight(leap.u):0
     if(leap)jump=jumpPose(leap.u)
     model.actor.position.y=lift*(leap?.height||0)/s
     model.actor.position.z=.056*lift
     contact.material.opacity=.65-.25*lift
   }
   model.strands.visible=close
   if(whiskers)whiskers.visible=close
   const gait=old?m*.73:m
   trot(model,t+s,{jump,distance:t*(old?.8:.72),gait,scale:s,turn:h,nod:a+.065*Math.sin(t*2),tilt:Math.sin(t*.95+s)*.055,tail:old?.09:cat?.38:.49,ear:.057*Math.sin(t*3)})
   if(whiskers)whiskers.quaternion.setFromRotationMatrix(new T.Matrix4().setFromMatrix3(model.skin.material.uniforms.headR.value))
 }
}
function raccoon(o){
 const fur=stone,dark=coal,flesh=coal
 let body=joint(o,0,.377,0)
 new Sculpt().skin([[-.49,.018,.04,.07],[-.43,.186,.189,.068],[-.26,.255,.284,.068],[-.06,.246,.235,.024],[.15,.21,.213,0],[.32,.18,.15,.015],[.4,.05,.074,.01]],(u,v)=>v<-.54?milk:fur,24,.038,'z').attach(body)
 const head=joint(body,0,.094,.325)
 let face=new Sculpt().skin([[-.136,.012,.044],[-.069,.2,.19],[.063,.235,.206],[.155,.204,.181,-.036],[.228,.146,.12,-.067],[.317,.055,.053,-.091],[.328,.013,.015,-.09]],(u,v,j)=>j>1&&j<5&&Math.abs(u)>.28&&v>-.62&&v<.77?coal:v<0||j>=4?milk:fur,26,.021,'z')
 for(let i of [-1,1]){
  face.skin([[.08,.084,.049,0,.146*i],[.204,.079,.031,-.033,.159*i],[.25,.041,.014,-.035,.169*i],[.27,.003,.003,-.045,.17*i]],milk,15,.01)
  face.bead(.158*i,.192,.001,.046,.05,.022,dark)
  face.bead(.122*i,.039,.168,.087,.061,.04,coal,16)
  face.stroke([[.039*i,-.128,.27],[.097*i,-.119,.251],[.126*i,-.09,.221]],.006,dark)
  for(let j of [-1,0,1])face.stroke([[.079*i,-.076,.259],[.16*i,-.084+.026*j,.272],[.28*i,-.084+.05*j,.239]],.002,milk,5)
 }
 face.bead(0,-.079,.322,.061,.043,.036,flesh).attach(head)
 const blink=eyes(head,.111,.044,.203,.034)
 const tail=new Sculpt()
 let rings=[]
 for(let k=0;k<=15;k++){
  const u=k/15,r=.106*(1-.78*u**6)
  rings.push([-.89+.94*u,r,r,.073*Math.sin(5*u)+.09*(1-u)])
 }
 const brush=tail.skin(rings,(_,v,j)=>j%4<2?coal:0xb7aa99,18,.036,'z').attach(body,0,.027,-.397)
 const feet=[]
 for(let i of [-1,1])for(let f of [0,1]){
   const arm=joint(body,.139*i,-.021,f?.217:-.28)
   let b=new Sculpt()
   b.skin([[-.32,.043,.039,.027],[-.237,.055,.056],[-.138,f?.059:.099,f?.069:.114,f?-.016:.063],[.016,f?.084:.108,.109],[.093,.034,.061]],(_,v,j)=>j<2?dark:fur,13,.016)
   paw(b,0,-.323,.056,1.04,flesh,5)
   b.attach(arm);feet.push({arm,f,i})
 }
 o.grip=joint(body,0,-.308,.31)
 pool(o,1.1,1.62)
 return (t,m,h,a,reach)=>{
   details(o,near(o))
   head.rotation.set(a-.31*reach,h,.052*Math.sin(2*t));blink(t+.5)
   brush.rotation.y=.26*Math.sin(t*2.3);brush.rotation.x=-.301+.076*Math.sin(t*1.66)
   body.rotation.x=-.62*reach
   body.position.y=.377+.008*Math.sin(3*t)+.16*reach
   for(let {arm,f,i} of feet){
    const phase=Math.sin(t*10)*i*(f?1:-1)
    arm.rotation.x=.53*m*phase+(f?-.93:.62)*reach
    arm.position.y=-.021+.062*m*Math.max(0,phase)
   }
   o.grip.position.set(0,-.323*Math.cos(.93*reach)+.072*Math.sin(.93*reach),.217+.323*Math.sin(.93*reach)+.072*Math.cos(.93*reach))
 }
}
function goose(o){
 const plumage=0xfff8e9,beak=0xf09a34
 const torso=joint(o,0,.463,0)
 new Sculpt().skin([[-.61,.012,.023,.189],[-.47,.105,.126,.108],[-.36,.213,.188,.045],[-.123,.289,.278],[.123,.259,.274],[.277,.179,.23],[.313,.012,.009]],(_,v)=>v<-.42?milk:plumage,22,.022,'z').attach(torso)
 const neck=joint(torso,0,.11,.19)
 const h=.61
 new Sculpt().skin([[0,.165,.16],[.21*h,.154,.161],[h*.48,.088,.101,.034],[h*.8,.09,.077,.053],[h,.109,.099,.098]],milk,18,.017).attach(neck)
 const head=joint(neck,0,h,.102)
 const b=new Sculpt().bead(0,0,0,.137,.143,.131,plumage,20)
 b.skin([[.05,.081,.064,-.028],[.136,.079,.054,-.024],[.31,.043,.03,-.042],[.329,.002,.003,-.046]],beak,14,0,'z')
 for(let i of [-1,1])b.stroke([[0,-.05,.22],[.055*i,-.041,.158],[.075*i,-.046,.124]],.004,rose)
 b.attach(head);const blink=eyes(head,.093,.027,.093,.023)
 const legs=[],wings=[]
 for(let i of [-1,1]){
  const wing=new Sculpt()
  for(let j=0;j<7;j++)wing.skin([[-.54+j*.029,.012,.015,.09-j*.048],[-.18,.058,.079,.109-j*.044],[.11,.052,.051,.08-j*.026],[.18,.021,.01,.023]],j%2?plumage:0xe0d9c5,10,0,'z')
  wings.push(wing.attach(torso,i*.22,0,0))
  let leg=new Sculpt().skin([[-.282,.018,.026],[-.176,.024,.026,-.027],[-.141,.036,.038,-.029],[0,.033,.035]],beak,9)
  for(let j of [-1,0,1])leg.stroke([[0,-.244,0],[.04*j,-.264,.05],[.074*j,-.28,.141]],.014,beak)
  legs.push(leg.attach(o,i*.11,.294,0))
 }
 const groundShadow=pool(o,.97,1.21)
 return (t,m,h,a,hop)=>{
   details(o,near(o))
   blink(t);neck.rotation.set(.19+a+.27*Math.pow(Math.max(0,Math.cos(t*2)),6),h,.035*Math.sin(t))
   torso.rotation.z=.145*m*Math.sin(t*9)
   const lift=hop?.flight||0,brace=(hop?.load||0)+(hop?.land||0)
   torso.position.y=.463-.113*brace+.026*lift
   torso.rotation.x=brace*.38-lift*.266
   for(const [i,l] of legs.entries()){
     const sign=i?1:-1
     l.rotation.x=sign*.72*m*Math.sin(t*9)+lift*(.76-1.11*(hop?.u||0))
     l.position.y=.294-.033*brace+.044*lift
     wings[i].rotation.z=sign*(hop?.spread||0)
     wings[i].rotation.y=sign*(hop?.spread||0)*.89
     wings[i].position.x=sign*(.22+.095*(hop?.spread||0))
   }
   groundShadow.position.y=.007-(hop?hop.y-.03:0)/o.scale.y
   groundShadow.material.opacity=.66-.39*lift
 }
}
export function animal(parent,type,s){
 const o=joint(parent);o.scale.setScalar(s);o.name=type
 let pose
 o.act=(t,m=0,h=0,a=0,reach=0)=>{
   if(!o.visible)return
   pose??=type==='hen'?brownHen(o,near):type==='possum'?opossum(o,near):
     type==='coon'?raccoon(o):type==='goose'?goose(o):cousin(o,type,s)
   pose(t,m,h,a,reach)
 }
 return o
}

// Two segment legs keep the soles level as the hips lower. Child proportions
// use shorter shins and torso, a larger head, and different hair and outfits.
export function person(parent,x,z,s=1,second=false){
 const o=joint(parent,x,.034,z),child=s<.8
 o.scale.setScalar(s);o.name=child?'child':'friend'
 const skin=second?0xb5744f:0xe8ac83,hair=second?0x382428:0x77452b,shirt=child?second?0xe89346:0x507fb1:0x397f79
 const denim=child?0x405978:0x39384b,shoe=child?rose:0x563635
 const L=child?.394:.52,K=child?.68:.834
 const hips=joint(o,0,L*2+.12,0),chest=joint(hips)
 const b=new Sculpt()
 b.skin([[-.09,.276,.186],[.058,.332,.22],[K*.34,.296,.223],[K*.7,.329,.231],[K*.88,.377,.2],[K,.213,.162],[K+.024,.141,.133]],shirt,28)
 b.skin([[K-.01,.129,.111],[K+.174,.112,.109]],skin)
 b.skin([[K-.024,.195,.172],[K+.032,.157,.154]],child?milk:0x34606a)
 for(let j=1;j<=4;j++)b.bead(0,K*.185*j,.225,.017,.016,.014,milk,8)
 b.attach(chest)
 const head=joint(chest,0,K+.347,.014)
 if(child)head.scale.setScalar(1.19)
 const face=new Sculpt()
 face.skin([[-.255,.052,.071,.095],[-.209,.146,.154,.054],[-.129,.201,.203,.006],[-.026,.226,.221],[.09,.225,.218,-.016],[.188,.186,.198,-.021],[.236,.09,.101,-.027],[.244,.011,.016]],skin,28)
 face.skin([[.034,.022,.024,.202],[-.049,.034,.059,.209],[-.072,.041,.041,.207],[-.08,.009,.008,.214]],skin)
 face.stroke([[-.082,-.113,.188],[-.045,-.134,.207],[0,-.141,.213],[.054,-.132,.203],[.085,-.106,.189]],.009,0x772f29)
 for(let i of [-1,1]){
  face.bead(i*.215,-.027,-.023,.043,.079,.056,skin)
  face.bead(i*.23,-.021,.005,.021,.053,.025,rose)
  face.stroke([[.042*i,.071,.207],[.101*i,.085,.187],[.152*i,.067,.146]],.013,hair)
 }
 face.skin([[.092,.22,.228,-.014],[.159,.234,.237,-.017],[.244,.169,.18,-.031],[.291,.034,.054,-.029]],hair,22,.012)
 for(let i=-7;i<=7;i++){
   const a=i*.361
   face.bead(.188*Math.sin(a),.135+.027*Math.sin(.7*i),.195*Math.cos(a)-.047,.068,.07+Math.abs(a)*.025,.071,hair)
 }
 if(child&&second){
   for(let i of [-1,1])face.bead(i*.223,.053,-.156,.13,.144,.112,hair)
 }else face.bead(0,.043,-.183,.211,.234,.113,hair)
 face.attach(head)
 const blink=eyes(head,.089,.006,.203,.034,false)
 let limbs=[]
 for(let i of [-1,1]){
  const leg=new Sculpt().skin([[-L-.049,.106,.098],[-L*.65,.122,.111],[-.14,.145,.154],[.051,.148,.147]],denim).attach(hips,.151*i,0,0)
  const shin=new Sculpt().skin([[-L,.087,.098],[-.86*L,.098,.11],[-L*.45,.114,.109,-.027],[.021,.115,.11]],denim).attach(leg,0,-L,0)
  const boot=new Sculpt().skin([[-.119,.118,.219,.073],[-.081,.119,.221,.076],[-.04,.112,.217,.073],[.027,.105,.148,.014],[.081,.099,.099]],(_,v,j)=>j===0?milk:shoe,20)
  for(let j=0;j<3;j++)boot.stroke([[-.073,.018-.01*j,.097+.029*j],[0,.028-.012*j,.12+.03*j],[.073,.018-.01*j,.097+.029*j]],.009,milk)
  const foot=boot.attach(shin,0,-L,0)
  const arm=new Sculpt().skin([[-.398,.078,.089],[-.27,.106,.106],[-.042,.119,.124],[.046,.092,.101],[.1,.017,.02]],shirt).attach(chest,.36*i,K*.803,0)
  const hand=new Sculpt().skin([[-.384,.05,.062],[-.261,.068,.077],[-.114,.078,.083],[0,.08,.084]],skin)
  hand.skin([[-.161,.092,.093],[-.083,.093,.098],[.027,.088,.095]],child?milk:shirt)
  hand.bead(0,-.418,0,.054,.089,.073,skin)
  for(let k=-1.5;k<=1.5;k++)hand.stroke([[0,-.432,k*.032],[-i*.014,-.487,k*.037],[-i*.021,-.547+.014*Math.abs(k),k*.035]],.016,skin)
  hand.bead(-i*.035,-.412,.066,.029,.06,.032,skin)
  const fore=hand.attach(arm,0,-.377,0)
  if(child)arm.scale.y=.84
  limbs.push({i,leg,shin,foot,arm,fore})
 }
 pool(o,1.22,1.07)
 let saw
 o.act=(t,travel=null,down=0,notice=false,waveTime)=>{
  if(!o.visible)return
  if(notice&&saw==null)saw=t
  if(!notice&&saw!=null&&t-saw>5)saw=null
  const now=waveTime??(t-(saw??t)),wave=ease(.14,.58,now)*(1-ease(1.24,1.71,now)),walking=travel!=null
  const phase=(travel||0)*Math.PI/.743,step=walking?.389:0,fold=1.17*down
  hips.position.y=.12+L*2*Math.cos(fold)*Math.cos(step*Math.sin(phase))
  hips.position.z=-.22*down
  chest.rotation.x=.42*down+.016*Math.sin(2*t)
  blink(t+s);head.rotation.set(.119+.27*wave+.17*down,.13*Math.sin(t*1.21)-.27*wave,.029*Math.sin(2*t))
  for(const {i,leg,shin,foot,arm,fore} of limbs){
   const stride=step*i*Math.sin(phase),lift=.42*step*Math.max(0,i*Math.cos(phase))
   leg.rotation.x=-fold-stride-lift
   shin.rotation.x=2*fold+2*lift
   foot.rotation.x=-leg.rotation.x-shin.rotation.x
   const greet=i>0?wave:0
   arm.rotation.z=i*(.14+greet*1.24)
   arm.rotation.x=stride-.19-.63*down
   fore.rotation.x=-.23-.18*Math.sin(phase)*step
   fore.rotation.z=i*(greet*(1.32+.27*Math.sin(12*t)))
  }
 }
 return o
}
