import * as T from './vendor/three.module.min.js'
import {Batch,at,shade,ivory,navy,gold,pine,berry} from './scenery.js'
import {build,rope,wood,tan,red,pink,aqua,leaf,blue,road} from './yards.js'
import {prop} from './actors.js'
import {by,returnedRope,range,bearing,wrap,places} from './trail.js'
import {clamp,mix,ease,bump,pulse} from './roster.js'
import {seedRandom} from './sound.js'
import {district} from './district.js'
import {welcome} from './welcome.js'
import {animal,prepareCast} from './neighbors.js'
import {barbecue} from './caleb.js'
import {bakerSpot,grillSpot} from './solids.js'
import {roundVacuum} from './props.js'
const white=0xfffbeb
// A satin bow toy hung from the outside edge of the playhouse roof.
function ribbonToy(scene){
 const pivot=new T.Group()
 pivot.position.set(8.13,2.16,12.93)
 scene.add(pivot)
 build(scene,8.13,2.16,12.93,b=>{
   b.bar(wood,[0,.088,0],[.64,.088,0],.072)
   b.bar(wood,[.45,-.17,0],[.14,.088,0],.049)
   b.shape('ring',gold,0,.025,0,.098,.108,.158)
   b.pole(gold,.46,.028,0,.108,.155)
 })
 const satin=new T.MeshPhongMaterial({color:0xec122e,specular:0xff9687,shininess:27,side:T.DoubleSide})
 const edge=new T.MeshBasicMaterial({color:0xff9b6a,side:T.DoubleSide})
 const bow=new T.Group();pivot.add(bow)
 bow.position.y=-.423;bow.rotation.y=.68
 // Each strip follows a folded centre line with a contrasting stitched hem.
 function strip(points,loop){
   const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const vertices=[],indices=[],hems=[],g=new T.BufferGeometry()
   for(let j=0;j<=28;j++){
     const t=j/28,p=path.getPoint(t),v=path.getTangent(t)
     const across=loop?new T.Vector3(-v.y,v.x,.79).normalize():new T.Vector3(1,0,.36*Math.sin(6*t)).normalize()
     const width=loop?.042+.031*Math.sin(Math.PI*t):.058
     for(const k of [-1,-.87,0,.87,1]){
       const q=p.clone().addScaledVector(across,k*width)
       if(!loop&&j===28&&!k)q.y+=.067
       vertices.push(q.x,q.y,q.z)
     }
     if(j)for(let k=0;k<4;k++){
       const a=(j-1)*5+k
       const faces=k===0||k===3?hems:indices
       faces.push(a,a+1,a+5,a+1,a+6,a+5)
     }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex([...indices,...hems]);g.computeVertexNormals()
   g.addGroup(0,indices.length,0);g.addGroup(indices.length,hems.length,1)
   bow.add(new T.Mesh(g,[satin,edge]))
 }
 for(const d of [-1,1]){
   strip([[0,0,0],[d*.16,.094,-.055],[d*.292,.113,-.076],[d*.31,-.016,-.027],[d*.23,-.074,.018],[0,0,.016]],true)
   strip([[d*.037,-.02,.024],[d*.092,-.146,-.039],[d*.132,-.273,.016],[d*.19,d<0?-.456:-.39,-.014]],false)
 }
 build(pivot,0,0,0,b=>{
   b.pole(0xcc8344,0,-.2,0,.021,.41)
   for(let j=0;j<4;j++)b.orb(j%2?ivory:gold,0,-.299-j*.03,0,.036)
   b.orb(0xff3449,0,-.423,0,.194,.167,.152)
   b.pole(gold,0,-.571,0,.019,.17)
   b.shape('ring',gold,0,-.64,0,.068,.071,.09)
   b.orb(gold,0,-.742,0,.191,.182,.191)
   b.pole(0xc27b16,0,-.751,0,.201,.017)
   for(let j=0;j<8;j++)b.orb(0x613314,.074*Math.sin(j*Math.PI/4),-.79,.074*Math.cos(j*Math.PI/4),.029)
 })
 return (t,hit,q,still)=>{
   pivot.rotation.z=hit?-.51*bump(q,1.04,1.32,1.45,2.38):still?0:.12*Math.sin(t*3)
   bow.rotation.y=.68+(still?0:.19*Math.sin(t*2))
 }
}

export function life(scene,models,raccoons){
 prepareCast(models)
 const guard=animal(scene,'guard',.582),friend=welcome(scene)
 const {caleb:baker,grill}=barbecue(scene)
 const b=new Batch()
 b.pole(0xc45938,.8,.301,25.7,.712,.6).pole(0xd67952,.8,.101,25.7,.796,.174)
 for(let [x,z] of [[-3,32.2],[3.6,29.7]]){
  b.pole(wood,x,.171,z,.723,.343).pole(tan,x,.299,z,.804,.099)
  if(x<0)b.orb(blue,x,.42,z,.437)
  else for(let i=0;i<5;i++)b.shape('cone',gold,x+.171*Math.sin(i*1.257),.509+.171*Math.cos(i*1.257),z,.23,.29,.18,0,0,-1.257*i)
 }
 for(let i=0;i<11;i++){
   let x=-5.6+i*.926,z=30.85-.15*i+(i%2)*.27
   b.orb(ivory,x,.038,z,.184,.018,.218)
   for(let j=-1;j<=1;j++)b.orb(ivory,x+.14-.043*Math.abs(j),.04,z+.072*j,.053,.02,.06)
 }
 scene.add(b.mesh())
 const bow=build(scene,1.66,.16,26.38,a=>{
   for(let k of [-1,1]){
     a.orb(blue,.129*k,.02,0,.278,.195,.111,0,0,.31*k)
     a.bar(blue,[0,0,0],[k*.132,-.151,.023],.077)
   }
   a.orb(aqua,0,0,0,.126)
 },.82)
 const button=build(scene,12.52,.766,25.21,a=>a.box(blue,0,0,0,.5,.066,.132).orb(aqua,0,.053,0,.17))
 const robot=roundVacuum(scene)
 const mirror=animal(scene,'cat',.64);mirror.position.set(14.21,.059,23.13);mirror.rotation.y=-1.57
 const patch=build(scene,-4,.017,18,b=>b.orb(wood,0,0,0,1.12,.15,.84).orb(tan,0,.06,0,.57,.12,.34))
 const lid=build(scene,13,.072,28,b=>b.pole(0xaabbcc,0,0,0,.46,.062).pole(gold,0,.04,0,.32,.04))
 const music=build(scene,14,.64,24.86,b=>b.pole(leaf,0,0,0,.15,.427).orb(leaf,0,.166,0,.149).orb(leaf,.03,-.191,0,.19).orb(gold,0,.298,0,.052))
 const bedToy=build(scene,4,.24,26,rope)
 const ribbon=ribbonToy(scene)
 const branch=district(scene,raccoons)
 // Walk around the hedge on the dry side. Parameterize by travelled distance
 // to drive a stride of the same length at every frame rate.
 const lane=[[12.86,21],[15.34,17.52],[18.44,16.59],[19.23,12.63],[19.21,9.43],[22.41,8.61]]
 const stops=[0]
 for(let i=1;i<lane.length;i++)stops.push(stops.at(-1)+Math.hypot(lane[i][0]-lane[i-1][0],lane[i][1]-lane[i-1][1]))
 let current=-1,elapsed=0,path,last
 return {step(g,t,id,q,actor){
  prepareCast(models,g);let {s,lead:p}=g,f=s.flags,day=s.time
  if(current!==day){current=day;elapsed=t}
  guard.position.set(...(f.trust?[19.18,.035,9.46]:[.8,.614,25.7]))
  guard.visible=range(p,guard.position)<13||id==='tiny'
  // One eager pounce, a smaller answering bounce, then turn to the dropped bow.
  let jump=null
  if(id==='tiny'){
    if(q>=.09&&q<.99)jump={u:(q-.09)/.9,height:.262}
    if(q>=1.32&&q<2.06)jump={u:(q-1.32)/.74,height:.177}
  }
  // Turn towards the dropped bow in the air. Keep the stance fixed on landing.
  const lookBow=id==='tiny'?ease(1.403,1.836,q):Number(!!f.tiny)
  const turnBow=id==='tiny'?ease(1.4976,1.8824,q):Number(!!f.tiny)
  guard.rotation.y=f.trust?2.21:3.134-2.023*turnBow
  guard.act(t,0,-.15+.146*Math.sin(t*2)-.19*lookBow,.04+.372*lookBow,jump)
  // A loose ribbon sits on the rim until the first landing knocks it off.
  bow.visible=!!f.flap&&!f.bluebow
  const n=id==='tiny'?clamp((q-.789)/.661):f.tiny?1:0
  bow.scale.setScalar(.56+.24*n)
  bow.position.set(1.071+.589*n,.679-.523*n+.121*Math.sin(Math.PI*n),25.789+.591*n)
  bow.rotation.set(-1.16*(1-n),1.04-.81*n,Math.PI*2*n)
  button.visible=!f.cushion
  const destination=f.basket?stops[5]:f.carry?stops[4]:f.lead?stops[2]:f.porch?stops[1]:0
  if(path==null||path>destination||t<last||t-last>1)path=destination
  const moving=path<destination,dt=Math.max(0,t-last||0)
  if(moving)path=Math.min(destination,path+dt*1.96)
  last=t
  let j=Math.max(1,stops.findIndex(a=>a>=path)),[x,z]=lane[j-1],[ex,ez]=lane[j]
  const along=(path-stops[j-1])/(stops[j]-stops[j-1])
  friend.position.set(mix(x,ex,along),.039,mix(z,ez,along))
  let facing=moving?Math.atan2(ex-x,ez-z):f.basket?-1.74:f.porch?2.4:Math.PI
  if(!id&&!moving&&!f.basket&&range(p,friend.position)<4.85)facing=bearing(friend.position,p)
  friend.rotation.y+=wrap(facing-friend.rotation.y)*(dt?1-Math.exp(-9*dt):1)
  let stride=moving?path:null
  if(id==='wave'||id==='porch'){
    const u=id==='wave'?0:ease(2.31,4.78,q)
    friend.position.set(12.86+2.48*u,.038,21-3.48*u)
    friend.rotation.y=id==='wave'?3.62:1.89;stride=u>0&&u<1?2.68*u:null
  }
  if(id==='lead'){
    const u=ease(.74,4.98,q)
    friend.position.set(15.39+3.05*u,.038,17.52-.934*u)
    friend.rotation.y=1.86;stride=u>0&&u<1?3.19*u:null
  }
  if(id==='basket'){
    friend.position.set(22.22,.039,8.44)
    friend.rotation.y=-1.97;stride=null
  }
  friend.visible=id?['basket','lead','wave'].includes(id)||id==='porch'&&q>=2.34:range(p,friend.position)<14
  const a=actor[p.i],head=models[p.i].meta.head
  const target={x:p.x+Math.sin(p.yaw)*head[2]*a.scale,y:p.y+head[1]*a.scale,z:p.z+Math.cos(p.yaw)*head[2]*a.scale}
  friend.act(t,stride,target,dt,id,q,f.basket?ease(stops[5]-.49,stops[5],path):0,g.pref.motion)
  if(!id&&friend.visible&&!moving&&!p.gait&&!p.flight&&!g.rest&&!a.tumble&&range(p,friend.position)<2.3){
    a.turn=clamp(wrap(bearing(p,friend.position)-p.yaw),-.73,.73)
    a.nod=-.24;a.tail=.56
  }
  grill.visible=range(p,grillSpot)<20||id==='mud'||id==='awning'
  baker.visible=id?id==='mud'||id==='awning':range(p,bakerSpot)<14
  baker.act(t,null,id==='mud'?ease(.31,1.48,q):f.mud&&!f.evening?.78:0,range(p,bakerSpot)<4)
  robot(id==='robot'?actor.find(a=>a.riding):null,q)
  mirror.visible=id==='mirror';mirror.act(t,0,.07,-.12);mirror.rotation.z=.15*Math.sin(q*3)
  patch.visible=!f.dig||id==='dig';lid.visible=!f.lid;lid.rotation.z=.23*Math.sin(t*2)
  music.rotation.z=.26*Math.sin(t*3);music.scale.setScalar(f.pickle?1.15+.16*Math.sin(6*t):1)
  const spot=s.bed?returnedRope:by.toy
  bedToy.visible=!s.toy;bedToy.position.set(spot.x,s.bed?.39:.239,spot.z)
  ribbon(t,id==='prism',q,g.pref.motion)

  branch(g,t,id,q,actor)
 }}
}
