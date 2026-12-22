import * as T from './vendor/three.module.min.js'
import {group,shape,loop,wing,ell,makePip} from './pip.js'
import {performer} from './rescuePets.js'
import {contacts} from './pets.js'
import {rig} from './motion.js'
import {Batch} from './scenery.js'
import {length,clamp,obstacles} from './goldRun.js'
const gold=0xffb81b,teal=0x098a93,cream=0xffedbc,red=0xe04730,wood=0x8e4826
const wave=d=>Math.sin(2*Math.PI*d/length)
const floor=d=>7+5*wave(d)**2-1.15*(1-Math.cos(2*Math.PI*d/length))
const v=(x,y,z)=>new T.Vector3(x,y,z)
function neighborhood({bend,leaves,grass,number}){
 const b=new Batch()
 for(let j=0;j<96;j++){
  const d=j*10,x=bend(d),z=-d,river=number===1?d>=410&&d<=620:(j+number*17)%96<22
  b.box(grass,x,-.6,z,200,1,10.1)
  const next=bend(d+10),angle=-Math.atan((next-x)/10)
  b.box(river?0x41b6cd:0xeac080,(x+next)/2,0,z-5,river?28:6,.14,Math.hypot(next-x,10)+.7,0,angle)
  for(const s of [-1,1]){
   const u=x+s*(river?19:16)
   if(!river&&j%3===1){
    const c=[0xd37142,0x558b93,0xffc360,0xef9e75][j%4]
    b.box(c,u,2.7,z,8,5.4,8)
    for(const k of [-1,1]){
     b.box(j%2?teal:red,u+k*2.1,6.4,z,5,.28,9,0,0,-k*.48)
     b.box(cream,u+k*2,3,z+4.06,1.5,2,.12)
     b.box(0x305875,u+k*2,3,z+4.14,1.26,1.7,.06)
    }
    b.box(wood,u+2.5,7,z,1,3,1)
   }else{
    const h=6+3*Math.sin(j*7+s)
    b.pole(wood,u,h/2,z,.88,h)
    for(let k=0;k<3;k++)b.shape('leaf',leaves[k],u+k-1,h+k,z,6,5,5)
   }
   b.shape('leaf',0x598d67,u+s*30,0,z,34,23+13*Math.sin(j*4),24)
   if(j%4===0)b.orb(0xfff9eb,u+s*12,23+j%9,z,32,6,9)
   if(river){
    for(let k=0;k<5;k++)b.orb(0x9febe4,x+s*(1+k*2),.09,z+k,1.5,.04,.34)
    if(j%4===0){
     b.orb(red,u-7*s,.53,z,2,1.3,5);b.pole(wood,u-7*s,2,z,.13,4)
     b.shape('cone',cream,u-7*s,2.64,z,2.7,3,.22)
    }
   }
  }
 }
 // Launch platform, tire swing and windsock mast.
 b.pole(wood,-2,2,2,1.3,10)
 for(let j=0;j<21;j++)b.box(j%2?0xad663d:0xb5714b,0,6.36,4.3-j*.33,8,.32,.324)
 b.box(teal,-3,7.8,2,2,3,3).box(red,-3,9.4,2,2.6,.32,4)
 b.pole(wood,2.7,8,0,.12,4)
 b.bar(wood,[-6,6,-14],[-1,6,-14],.4).pole(wood,-6,3,-14,.6,6)
 b.pole(cream,-2,4.5,-14,.07,3).shape('ring',0x233040,-2,2,-14,2.1,2.1,3)
 return b.mesh()
}
export function goldView(canvas,models,i,pref){
 const ren=new T.WebGLRenderer({canvas,antialias:!pref.low,preserveDrawingBuffer:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.05,210)
 scene.background=new T.Color(0x8fd1ef);scene.fog=new T.FogExp2(0xb5dfef,.013)
 const sun=new T.DirectionalLight(0xffe5be,2.17);sun.position.set(6,13,5)
 scene.add(sun,new T.HemisphereLight(0xfff8ec,0xc5a486,2))
 let district,copy,route
 function changeRoute(course){
  if(route===course.number)return
  if(district){scene.remove(district,copy);district.geometry.dispose()}
  route=course.number
  scene.background.set(course.sky);scene.fog.color.set(course.sky)
  district=neighborhood(course);copy=district.clone()
  copy.position.z=-length;scene.add(district,copy)
 }
 const sock=group(scene,2.7,9.91,0)
 for(let j=0;j<6;j++)shape(sock,new T.CylinderGeometry(.24-.02*j,.22-.02*j,.335,16),j%2?cream:red,.15+j*.32,0,0).rotation.z=Math.PI/2
 const pilot=group(scene),riders=new Map(),shared=new Set()
 function rider(index){
  if(!riders.has(index)){
   const pet=models[index].copy()
   contacts(pet);rig(pet)
   const pose=performer(pet,index)
   pilot.add(pet.actor);pet.actor.rotation.y=Math.PI
   pet.actor.scale.setScalar([.96,.787,.824,1.113][index])
   riders.set(index,{actor:pet.actor,pose})
   shared.add(pet.skin);shared.add(pet.strands)
  }
  for(const [id,r] of riders)r.actor.visible=id===index
  return riders.get(index).pose
 }
 const cloth=group(pilot,0,.16,0),arms=[]
 for(const s of [-1,1]){
  const arm=group(cloth,.23*s,0,0);arms.push(arm)
  wing(arm,teal,[[0,-.84],[1.96*s,.45],[1.36*s,.36],[.88*s,.61],[0,.48]]).rotation.x=Math.PI/2
  const stripe=wing(arm,gold,[[0,-.86],[1.96*s,.43],[1.55*s,.37],[0,-.68]])
  stripe.rotation.x=Math.PI/2;stripe.position.y=.045
  ell(arm,cream,s*.66,.06,.21,.5,.032,.038)
  ell(pilot,wood,s*.31,.056,0,.063,.1,.67)
 }
 ell(pilot,red,0,-.074,0,.45,.125,.79)
 for(const s of [-1,1]){
  ell(pilot,teal,s*.265,.15,0,.066,.15,.53)
  ell(pilot,cream,s*.265,.31,0,.06,.045,.51)
 }
 ell(pilot,gold,0,0,-.39,.51,.077,.096)
 const pip=makePip(scene)
 const rings=Array.from({length:5},()=>{
  const root=group(scene)
  loop(root,gold,0,0,0,1,.061).material.emissive.setHex(0x894000)
  loop(root,0xfff591,0,0,.021,.95,.017).material.emissive.setHex(0xffca35)
  for(let j=0;j<10;j++)ell(root,cream,Math.sin(j*.628)*.9,Math.cos(j*.628)*.9,0,.023)
  return root
 })
 const dots=Array.from({length:11},()=>ell(scene,cream,0,0,0,.092))
 const ribbon=Array.from({length:28},()=>shape(scene,new T.BoxGeometry(.1,.34,.05),gold,0,0,0))
 const dangers=obstacles(0,0).map(({type})=>{
  const m=group(scene)
  const box=(x,y,w,h,c)=>shape(m,new T.BoxGeometry(w,h,.47),c,x,y,0)
  if(type==='chimney'){box(0,-6,2,13,wood);box(0,.6,2.4,.6,red)}
  if(type==='kite'){box(0,0,1.6,1.6,red).rotation.z=.785;box(0,0,.074,2.4,cream)}
  if(type==='arch'){box(0,0,11,.6,teal);for(const s of [-1,1])box(s*5.3,-6,.58,12,teal)}
  if(type==='line'){box(0,.8,7,.05,wood);for(let k=-3;k<4;k++)box(k,0,.86,1.55,[red,cream,teal][(k+3)%3])}
  if(type==='branch'){box(-5,0,12,.52,wood);ell(m,0x6e9938,-1,.42,0,2,.68,.67)}
  if(type==='wheel'){for(let k=0;k<4;k++)wing(m,[red,gold,cream,teal][k],[[0,0],[.25,1.4],[.88,.95]]).rotation.z=k*1.571}
  return m
 })
 const shade=ell(scene,0x376b58,0,.13,0,1.7,.018,.78)
 function draw(f,mode,t,index=i){
  changeRoute(f.course)
  const {bend}=f.course
  const pose=rider(index)
  const ratio=innerWidth/innerHeight
  const scale=Math.min(devicePixelRatio,Math.sqrt((pref.low?490000:1360000)/(innerWidth*innerHeight)))
  if(canvas.width!==Math.floor(innerWidth*scale)||canvas.height!==Math.floor(innerHeight*scale))ren.setSize(innerWidth*scale,innerHeight*scale,false)
  cam.aspect=ratio;cam.fov=ratio<1?72:54;cam.updateProjectionMatrix()
  const flying=mode==='fly',end=['end','won','picture'].includes(mode),d=flying?f.d%length:0
  const at=(x,y,z)=>v(bend(z)+x,floor(z)+y,-z)
  const pos=at(flying?f.x:0,flying?f.y:0,d)
  // Feather the wing away from a brush without displacing the steering target.
  if(flying&&!pref.less)pos.y+=.24*Math.sin(Math.PI*f.wobble/.55)
  const a=Math.atan((bend(d+5)-bend(d-5))/10)
  const bank=pref.less?0:-f.vx*.046+f.wobble*.28*Math.sin(t*29)
  pilot.position.copy(pos);pilot.position.y-=flying?.43:.29
  pilot.rotation.set(flying?f.vy*.023:0,flying?-a:-2.52,flying?bank:0,'YXZ')
  pose(t,{x:0,z:0,distance:0,equip:index===i?pref.equip:undefined,action:end?'paw':'idle',u:clamp(t/2,0,1),turn:flying?-f.vx*.04:.28,nod:.08*Math.sin(t*3)},pref.low,pref.less)
  // Keep both wing tips outboard of the cockpit. Flex only a few degrees
  // as lift falls away, then settle onto the deck without pitching the roots.
  const land=clamp((t-2)/1.4,0,1)
  const air=1-land*land*(3-2*land)
  const flex=pref.less?0:flying?.055*(1-clamp(f.t*2,0,1)):
   mode==='end'?.08*Math.sin(Math.PI*land)-.075*Math.sin(Math.PI*clamp((t-3.4)/.52,0,1)):0
  arms.forEach((arm,j)=>arm.rotation.z=(j?1:-1)*(.07+flex))
  sock.visible=flying
  sock.rotation.y=t*1.1
  const lead=f.pip,gap=f.lead-f.d
  pip.position.copy(at(lead.x,lead.y,d+gap))
  pip.scale.setScalar(flying?1+clamp(gap/20,0,1)*.58:.75)
  pip.rotation.y=flying?-a:Math.PI
  pip.pose(t,flying?.21*Math.sin(t*2):0,flying&&t%5<1?Math.sin(Math.PI*(t%5)):0,gap<6,end&&mode!=='picture'?1:0)
  shade.position.set(pos.x,.14,pos.z)
  for(const [j,m] of rings.entries()){
   const r=f.hoop(f.n+j-1),dz=r.d-f.d
   m.visible=flying&&dz> -4&&dz<135
   m.position.copy(at(r.x,r.y,d+dz))
   m.scale.setScalar(j===1?f.radius:f.course.radius);m.rotation.z=t*.55
   if(!j&&f.flash)m.visible=false
   if(!j)for(const p of m.children){p.material.transparent=true;p.material.opacity=clamp(1+dz/4,0,1)}
  }
  obstacles(f.d,f.t,f.course.blocks).forEach((o,j)=>{
   const m=dangers[j];m.position.copy(at(o.x,o.y,d+o.d-f.d))
   m.visible=flying&&Math.abs(o.d-f.d)<140
   if(o.type==='wheel')m.rotation.z=t*1.55
  })
  dots.forEach((m,j)=>{
   const u=(j+1)/12
   m.visible=flying&&(f.guide>0||f.miss>=2)
   m.position.copy(pos).lerp(rings[1].position,u)
  })
  ribbon.forEach((m,j)=>{
   m.visible=flying&&!!f.flash
   const q=j*.224+t*3,r=2.1+(.83-f.flash)*3
   m.position.copy(pos).add(v(Math.cos(q)*r,Math.sin(q)*r,j%5-f.flash*6));m.rotation.z=q
  })
  if(flying){
   const back=ratio<1?8:5.6
   cam.position.copy(pos).add(v(-Math.sin(a)*back,2.18,Math.cos(a)*back))
   cam.lookAt(at(f.x*.64,f.y*.65+.18,d+10))
  }else{
   const touch=end?0:Math.sin(Math.PI*clamp(t/3,0,1))
   pip.position.set(1.64-.38*touch,7.22+.09*Math.sin(t*4),.26+touch*.38)
   pip.rotation.y-=touch*1.04
   if(mode==='intro'){
    pilot.position.y+=.022*Math.sin(t*2)
    pip.position.x-=.11*touch
    pip.position.y-=.11*touch
   }
   if(end){
    pilot.position.y+=air*1.14;pip.position.y+=air*1.14
    pilot.position.z-=air*2;pip.position.z-=air*2
    pip.rotation.y+=Math.PI*2*clamp(t/1.4,0,1)
    pip.position.x-=.57*Math.sin(Math.PI*clamp(t/2,0,1))
    pip.position.y-=.32*Math.sin(Math.PI*clamp(t/2,0,1))

   }
   cam.position.set(.64,pilot.position.y+1.32,pilot.position.z+(ratio<1?5.35:4.04))
   cam.lookAt(.64,pilot.position.y+.94,pilot.position.z)
  }
  ren.render(scene,cam)
 }
 // Convert a mouse tap to the course plane, leaving the user to aim.
 function steer(f,u,vv){
  const at=f.lead-f.d<5?f.pip:f.target
  const z=f.d%length+at.d-f.d
  const dir=v(u,vv,.5).unproject(cam).sub(cam.position)
  const p=cam.position.clone().addScaledVector(dir,(-z-cam.position.z)/dir.z)
  return {x:p.x-f.course.bend(z),y:p.y-floor(z)}
 }
 return {draw,steer,dispose(){
  scene.traverse(m=>{if(m.geometry&&!shared.has(m))m.geometry.dispose();if(m.material&&m!==district&&m!==copy)m.material.dispose()})
  ren.dispose();ren.forceContextLoss()
 }}
}
