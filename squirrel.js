import {Sculpt,joint} from './sculpt.js'
import * as T from './vendor/three.module.min.js'
import {clamp,ease} from './roster.js'

const cream=0xffefd0,pearl=0xefe4ce,grey=0x938b80,ash=0x68625c,tan=0xc5935c
const claw=0x51372a,black=0x18120f
const vec=(...p)=>new T.Vector3(...p)
const up=vec(0,1,0)
const grizzle=[0xb8afa0,0x827d78,0xa9a093,0x786e61,0xb3a28b,grey,0x706962]
const fleck=(j,k)=>grizzle[(j*17+k*3+j*k+k*k+Math.floor(k/4))%grizzle.length]

// Loft two shapes along the brush's centre line. Bent and trailing poses
// share vertex and strand indices, so every hair follows the leap.
function plume(parent){
 const guide=points=>new T.CatmullRomCurve3(points.map(([y,z])=>vec(0,y,z)))
 const rest=guide([[0,0],[.075,-.113],[.26,-.162],[.448,-.217],[.535,-.353],[.51,-.502],[.389,-.589]])
 const flight=guide([[0,0],[.045,-.141],[.105,-.302],[.138,-.48],[.122,-.638],[.08,-.791],[.061,-.929]])
 function build(curve,spread){
   const art=new Sculpt(821),n=34
   function point(u,a,r){
     const p=curve.getPoint(u),d=curve.getTangent(u)
     const side=Math.cos(a)*r*spread
     return [Math.sin(a)*r*spread,p.y-d.z*side,p.z+d.y*side]
   }
   const width=u=>(.023+.074*ease(0,.47,u))*(1-.99*ease(.7,1,u))
   for(let j=0;j<=34;j++){
     const u=j/34
     for(let k=0;k<n;k++){
       const a=k*Math.PI*2/n,i=j*n+k,l=j*n+(k+1)%n
       art.v.push(...point(u,a,width(u)))
       const tint=new T.Color(fleck(j,k)).multiplyScalar(.58+.39*u)
       art.c.push(tint.r,tint.g,tint.b)
       if(j)art.i.push(i-n,l-n,i,i,l-n,l)
     }
   }
   const shades=[ash,0x48423e,0x9b8265,0xb39e82,0xe1dbce,0xc7bba3,0x746051]
   for(let i=0;i<4000;i++){
     const u=.016+.967*art.r(),a=art.r()*Math.PI*2,w=width(u)
     const v=Math.min(1,u+.05+.091*art.r()),drift=.41*(art.r()-.5)
     const len=(.019+.055*art.r())*(.47+.53*Math.sin(u*3))
     const mid=point((u+v)/2,a+drift*.5,w+len*.67)
     art.f.push(...point(u,a,w*.86),...mid,...mid,...point(v,a+drift,.57*w+.43*width(v)+len))
     const base=new T.Color(shades[Math.floor(art.r()*shades.length)])
     const end=base.clone().lerp(new T.Color(pearl),.28+.41*art.r())
     art.fc.push(...base.clone().multiplyScalar(.45).toArray(),...base.toArray(),...base.toArray(),...end.toArray())
   }
   return art
 }
 const curled=build(rest,1),long=build(flight,.66)
 const tail=curled.attach(parent,0,.091,-.083)
 for(const part of tail.children){
   const g=part.geometry
   g.morphAttributes.position=[new T.Float32BufferAttribute(part.isMesh?long.v:long.f,3)]
   part.updateMorphTargets()
 }
 return (t,extend,sway)=>{
   for(const part of tail.children)part.morphTargetInfluences[0]=extend
   tail.rotation.set(.045*Math.sin(t*3.5)+sway,.18*Math.sin(2.6*t)+.19,-.203+.065*Math.sin(t*2))
 }
}

function portrait(shoulder){
 const face=new Sculpt(451),eyes=[]
 face.skin([[-.126,.006,.012,.026],[-.098,.077,.084,.024],[-.069,.106,.109,.023],
  [-.036,.119,.119,.015],[.004,.12,.117,.006],[.04,.113,.102,0],
  [.078,.098,.091,-.006],[.103,.064,.063,-.017],[.118,.018,.024,-.019],[.119,.002,.003,-.016]],
  (u,v,j,k)=>j<=2?pearl:j===3&&v>.08?0xd5ad7b:j===4&&v>.45?tan:fleck(j,k),36,.012)
 face.skin([[.02,.087,.083,-.012],[.074,.092,.069,-.019],[.115,.075,.057,-.028],
  [.147,.058,.048,-.035],[.18,.037,.035,-.038],[.205,.018,.023,-.038],[.209,.006,.01,-.038]],
  (u,v)=>v<-.28?cream:v>.56?0xb98954:0xdeba88,28,.008,'z')
 face.bead(0,-.033,.207,.022,.013,.013,0x714332,18)
 face.stroke([[0,-.038,.218],[0,-.055,.205],[0,-.063,.178]],.002,claw)
 const head=joint(shoulder,0,.225,.077),ears=[]
 for(const s of [-1,1]){
   face.bead(.011*s,-.032,.216,.005,.003,.003,black)
   face.stroke([[0,-.063,.178],[s*.023,-.066,.17],[s*.046,-.059,.151]],.0026,claw)
   for(let n=0;n<6;n++){
     const a=n*.014
     face.bead(s*(.034+n%3*.006),-.038-n*.003,.173-n%3*.006,.002,.002,.002,claw,7)
     face.stroke([[s*.039,-.049,.162],[s*.098,-.077+a,.184],[s*(.163+.027*Math.sin(n)),-.112+2*a,.166+a*.68]],.00086,n%2?0x795733:pearl,4)
   }
   face.bead(.079*s,.014,.077,.04,.039,.029,cream,20)
   face.stroke([[s*.052,.04,.108],[s*.083,.061,.086],[s*.108,.042,.055]],.009,tan)
   const socket=joint(head,s*.091,.014,.094)
   socket.scale.setScalar(.92)
   socket.rotation.y=s*.66
   const eye=new Sculpt()
   eye.bead(0,0,0,.035,.036,.024,0x4b3525,22)
   eye.bead(0,.001,.006,.032,.033,.024,0x110e0e,24)
   eye.bead(-.009,.013,.028,.007,.007,.003,0xffffff)
   eye.bead(.009,.008,.029,.003,.003,.002,0xc3d8db,8)
   eyes.push(eye.attach(socket))
   const ear=new Sculpt()
   ear.skin([[-.025,.014,.02],[0,.032,.027],[.029,.037,.024,-.002],
    [.057,.03,.019,-.007],[.078,.021,.012,-.01],[.087,.007,.006,-.012],[.089,.002,.001,-.012]],
    (u,v,j)=>v>.48&&j>1?0xbb7954:v>.1?0xe4c499:ash,22,.009)
   ear.bead(0,.024,.021,.018,.033,.006,0x985842)
   ears.push(ear.attach(head,.071*s,.061,-.035))
 }
 face.attach(head)
 return (t,pitch,turn,sleep,extend)=>{
   head.position.y=.225+.072*extend
   head.rotation.set(pitch,turn,.034*Math.sin(2*t))
   for(let i=0;i<2;i++){
     ears[i].rotation.set(.085*Math.sin(t*3+i)+.19*Math.max(0,Math.sin(4*t+i))**23,0,(1-2*i)*.128)
     eyes[i].scale.y=1-.965*Math.max(sleep,Math.max(0,Math.cos(t*1.85))**112)
   }
 }
}

function toes(root,back){
 const art=new Sculpt()
 const width=back?.042:.035,len=back?.08:.051
 art.bead(0,0,.008,width,.021,len,0xb49471,16)
 const count=back?5:4
 for(let i=0;i<count;i++){
   const k=i-(count-1)/2,x=k*.017,z=len+.041-.012*Math.abs(k)
   art.stroke([[x*.65,0,.022],[x,-.005,z-.018],[x*1.18,-.012,z]],.009,0xcea884,7)
   art.stroke([[x*1.18,-.01,z-.005],[x*1.24,-.013,z+.009],[x*1.26,-.021,z+.014]],.0047,claw,6)
 }
 return art.attach(root)
}

export function squirrel(){
 const root=new T.Group(),hips=joint(root),shoulder=joint(hips,0,.139,.008)
 const body=new Sculpt(55)
 body.skin([[0,.038,.047],[.015,.099,.114],[.061,.132,.13,-.012],[.126,.128,.122],
   [.189,.108,.106,.007],[.226,.093,.094,.012],[.276,.079,.086,.024],
   [.319,.072,.072,.032],[.345,.035,.04,.035],[.353,.004,.004,.035]],
   (u,v,j,k)=>v>.54&&j<8?pearl:v>.31?0xc1a176:fleck(j,k),32,.021)
 body.attach(shoulder,0,-.105,0)
 const face=portrait(shoulder),tail=plume(hips),arms=[],feet=[],thighs=[],heels=[],shins=[]
 for(const s of [-1,1]){
   const flank=new Sculpt()
   flank.skin([[-.083,.019,.026,.022],[-.06,.054,.069,.016],[-.025,.071,.094],
    [.024,.079,.101],[.085,.071,.083,-.017],[.125,.049,.061,-.021],[.14,.012,.018,-.026]],
    (u,v,j,k)=>j===1?tan:fleck(j,k),24,.015)
   thighs.push(flank.attach(hips,s*.094,.108,-.04))
   const limb=new Sculpt()
   limb.skin([[0,.02,.019],[.047,.026,.029],[.113,.033,.032,-.028],
    [.158,.039,.041,-.035],[.219,.043,.043],[.25,.022,.027]],(u,v,j,k)=>j<2?tan:v>.46?pearl:fleck(j,k),16,.013)
   arms.push(limb.attach(root))
   const shin=new Sculpt()
   shin.skin([[0,.023,.026],[.045,.028,.031],[.11,.038,.039,.013],[.163,.047,.048],[.2,.033,.033]],(u,v,j,k)=>j<2?tan:fleck(j,k),14,.01)
   shins.push(shin.attach(root))
   feet.push(toes(root,false))
   heels.push(toes(root,true))
 }
 const top=vec(),axis=vec()
 root.pose=(t,kind='perch',angle=0,phase=.5,brace=0,carry=false,polish=0)=>{
   const run=kind==='run',leap=kind==='leap',seat=kind==='seat',sleep=kind==='sleep'
   const stretch=leap?Math.sin(Math.PI*clamp(phase)):0
   const stride=run?Math.sin(t*18):0,low=kind==='look'||sleep
   const gather=kind==='gather',hold=gather?phase:0
   const upright=!(run||leap||low||seat||gather)
   const bob=.005*Math.sin(t*4)
   hips.position.y=run?.068+.022*stride:leap?.07*stretch:-.021*brace
   shoulder.rotation.x=run?1.12+.086*stride:leap?.19+1.07*stretch:
     (low?.68:gather?.76-.56*hold:seat?.14:.036)-angle*.65+.28*brace
   face(t,(low?.19:-.08)-.81*shoulder.rotation.x+.061*Math.sin(t*3)+(gather?.23-.18*hold:0),
     run||leap||gather||carry?0:.241*Math.sin(t*2.4),sleep?1:0,run?.51:stretch)
   tail(t,run?.85+.086*stride:stretch,run?.059*stride:angle*.55+.08*brace)
   for(let j=0;j<2;j++){
     const sign=j*2-1,fp=feet[j].position,hp=heels[j].position
     fp.set(sign*(upright?.056:gather?.117:.078),
       upright?.195+bob:gather?-.066+.19*hold:run?.023+.074*Math.max(0,stride):leap?.026+.113*stretch:seat?.018:.024,
       upright?.149:gather?.246-.018*hold:run?.224+.118*stride:leap?.111+.451*stretch:low?.17:.068)
     if(polish&&j===0)fp.lerp(vec(-.026,.389+.021*Math.sin(t*28),.287),polish)
     if(carry)fp.set(sign*.104,.225-.068*stretch,.277+.19*stretch)
     feet[j].rotation.set(upright?.67:gather?.41:leap?-.23*stretch:0,
       upright?-.78*sign:gather?-.33*sign:.09*sign,0)
     hp.set(.115*sign,run?.024+.063*Math.max(0,-stride):leap?.028+.09*stretch:seat?.039:.024,
       run?-.174-.104*stride:leap?-.079-.214*stretch:-.069)
     thighs[j].position.z=run?-.087-.051*stride:-.04-.113*stretch
     thighs[j].rotation.x=run?.53+.37*stride:stretch*.92
     heels[j].rotation.x=.3*stretch
     heels[j].rotation.y=sign*(Math.PI*ease(.16,.82,stretch))
     const shin=shins[j]
     shin.position.copy(hp)
     axis.copy(thighs[j].position).add(hips.position).sub(hp)
     shin.scale.y=axis.length()/.2
     shin.quaternion.setFromUnitVectors(up,axis.normalize())
     const arm=arms[j]
     top.set(sign*.083,.103,.037).applyQuaternion(shoulder.quaternion).add(shoulder.position).add(hips.position)
     arm.position.copy(fp)
     axis.subVectors(top,fp)
     arm.scale.y=axis.length()/.25
     arm.quaternion.setFromUnitVectors(up,axis.normalize())
   }
 }
 root.run=t=>root.pose(t,'run')
 root.pads=[...feet,...heels]
 root.pose(0)
 return root
}
