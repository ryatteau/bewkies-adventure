import {outdoors} from './outdoors.js'
import {resolution,spring,notice,passingCloud,hollow} from './ramble.js'
import {rockView} from './rockView.js'
import {cabinRoom} from './cabinRoom.js'
import {cabinAct} from './cabinAct.js'
import * as T from './vendor/three.module.min.js'
import {rapidsView,loadLouie} from './rapidsView.js'
import {porcupine,observe} from './porcupine.js'
import {burrow} from './forest.js'
import {world} from './rescueWorld.js'
import {rescuePets} from './rescuePets.js'
import {sequence,still,noseDistance} from './rescueCinema.js'
import {homeProps,homeSpots,bearing,distance,wrap,byId} from './rescueTrail.js'

// Clue centre and eye position. Keep ground details in view when the lead stops.
const views={
 collar:[0,.12,4.77,2.05,2.07,4.54],fork:[-2,.07,7,-1.92,3.23,5.89],
 scent:[-4.41,.31,9.32,-3.19,1.38,7.01],bark:[-5.36,.66,12,-4.75,1.32,9.95],
 camp:[-2,1.01,21,-6,4.3,16.64],pack:[-4.72,.42,18.12,-3.65,1.21,16.26],
 zip:[-1.71,.6,20.27,-1.29,1.56,17.56],toy:[2,.26,23.46,3.1,1.73,21.49],
 log:[5,.4,26.45,7.49,1.75,24.54],roll:[5,.43,27.48,7.49,1.75,25.54],
 board:[3,.12,29.79,3,3.11,27.61],mend:[.2,.17,31.87,3.2,3.5,29.41],
 boat:[4.74,.15,38.52,5.74,2.88,40.78],mud:[1.4,.1,40.58,1.28,2.01,39.24],
 trail:[-1.48,.08,41.92,-1.48,2.14,41.25],listen:[-4,.53,42.53,-5,1.57,40.14],
 hollow:[-6,.76,45.67,-6.88,1.7,42.52],tunnel:[-6,.76,45.67,-6.88,1.7,42.52],
 glow:[-4,.74,49,-2,1.65,46.77],dry:[-.65,.21,51.41,-.69,2.94,49.44],
 whimper:[3.51,.56,54.2,4.24,2.86,49.55],calm:[4.21,.43,54.62,5.05,1.83,51.49],
 offer:[4.78,.42,54.92,5.7,1.65,52.37],friend:[4.63,.46,54.83,5.93,1.41,52.52],
 family:[.29,.54,64.11,3.48,2.11,62.97],
 dress:[-4,.79,-20.47,-2.54,1.93,-23.81],toys:[4,.64,-20.47,2.64,1.93,-23.81],
 hunt:[-4,.92,-27.29,-2.54,2.18,-23.6],books:[4,.82,-27.29,2.54,2.18,-23.6],
 cuddle:[0,.49,-20,2.14,1.83,-22.62]
}
function paw(){
 const group=new T.Group(),mat=new T.MeshBasicMaterial({color:0xffc134})
 for(const [x,z,r] of [[0,-.05,.102],[-.126,.032,.046],[.126,.032,.046],[-.05,.1,.05],[.05,.1,.05]]){
  const toe=new T.Mesh(new T.SphereGeometry(r,10,6),mat)
  toe.position.set(x,0,z);toe.scale.y=.32;group.add(toe)
 }
 return group
}
export async function view(canvas){
 const ren=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.055,150)
 const updateWorld=world(scene),cairn=rockView(scene)
 const [cast,visitor,louie]=await Promise.all([rescuePets(scene),porcupine(scene),loadLouie()])
 // Make the chooser portraits from the same live rigs and coats as the trail.
 const portraits=new T.Scene()
 portraits.background=new T.Color(0xffedbe)
 const light=new T.DirectionalLight(0xfff6db,2.4)
 light.position.set(-3,4,4)
 portraits.add(light,new T.HemisphereLight(0xffffee,0xffddbc,2.1))
 ren.setSize(192,192,false)
 cast.update({t:.45,actors:cast.models.map(()=>({x:0,z:0,action:'idle',distance:0,gait:0,nod:-.06}))})
 for(const [i,model] of cast.models.entries()){
  const {actor,meta}=model,scale=actor.scale.x
  const r=[.4,.329,.329,.37][i]*scale,h=meta.head[1]*scale
  const cam=new T.OrthographicCamera(-r,r,r,-r,.05,6)
  cam.position.set(.24,h+.08,3);cam.lookAt(0,h,meta.head[2]*scale)
  portraits.add(actor);ren.render(portraits,cam)
  model.icon=document.createElement('canvas')
  model.icon.width=model.icon.height=192
  model.icon.getContext('2d').drawImage(canvas,0,0)
  scene.add(actor);actor.visible=false
 }
 const paws=Array.from({length:13},()=>paw())
 const guide=new T.Group()
 const bead=new T.SphereGeometry(.04,10,8)
 const ivory=new T.MeshBasicMaterial({color:0xfffbe0}),gold=new T.MeshBasicMaterial({color:0xffb424})
 for(let i=0;i<26;i++)guide.add(new T.Mesh(bead,i%3?ivory:gold))
 scene.add(guide)
 const marker=new T.Mesh(new T.TorusGeometry(.49,.037,8,48),new T.MeshBasicMaterial({color:0xffcd47}))
 marker.rotation.x=Math.PI/2;scene.add(marker,...paws)
 const eye=new T.Vector3(),aim=new T.Vector3(),ray=new T.Vector3()
 const wildlife=outdoors(scene,hollow),quality=resolution(),focusPoint=new T.Vector3()
 let shadowAge=0
 let route=[],lastGoal,puppy,lastCut,lastTime=0
 function gameplay(g,dt){
  const {p,act,home,s}=g,actors=[],goal=g.goal
  const play=g.fetching
  if(play){
    actors[g.pet]={...p,action:play.action,u:play.u,nod:play.nod,tilt:play.tilt,bow:play.bow}
    // Keep the thrower's hand and the landing zone in the same frame.
    const wide=camera.aspect>1.2
    const throwing=play.holder||play.phase==='chase'
    const focus=throwing?play.target.x:play.phase==='ready'?0:p.x
    const pan=focus*.53
    eye.set(0,2.52,-30.25);aim.set(pan,.73,-24)
    if(!wide){
      eye.x=Math.max(0,1-camera.aspect)*2.5
      eye.z-=Math.max(0,1-camera.aspect)*4
      camera.fov=Math.min(88,49+42*(1.2-camera.aspect))
      camera.updateProjectionMatrix()
    }
    if(play.holder){
      marker.visible=true;marker.position.set(play.target.x,.044,play.target.z)
      guide.visible=true
      guide.children.forEach((m,i)=>{
        const u=(i+1)/(guide.children.length+1),q=play.point(u)
        m.position.set(q.x,q.y+.125,q.z)
        m.scale.setScalar((.62+.67*u)*(i%3?1:1.3))
      })
    }
    return actors
  }
  actors[g.pet]={...p,action:act?.id==='camp'?'jump':act?.action||(p.gait>.13?'run':'idle'),u:act?act.t/act.duration:1}
  const underCanvas=g.canopyOpen&&Math.abs(p.x)<.89&&Math.abs(p.z-21)<1.24
  const inLog=!home&&Math.abs(p.x+6)<.57&&Math.abs(p.z-46.51)<1.85
  if((underCanvas||inLog)&&!act)actors[g.pet].action='crawl'
  if(home){
   let slot=0
   for(let i=0;i<4;i++)if(i!==g.pet){
    const x=[-2.3,2.3,0][slot++],z=x?-22.8:-19.6
    const angle=bearing({x,z},p),shift=Math.max(0,1.1-g.dist(x,z))
    actors[i]=still(x-shift*Math.sin(angle),z-shift*Math.cos(angle),angle,'sit')
   }
   if(g.base.earned.includes('medal'))actors[4]={...still(-2,-20,2,'wag'),collar:true}
  }else if(s.index>=byId.whimper){
   if(s.index<byId.escort){
    const q=act?.id==='friend'?act.t/act.duration:0
    const target={x:5.39,z:55}
    const a=bearing(target,p),d=Math.max(0,distance(target,p)-noseDistance[g.pet])*q
    actors[4]=still(target.x+d*Math.sin(a),target.z+d*Math.cos(a),a,q?'nuzzle':'sit',q||1)
    puppy=null
   }else{
    if(!puppy||distance(puppy,p)>5)puppy=still(p.x-1.2,p.z-.5)
    const alongside=g.ready&&!g.nav&&p.gait<.21||!!act
    const a=bearing(puppy,p),d=alongside?0:Math.min(4*dt,Math.max(0,distance(puppy,p)-1.18))
    puppy.yaw+=wrap(a-puppy.yaw)*Math.min(1,dt*7)
    puppy.x+=Math.sin(a)*d;puppy.z+=Math.cos(a)*d;puppy.distance+=d;puppy.gait=d/(4*dt||1)
    if(alongside){
      const side=s.index===byId.family?.95:-1.04
      const ease=1-Math.exp(-dt*12)
      const step=Math.hypot(p.x+side-puppy.x,p.z+.45-puppy.z)*ease
      puppy.distance+=step;puppy.gait=Math.min(1,step/(4*dt||1))
      puppy.x+=(p.x+side-puppy.x)*ease
      puppy.z+=(p.z+.45-puppy.z)*ease
      const face=bearing(puppy,s.index===byId.family?{x:.2,z:65}:p)
      puppy.yaw+=wrap(face-puppy.yaw)*ease
    }
    puppy.y=g.floor(puppy.x,puppy.z)
    puppy.collar=s.index>=byId.family||act?.id==='tag'&&act.t/act.duration>=.85;actors[4]=puppy
    if(s.index>=byId.call)actors[6]=still(.2,65,bearing({x:.2,z:65},p),'wag')
    if(act?.id==='call'){
      const lift=at=>-.22*Math.exp(-(((act.t-at)/.21)**2))
      actors[g.pet].nod=lift(.48)
      actors[g.pet].tilt=-.18*Math.exp(-(((act.t-1.56)/.33)**2))
      actors[6].nod=lift(1.52)
      puppy.yaw=bearing(puppy,actors[6])
      puppy.nod=lift(2.27)
    }else puppy.nod=0
   }
  }
  if(goal&&g.s.guide&&!act){
   const key=goal.id+':'+Math.round(p.x*2)+':'+Math.round(p.z*2)
   if(key!==lastGoal){
    route=g.ready?[]:g.path(goal,.68);lastGoal=key
   }
   if(!home){
    marker.visible=true;marker.position.set(goal.x,g.up?p.y+.06:.073,g.passageExit??goal.z)
   }
   for(let j=0;j<paws.length;j++){
    const n=route[j+1]
    if(!n||g.ready)break
    const m=paws[j];m.visible=true;m.position.set(n.x+(j%2?.09:-.09),g.floor(n.x,n.z)+.105,n.z)
    m.rotation.y=bearing(route[j],n)
   }
  }
  if(home)homeSpots.forEach(([, ,x,z],i)=>{
    const m=paws[i];m.visible=true;m.position.set(x,.12,z)
  })
  const close=act?.id==='cuddle',yaw=g.yaw+(close?Math.PI:0)
  const elev=.47+g.pitch,reach=close?2.45:camera.aspect<1?5.6:4.52
  aim.set(p.x,p.y*.64+.62,p.z)
  ray.set(-Math.sin(yaw)*Math.cos(elev),Math.sin(elev),-Math.cos(yaw)*Math.cos(elev))
  let r=reach
  for(const w of home?homeProps:g.walls){
    if(Math.abs(w.x-p.x)>reach+w.w||Math.abs(w.z-p.z)>reach+w.d)continue
    const a=(w.x-w.w/2-.16-p.x)/(ray.x||1e-9),b=(w.x+w.w/2+.16-p.x)/(ray.x||1e-9)
    const c=(w.z-w.d/2-.16-p.z)/(ray.z||1e-9),d=(w.z+w.d/2+.16-p.z)/(ray.z||1e-9)
    const enter=Math.max(Math.min(a,b),Math.min(c,d))
    if(enter>.45&&enter<r&&enter<Math.min(Math.max(a,b),Math.max(c,d))&&aim.y+ray.y*enter<w.h+.2)r=enter
  }
  eye.copy(aim).addScaledVector(ray,Math.max(1.25,r))
  eye.y=Math.max(eye.y,Math.abs(p.x+6)<1.8&&p.z>44&&p.z<50?3.65:1.43)
  aim.z+=Math.cos(yaw)*(close?0:.78);aim.x+=Math.sin(yaw)*(close?0:.78)
  // Keep the camera on the pet’s side of the cloth instead of hiding the tent.
  if(!home&&Math.abs(p.x)<3.8&&Math.abs(p.z-21)<5){
   if(underCanvas){
    // Look through the open ends instead of swinging into the roof or side walls.
    const sign=Math.cos(yaw)>=0?1:-1
    eye.set(p.x*.46,.94,p.z-sign*3.18)
    aim.set(p.x,.45,p.z+sign*.37)
   }else if(p.z>=21.72&&eye.z<21.86){
    eye.z=21.86;eye.y=Math.max(eye.y,3.22)
   }else if(p.z<=20.28&&eye.z>20.14){
    eye.z=20.14;eye.y=Math.max(eye.y,3.22)
   }
  }
  if(inLog){
    const sign=Math.cos(yaw)>=0?1:-1
    eye.set(-6,.78,p.z-sign*3.55)
    aim.set(p.x,.46,p.z+sign*.26)
  }
  const question=g.panel==='choice'
  const find=!act&&!question&&g.find
  if(act||question||!inLog&&!underCanvas&&(g.ready||find)&&!g.lookFree&&!g.nav&&p.gait<.21){
   const focus=find?{x:find[1],z:find[2]}:null
   const id=act?.id||goal?.id
   let shot=views[id]
   if(id==='call')shot=[1.85,.52,61.64,5.65,2.15,56.9]
   if(['escort','tag'].includes(id))shot=[p.x-.5,.4,p.z+.25,p.x-.6,1.93,p.z-2.49]
   if(focus){
    const a=bearing(p,focus)+Math.PI/2
    shot=[focus.x,.24,focus.z,focus.x+1.86*Math.sin(a),1.91,focus.z+1.86*Math.cos(a)]
   }
   if(shot){
    marker.visible=false
    aim.fromArray(shot);eye.fromArray(shot,3)
    // Stage the sniff beside the pocket so even the tallest ears clear the blue pull.
    if(id==='pack'&&!focus){
      const d=noseDistance[g.pet]-[.22,.12,.1,.22][g.pet]
      Object.assign(actors[g.pet],{x:-4.75-d*.78,z:18.12-d*.626,yaw:.895})
    }
    // A backwards dolly runs through trees on phones. Keep the sightline clear.
    if(camera.aspect<1.2){
      camera.fov=2*Math.atan(Math.tan(49*Math.PI/360)*1.2/camera.aspect)*180/Math.PI
      camera.updateProjectionMatrix()
    }
   }
  }
  if(g.byBed||act?.id==='nap'){
    const nap=act?.id==='nap',t=nap?act.t:0,q=Math.min(1,t/1.8)
    const settle=Math.max(0,Math.min(1,(t-1.65)/.96))
    const push=nap&&!s.less?Math.min(1,t/4):0
    eye.set(-4.63-.32*push,nap?.91:.93,nap?23.06+push*1.77:21.75)
    aim.set(-4.63,.45,26.24)
    if(nap){
      marker.visible=false;paws.forEach(m=>m.visible=false)
      const z=p.z+((g.pet===3?26.46:26.30)-p.z)*q
      const curl=Math.min(1,Math.max(0,(t-2.3)*1.4),Math.max(0,(7.4-t)*1.7))
      actors[g.pet]={...p,x:p.x+(-4.63-p.x)*q-[.25,.25,.25,.31][g.pet]*curl,z,y:g.floor(-4.63,z)+[.039,.027,.027,-.023][g.pet]*curl,
        curl,nod:-curl*.19,turn:curl*.32,
        yaw:(p.z>26.63?Math.PI:Math.PI*settle),gait:q<1?.45:0,distance:p.distance+q*Math.abs(p.z-26.63),
        action:t<1.8?'run':t<2.72?'sit':t<7.1?'sleep':'wag',u:q}
      if(actors[4])actors[4]=still(-5.39,24.23,.43,'sit')
    }
  }
  if(act?.id==='tunnel'||act?.id==='crawl'){
   const log=act.id==='tunnel'
   eye.set(log?-6:0,log?.72:.82,log?42.8:camera.aspect<1?15.1:17.34)
   aim.set(log?-6:0,log?.48:.68,log?46.8:21.2)
  }
  return actors
 }
 let ride
 let room,inside,perform
 function draw(g){
  const watch=g.panel==='porcupine'
  const {t,s:{low,less},film}=g,dt=Math.min(.1,t-lastTime);lastTime=t
  const question=watch||g.panel==='choice'
  const w=innerWidth,h=film?Math.min(innerHeight,w/1.5):question?
    Math.max(innerHeight*.42,document.getElementById('card').getBoundingClientRect().top+18):innerHeight
  canvas.style.bottom=question?'auto':''
  const mobile=Math.min(w,innerHeight)<600||matchMedia('(pointer:coarse)').matches
  const scale=Math.min(devicePixelRatio,Math.sqrt((low?480000:mobile?850000:1280000)/(w*h)))*quality(dt,mobile)
  ren.shadowMap.autoUpdate=!mobile||!!(film||g.cabin||g.river||g.rocks)
  if(!ren.shadowMap.autoUpdate)ren.shadowMap.needsUpdate=question||!!g.panel||shadowAge++%3===0
  const W=Math.floor(w*scale),H=Math.floor(h*scale)
  if(canvas.width!==W||canvas.height!==H){
   ren.setSize(W,H,false);canvas.style.height=h+'px'
  }
  camera.aspect=w/h;camera.fov=film?45:49;camera.updateProjectionMatrix()
  if(g.cabin){
    if(!room){
      inside=new T.Scene()
      room=cabinRoom(inside)
      perform=cabinAct(cast)
      for(const model of cast.models)inside.add(model.actor)
    }
    perform(g,dt,t)
    g.cabin.tv.paint(room.screen,camera,false)
    room.update(camera,g,dt,t,w/h)
    ren.render(inside,camera)
    g.cabin.tv.paint(room.screen,camera,true)
    lastCut='cabin'
    return
  }
  if(room){
    for(const model of cast.models)scene.add(model.actor)
    room.dispose()
    inside=room=perform=null
  }
  if(g.river){
    ride??=rapidsView(ren,cast,louie)
    ride(g,w/h);lastCut='river'
    return
  }
  guide.visible=false;marker.visible=false;paws.forEach(m=>m.visible=false)
  let actors
  if(g.rocks)actors=cairn.pose(g,eye,aim,camera)
  else if(watch){
   actors=[]
   observe(g.angle,eye,aim,camera.aspect)
  }else if(film){
   const shot=sequence(film);actors=shot.actors;eye.fromArray(shot.eye);aim.fromArray(shot.aim)
  }else actors=gameplay(g,dt)
  g.gear.forEach((equip,i)=>{if(actors[i])actors[i].equip=equip})
  const clock=watch?g.watchTime:t
  visitor(clock,!g.home&&!film&&g.dist(burrow.x,burrow.z)<12,low,less,watch)
  const explore=!watch&&!film&&!g.home&&!g.rocks&&!g.fetching
  wildlife(explore,g.p,t,g.s.stars,less,low,g.stage===4||g.stage===5?1:0,(x,z)=>g.floor(x,z),camera.aspect)
  if(!less&&!film&&!g.act&&!g.rocks&&!g.fetching&&!question&&!g.ready&&!g.find){
    actors.forEach((a,i)=>{if(a&&['idle','sit','wag'].includes(a.action)){
      actors[i]={...a}
      notice(actors[i],actors,hollow,g.home?15:g.s.stars,t,i)
    }})
  }
  cast.update({t,actors,low,less})
  updateWorld(watch?{p:burrow,stage:0,base:g.base,s:{index:2}}:g,clock,low,less,actors,g.fetching?.grip?cast.mouth(g.pet):null)
  cairn.display(g)
  const cut=watch?'watch':g.fetching?'fetch':film||(g.act?.id==='crawl'?'crawl':g.home)
  const snap=question||film||lastCut!==cut||less||dt<=0
  const follow=g.act||g.rocks||g.fetching?1-Math.exp(-dt*15):
    spring(dt,camera.position.distanceTo(aim),eye.distanceTo(aim))
  camera.position.lerp(eye,snap?1:follow)
  focusPoint.lerp(aim,snap||g.rocks?1:1-Math.exp(-dt*13))
  lastCut=cut;camera.lookAt(focusPoint);ren.render(scene,camera)
  if(g.rocks)cairn.targets(g.rocks,camera)
 }
 return {draw,ren,camera,models:cast.models}
}
