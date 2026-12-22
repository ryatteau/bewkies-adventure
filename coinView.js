import * as T from './vendor/three.module.min.js'
import {Batch,at,ivory,gold,navy} from './scenery.js'
import {roadster} from './roadster.js'
import {height,beds} from './coinRun.js'
import {garden,token} from './coinGarden.js'
import {shadow} from './pets.js'
import {squirrel} from './squirrel.js'
import {ease,clamp,mix,bump} from './roster.js'
const v=(...a)=>new T.Vector3(...a)
export function rallyView(models){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.042,84)
 const light=at(new T.DirectionalLight(0xffedcd,2.29),-8,13,6,scene)
 scene.add(light,new T.HemisphereLight(0xfff9f4,0xe4cba1,1.95))
 scene.background=new T.Color(0x84ccef);scene.fog=new T.FogExp2(0xffeac5,.023)
 const update=garden(scene),cars=models.map((p,i)=>roadster(i,p))
 const coins=[],base=token(),shade=shadow(.89,.64,.65)
 const nut=squirrel(),tin=new Batch().pole(0x469992,0,0,0,.404,.458).pole(ivory,0,.21,0,.424,.045).pole(gold,0,.237,0,.38,.015).mesh()
 const flag=new Batch().pole(0x70442c,0,.373,0,.033,.79)
 for(let i=0;i<5;i++)flag.box(i%2?ivory:0xd94626,.205,.421+i*.07,0,.415,.071,.025)
 const towel=flag.mesh(),prize=base.clone()
 scene.add(...cars,nut,tin,towel,prize)
 const flash=new Batch()
 for(let j=0;j<8;j++)flash.shape('bloom',j%2?ivory:gold,.56*Math.sin(j*2.4),j*.13,.56*Math.cos(j*2.4),.103,.228,.103)
 const spark=flash.mesh(),sparks=[spark,spark.clone(),spark.clone()]
 const guide=Array.from({length:8},()=>new Batch().orb(0x39fff0,0,0,0,.29,.163,.29).mesh())
 const wake=Array.from({length:14},()=>new Batch().orb(0xa1eef8,0,0,0,.137,.17,.224).mesh())
 scene.add(...guide,...wake,...sparks)
 let yaw,prior,track
 function draw(ctx,g,ren,dt){
  const q=g.rally,c=q.cars[0],{id,x,z}=c,phase=q.phase,time=q.time
  const invite=phase==='invite',board=phase==='board',award=phase==='prize',home=phase==='return'
  const display=invite||award||home,sceneTime=board?time:invite?3.77:home?5.4-time:5.4
  const seat=home?1-ease(.08,1.21,time):ease(1.64,3.08,sceneTime)
  const t=q.elapsed+(phase==='drive'?0:time),low=g.pref.low,still=g.pref.motion
  const {width:w,height:h}=ctx.canvas,port=w<h
  const a=display?-18:x,b=display?13:z,ground=height(a,b)
  update(t,low,q.pads)
  for(const car of cars)car.visible=false
  for(const o of q.cars){
    const car=cars[o.id],lead=o===c
    car.visible=lead||!display&&sceneTime>3.23
    if(!car.visible)continue
    const parked=lead&&display
    const u=parked?a:o.x,l=parked?b:o.z+(lead?0:(o.plan===3?1.27:2.71)*(1-ease(3.23,4.79,sceneTime)))
    const angle=parked?Math.PI:o.yaw
    const slope=(height(u+.57*Math.sin(angle),l+.57*Math.cos(angle))-height(u-.57*Math.sin(angle),l-.57*Math.cos(angle)))/1.14
    car.position.set(u,.04+height(u,l)+(still?0:.009*Math.sin(o.travel*7)),l)
    car.rotation.set(-slope,angle,still?0:o.turn*.038,'YXZ')
    car.pose(t,parked?{turn:0,speed:0,travel:0}:o,g.s.hubcap&&(!award||time>1.12),lead?seat:1,still,lead&&(display||board)?.37*(1-ease(3.5,4.5,sceneTime))+.2:0,
      board&&lead?bump(time,.61,1.31,1.56,1.88):0)
    car.fur.visible=lead||!low&&Math.hypot(a-u,b-l)<12
  }
  let n=0
  if(!display)for(const coin of q.coins){
    if(coin.wait||Math.hypot(coin.x-x,coin.z-z)>(low?22:34))continue
    if(!coins[n]){
      const mesh=base.clone(),contact=shade.clone()
      scene.add(mesh,contact);coins.push({mesh,contact})
    }
    const {mesh,contact}=coins[n++],y=height(coin.x,coin.z)
    mesh.visible=contact.visible=true
    mesh.position.set(coin.x,y+.725+(still?0:.068*Math.sin(t*4+coin.x))+(coin.lock>0?.46*Math.sin(coin.lock*7):0),coin.z)
    mesh.rotation.y=still?.52:t*2.76+coin.x*.31+coin.z*.22
    contact.position.set(coin.x,y+.071,coin.z)
  }
  for(;n<coins.length;n++)coins[n].mesh.visible=coins[n].contact.visible=false
  sparks.forEach((m,i)=>{
    const f=q.fx[i];m.visible=!!f&&!still
    if(f){const k=f.to?f.t/.42:0;m.position.set(mix(f.x,x,k),ground+.46+f.t*2,mix(f.z,z,k));m.scale.setScalar(1-f.t*2)}
  })
  guide.forEach((m,i)=>{
   const k=(i+1)/9;m.visible=!!(c.skill&&id===3&&c.trail&&!display)
   if(m.visible){const u=mix(x,c.trail.x,k),l=mix(z,c.trail.z,k);m.position.set(u,height(u,l)+.21,l)}
  })
  wake.forEach((m,i)=>{
   m.visible=!!c.wet&&!display&&Math.abs(c.speed)>1&&(!low||i<6)
   if(m.visible){
    const f=(i/14+t*2)%1
    m.position.set((i%2?1:-1)*(.61+.32*f),.08+.27*Math.sin(Math.PI*f),-.5-f*1.6).applyAxisAngle(v(0,1,0),c.yaw).add(cars[id].position)
   }
  })
  const dash=q.dash&&q.clock>10&&!display
  nut.visible=!!dash||board||award||phase==='count'||phase==='drive'&&q.elapsed<1.5
  nut.scale.setScalar(dash?2:1.38)
  nut.position.set(dash?-16+6.7*(15-q.clock):award?-19.13:board?-20.17:-20.47,dash?1.53:.045, dash?-18.71:award?12.58:board?12.04:9.45)
  nut.rotation.y=dash?Math.PI/2:award?1.82-ease(2.35,3.13,time)*4.07:board?1.03:.54
  nut.pose(t,dash?'run':award&&time>2.1&&time<2.64?'leap':award&&time<1.34||board&&time<1?'gather':'perch',
    award?.22*Math.sin(time*7):0,award?time>2.1?clamp((time-2.1)*1.9):1-ease(.08,1.11,time):.4,0,false,award?bump(time,1.36,1.53,1.96,2.11):0)
  if(award)nut.position.y+=.52*Math.sin(Math.PI*clamp((time-2.1)*1.9))
  towel.visible=phase==='count'||phase==='drive'&&q.elapsed<1.5||board&&time>3.62
  towel.position.copy(nut.position).add(v(.09,.36,.18));towel.rotation.z=.74*Math.sin(t*8)
  tin.visible=board&&time<3.64||!!dash;tin.position.copy(nut.position).add(v(.186,.28,.28));tin.rotation.z=board?-.19*Math.sin(24*time)*(1-ease(0,.6,time))-1.56*ease(.12,.7,time):.21*Math.sin(t*20)
  prize.visible=board&&time<2.4||award&&time<1.12
  prize.scale.setScalar(award?.34:.3)
  prize.position.set(award?-18.91+time*.18:-19.65+1.44*ease(.38,1.15,time)-.97*ease(1.23,1.74,time),award?.43-.16*time:.173,12.49)
  prize.rotation.set(0,award?1.57:0,award?0:-time*6)
  const close=display?1:board?1-ease(3.56,5.35,time):0
  if(prior!==q||track!==phase||!dt)yaw=display?Math.PI:c.yaw
  if(!q.paused&&!display)yaw+=Math.atan2(Math.sin(c.yaw-yaw),Math.cos(c.yaw-yaw))*(1-Math.exp(-dt*10))
  prior=q;track=phase
  const angle=yaw-c.turn*.16
  const back=port?4.74:3.86
  const eye=v(a-back*Math.sin(yaw),ground+2.13+(port?.64:0),b-back*Math.cos(yaw))
  const aim=v(a+2.61*Math.sin(angle),ground+.61,b+2.61*Math.cos(angle))
  // Pull up over a bed or wall instead of putting foliage or the roof between us and the wheel.
  if(beds.some(([u,l])=>Math.hypot(eye.x-u,eye.z-l)<3.73)||Math.abs(eye.x)>22||Math.abs(eye.z)>18){
    eye.y+=1.16
    eye.x=mix(eye.x,a,.21);eye.z=mix(eye.z,b,.21)
  }
  const offset=invite?port?1.76:1.34:port?1.53:1
  const front=v(a-(award?2.5:2.47)*offset,(award?1.06:1.47)*offset,b-(award?1.93:2.53)*offset)
  const focus=v(a-(board?1-seat:award||home?.56:0),invite?-.23:.65,b)
  if(board&&close>0){
    const r=2.88+offset*.67,spin=.42+.42*ease(1.68,3.2,time)+2.3*(1-close)
    front.set(a-r*Math.sin(spin),1.55+.75*(1-close),b-r*Math.cos(spin))
  }
  cam.position.copy(eye).lerp(front,close);cam.lookAt(aim.lerp(focus,close))
  // The chase view sees over the rear bumper. Cull cars directly between it and the seat.
  if(!close)for(const o of q.cars.slice(1)){
    const dx=o.x-a,dz=o.z-b
    if(dx*Math.sin(yaw)+dz*Math.cos(yaw)<-1.2&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<1.19)cars[o.id].visible=false
  }
  cam.aspect=w/h;cam.fov=port?65:54;cam.updateProjectionMatrix()
  const size=Math.min(1,(low?840:1280)/Math.max(w,h))
  if(ren.domElement.width!==Math.round(w*size)||ren.domElement.height!==Math.round(h*size))ren.setSize(Math.round(w*size),Math.round(h*size),false)
  ren.render(scene,cam);ctx.drawImage(ren.domElement,0,0,w,h)
 }
 return draw
}
