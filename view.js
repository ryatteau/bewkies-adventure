import {sunroomMirror} from './sunroomMirror.js'
import {outdoors} from './outdoors.js'
import {resolution,spring,notice,passingCloud,yards} from './ramble.js'
import {swallowtail} from './swallowtail.js'
import {rallyView} from './coinView.js'
import {parked} from './roadster.js'
import {leave} from './coinQuest.js'
import {crossingView} from './crossingView.js'
import {rollover,rollMouth} from './rollover.js'
import * as T from './vendor/three.module.min.js'
import {shotClock} from './moments.js'
import {swing} from './solids.js'
import {pendulum} from './swing.js'
import {safeCamera,trailMarks} from './lens.js'
import {initWorld,squirrel} from './world.js'
import {trot,runners,jumpPose} from './motion.js'
import {crew,ease,mix,clamp,bump,pulse} from './roster.js'
import {environment,build,ball,rope} from './yards.js'
import {wallAt,high,ground,rampPitch,nearest,route} from './routes.js'
import {by,bearing,wrap,range,places} from './trail.js'
import {porchDog} from './puppy.js'
import {pat} from './actors.js'
import {at,shade} from './scenery.js'
import {loadRaccoons} from './neighbors.js'
import {life} from './wild.js'
import {cinema} from './film.js'
export async function load(){
 const [w,models,plate,raccoons]=await Promise.all([initWorld(),runners(),loadYard(),loadRaccoons(),document.fonts.load('42px Lilita'),document.fonts.load('800 24px Nunito')])
 const {ren}=w,sc=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.035,112)
 sc.fog=new T.FogExp2(0xffefcf,.029)
 const sun=new T.DirectionalLight(0xffe3af,2.15),fill=new T.HemisphereLight(0xfff6e9,0xc1ae90,1.84)
 sc.add(sun,sun.target,fill)
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:68})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536)
 sun.castShadow=true;sun.shadow.normalBias=.032;sun.shadow.bias=-.00024
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false
 let env=environment(sc),anim=life(sc,models,raccoons),otis=porchDog(sc),hand=pat(sc)
 const trailLayer=new T.Group()
 sc.add(trailLayer)
 const glass=sunroomMirror(sc,{exclude:trailLayer})
 glass.register(models)
 const nut=at(squirrel(),0,0,0,sc),red=build(sc,0,0,0,b=>ball(b)),toy=build(sc,0,0,0,rope,.74),tire=pendulum(sc),marks=trailMarks(trailLayer)
 const spin=shade(sc,0,0,.93,.66,.69,.032)
 for(let pet of models){sc.add(pet.actor);pet.skin.castShadow=true}
 let selected=-1,lastDay=-1,camPos=new T.Vector3(),aim=new T.Vector3(),last='',lastShadow='',age=0
 const v=(...a)=>new T.Vector3(...a),vec=q=>v(q.x,q.y,q.z)
 function project(x,y,z){
   let a=v(x,y,z).project(cam);return {x:(1+a.x)*.5,y:(1-a.y)*.5,front:a.z<1&&a.z>0}
 }
 const toyCar=parked(sc),butterfly=swallowtail(sc)
 const wildlife=outdoors(sc,yards),quality=resolution()
 let drawCrossing,drive
 function draw(ctx,g,dt=1/60){
   if(g.rally){
     try{
       drive??=rallyView(models)
       drive(ctx,g,ren,dt);return
     }catch(error){
       console.error(error);leave(g);g.say('The car needs a little tune-up.')
     }
   }
   toyCar.pose(0,{turn:0,travel:0},g.s.hubcap)
   if(g.crossing&&g.crossing.phase!=='enter'){
     drawCrossing??=crossingView(models)
     drawCrossing(ctx,g,ren);last='crossing';return
   }
   if(g.show?.replay)g=Object.assign(Object.create(g),g.show.replay)
   let {s,t,lead:p,pref:opt,scene:id,mode}=g,ft=shotClock(id,g.show?.t||0)
   let canvas=ctx.canvas,W=canvas.width,H=canvas.height
   if(mode==='title'||mode==='crew'){
     let factor=Math.max(W/plate.width,H/plate.height),ih=plate.height*factor,iw=plate.width*factor
     ctx.drawImage(plate,(W-iw)*.5,(H-ih)*.5,iw,ih)
     let portrait=W/H<1.07,i=mode==='crew'&&g.focus<4?g.focus:s.pet
     let dim=ctx.createLinearGradient(0,0,portrait?0:W,portrait?H:0)
     dim.addColorStop(0,'#042c43af');dim.addColorStop(.56,'#14394504');dim.addColorStop(1,portrait?'#0e303fbd':'#ffca4812')
     ctx.fillStyle=dim;ctx.fillRect(0,0,W,H)
     w.paint(ctx,{x:W*(portrait?.5:.705),y:H*(mode==='crew'?.665:portrait?.637:.804),unit:Math.min(H*(portrait?.357:mode==='crew'?.474:.563),W*(portrait?.57:.309)),pitch:.13,t,i,stage:true,reduce:opt.motion,orbit:g.orbit+(opt.motion?0:mode==='crew'?g.age*.44:.16*Math.sin(.8*t))})
     last=mode;return
   }
   let low=opt.low,day=s.time,rain=Math.max(g.weather,opt.motion||day===3||id?0:passingCloud(t))
   const mobile=Math.min(innerWidth,innerHeight)<600||matchMedia('(pointer:coarse)').matches
   const factor=quality(dt,mobile)
   wildlife(!id&&!g.crossing&&!g.huntHome,p,t,s.stars,opt.motion,low,rain,ground,W/H)
   let k=dt>0?1-Math.exp(-dt*1.72):1
   function tint(c,dayColors,rainColor){
    let dest=new T.Color(dayColors[day]);if(rainColor)dest.lerp(new T.Color(rainColor),rain)
    c.lerp(dest,lastDay===-1?1:k)
   }
   tint(env.sky.high,[0x66b9ea,0x489ddb,0x967ba7,0x1e3561],0x557685)
   tint(env.sky.low,[0xfff2d5,0xc4f2ff,0xffab70,0x8992bb],0xb2c9c8)
   sc.fog.color.copy(env.sky.low);sc.fog.density=.028+rain*.011
   tint(fill.color,[0xfff6e9,0xfff8ed,0xffd9ce,0xa6c4ff],0xc7e0e5)
   tint(sun.color,[0xffdf9e,0xffefce,0xffad5e,0xb1ccff],0xf1fafc)
   sun.intensity=mix(sun.intensity,[2.36,2.56,2.1,.88][day]*(1-rain*.68),k)
   fill.intensity=mix(fill.intensity,[1.8,1.74,1.42,1.07][day],k)
   const mid=id==='finish'?{x:0,y:0,z:3}:id==='race'?{x:2,y:0,z:35}:p
   let u=Math.round(mid.x/5)*5,z=Math.round(mid.z/5)*5,key=u+','+z+','+day+low
   if(lastShadow!==key||age++>9&&!low){
    sun.target.position.set(u,0,z);sun.position.set(u-14,[18,24,7,15][day],z+10)
    lastShadow=key;ren.shadowMap.needsUpdate=true;age=0
   }
   sun.castShadow=!low;lastDay=day
   env.step(g,mid,t);marks(g)
   let target=g.goal,actor=g.pack.map((a,i)=>{
     let {gait,idle,walk,age,act}=a,look=target&&g.hint&&a===p&&idle>1
     let near=age<1.39,still=g.rest&&range(a,p)<3,cat=i===1||i===2
     let sleep=still&&g.rest==='sleep',lay=sleep||a!==p&&idle>22+i*3&&i!==3&&range(a,by.robot)>3.2
     let sit=still&&g.rest==='sit'||idle>5+i
     const rest=lay?ease(0,1.12,still?g.age:idle-22-i*3):0
     let sniff=near&&['sniff','dig','scent','dry','leaves','wheel'].includes(act)
     let tap=near&&['bat','feint','chute','dig','leaves'].includes(act),shake=near&&act==='shake'
     const tumble=rollover(a)
     let phase=t*(1.3+i*.33)+i*3
     return {x:a.x,z:a.z,y:a.y+.026,yaw:a.yaw,roll:0,tumble,
       scale:crew[i].stature*(i===3?.884:.96),gait,distance:walk,step:[.91,.85,.841,1.05][i],
       turn:look?clamp(wrap(bearing(a,target)-a.yaw),-.76,.76):shake?.48*Math.sin(age*32):.16*Math.sin(phase)*(1-gait),
       nod:sniff?.56+.096*Math.sin(age*16):near&&act==='look'?-.29:.051*Math.sin(phase*1.5)-.033+.19*(a.land>0),
       tilt:shake?.247*Math.sin(age*27):.06*Math.sin(phase)*(1-gait),ear:near?.13:.029*Math.sin(phase*2),
       tail:cat?.31+.25*gait:i===3?.49:.23,sit:sit?(1-rest)*ease(0,.65,still?g.age:idle-i-5):0,
       sploot:rest,blink:sleep?1:undefined,
       stamp:tap?Math.abs(Math.sin(age*13)):0,frontR:tap?.118*Math.max(0,Math.sin(age*15)):0,
       bow:sniff?.48:0,stop:clamp(a.land*4),perk:near?.11:0}
   })
   for(const a of g.pack){
     const f=a.flight
     if(!f||f.board)continue
     const u=f.phase,pose=actor[a.i]
     pose.jump=jumpPose(u,a.i===1||a.i===2)
     pose.clearance=Math.max(0,a.y-ground(a.x,a.z))
     pose.sit=pose.sploot=0
   }
   let b=actor[0]
   if(g.contact){
     const a=actor[p.i],q=g.contact.t,v=bump(q,.42,.59,1.17,1.49)
     a.scratch=v;a.scratchLift=v*((p.i===1||p.i===2?.25:.18)+.065*Math.cos(q*23))
     a.nod=.19*v;a.turn=0;a.gait=0
   }
   if(!id&&target){
     if(['chimes','scout','awning','nest'].includes(target.id))actor[1].nod=-.35
     if(['mud','prints','scent','dry'].includes(target.id)){actor[3].bow=.52;actor[3].nod=.54}
     if(target.id==='flap')actor[1].turn=clamp(wrap(bearing(actor[1],target)-actor[1].yaw),-.76,.76)
   }
   otis(-2.4,1.14,t,0,low||range(p,by.otis)>6);hand.visible=false;nut.visible=false
   let o=s.flags.squeak
   const waiting=!!s.flags.lead&&!s.flags.carry
   red.visible=waiting||!s.flags.swing||!!(s.flags.carry&&!s.flags.basket)||id==='carry'
   nut.scale.setScalar(1);nut.pose(t)
   red.position.set(o?.035:.49*(1-ease(0,1.7,g.age)),.246,o?16.59:5.15+.56*(1-ease(0,1.7,g.age)))
   red.rotation.x=o?0:ease(0,1.7,g.age)*2.5
   if(waiting)red.position.set(22.37,.171,12.99)
   red.scale.setScalar(waiting||s.flags.carry&&!s.flags.basket?.65:1)
   if(!o&&id!=='squeak'&&p.i!==0)actor[0].turn=.41
   if(!id&&s.flags.carry&&!s.flags.basket){b.turn=0;b.nod=0}
   let shot=cinema({g,actor,b,t,ft,id,nut,red,hand,otis,anim})
   if(g.ride){
     const {dir,phase,angle,clock,u}=g.ride
     const riding=phase==='sway'
     for(const a of actor.slice(1))a.hide=true
     b.sit=b.sploot=b.stop=0
     b.turn=riding?.33*dir+.082*Math.sin(clock*3):0
     b.nod=riding?-.115-angle*dir*.48:-.057
     b.ear=.14*Math.sin(clock*5.1)
     b.tail=.38
     b.clearance=p.y
     if(riding){
       b.pitch=angle*dir
       b.frontL=.024*(1+Math.sin(clock*5));b.frontR=.024*(1-Math.sin(clock*5))
     }else if(phase!=='lineup'){
       const pose=b.jump=jumpPose(u)
       // Extend into the opening, collect the back legs, then reach for the path.
       const fly=bump(u,.275,.415,.572,.75)
       pose.frontUp+=.074*fly
       pose.frontZ+=.286*fly
       pose.rearUp+=.065*fly
       pose.rearZ-=.213*fly
       b.pitch=-.18*Math.sin((u-.24)*Math.PI*2/.52)*fly
       b.nod-=.054*fly
     }
     // An unobstructed three-quarter view makes both sides of the ring visible.
     const portrait=W/H<1.07
     const side=dir<0?.89:portrait?1.16:2.61,front=dir<0?3.34:portrait?3.23:2.61
     shot=[[swing.x+side,1.20,swing.z+dir*front],[swing.x,.865,swing.z+.125*dir],portrait?83:51]
   }
   tire.update(g,nut,red);anim.step(g,t,id,ft,actor,rain)
   spin.visible=red.visible&&!s.flags.carry;spin.position.x=red.position.x;spin.position.z=red.position.z
   spin.material.opacity=.68/(1+Math.max(0,red.position.y-.27)*3)
   toy.visible=!!s.toy&&!shot&&!(s.flags.carry&&!s.flags.basket&&p.i===0)
   let lead=actor[p.i]
   const hello=g.rest==='watch'&&!shot?g.t-g.greeting:0
   if(hello){
     lead.nod=-.17-.074*Math.sin(hello*2);lead.turn=.047*Math.sin(hello*3)
     lead.blink=bump(hello,3.84,4.09,4.38,4.7);lead.tilt=.085*Math.sin(hello*2)
     lead.bow=lead.sploot=lead.gait=0
   }
   if(g.crossing){
     const u=ease(0,.62,g.age),side=p.z>6.27?1:-1
     lead.x=mix(p.x,20.6,u);lead.z=mix(p.z,6.27,u);lead.yaw=side>0?Math.PI:0
     lead.gait=1;lead.distance=u*1.96;lead.sploot=u
     shot=[[20.6,1.39,6.27+side*5.33],[20.6,.68,6.27+side*.85],W<H?61:43]
   }
   for(let [i,pet] of models.entries()){
    let a=actor[i],d=range(a,lead)
    pet.actor.visible=!a.hide&&(d<(low?13:24)||!!shot)
    pet.strands.visible=(!low||i===p.i)&&d<6
    if(!pet.actor.visible)continue
    pet.actor.position.set(a.x,a.y,a.z);pet.actor.rotation.set(a.pitch||0,a.yaw,a.roll,'YXZ');pet.actor.scale.setScalar(a.scale)
    const pitch=!shot&&rampPitch(g.pack[i])
    if(pitch)pet.actor.rotateOnWorldAxis(new T.Vector3(1,0,0),pitch)
    if(pet.skin.castShadow===!!a.tumble){
      // The stock depth pass only knows the standing mesh.
      pet.skin.castShadow=!a.tumble;ren.shadowMap.needsUpdate=true
    }
    if(!shot&&!id&&!opt.motion&&!g.contact&&!g.rest&&!g.hint&&g.pack[i].age>1.5)notice(a,actor,yards,s.stars,t,i)
    trot(pet,t,a)
    if(toy.visible&&i===p.i||s.flags.carry&&!s.flags.basket&&i===0&&(!shot||id==='carry'&&ft>=1.21)){
     const head=v(...pet.meta.head),q=v(0,-.14,[.244,.22,.22,.32][i]).applyMatrix3(pet.skin.material.uniforms.headR.value).add(head)
     if(id==='carry')q.y-=a.bow*.234
     if(a.tumble)rollMouth(q,a.tumble)
     let carried=i===0&&s.flags.carry&&!s.flags.basket?red:toy
     carried.position.lerp(pet.actor.localToWorld(q),id==='carry'?ease(1.21,1.42,ft):1);carried.rotation.y=a.yaw
    }
   }
   const nose=butterfly(g,models[p.i],hello)
   if(hello){
     const dir=lead.yaw+1.02
     const eye=v(Math.sin(dir)*1.12,.356,Math.cos(dir)*1.12).add(nose)
     const focus=nose.clone().add(v(-.118*Math.sin(lead.yaw),.026,-.118*Math.cos(lead.yaw)))
     const blend=bump(hello,0,.94,4.59,5.8)
     shot=[eye.toArray(),focus.toArray(),(W<H?62:42)+24*(1-blend)]
     for(const pet of models)if(pet!==models[p.i])pet.actor.visible=false
   }
   let f=Math.sin(g.yaw),h=Math.cos(g.yaw),height=lead.scale
   let anchor=v(lead.x,lead.y+.52*height,lead.z),dist=W/H<1.1?3.36:3.21
   // The pet leans uphill. Start the camera boom above its shoulders, clear
   // of the ramp's stepped collision boxes even for the two smaller cats.
   if(p.onRamp){
     anchor.y+=.19
     anchor.z-=.25
   }
   let rise=1.22+.24*height+g.pitch*2.7
   if(lead.y>1.5)rise+=.63
   if(p.onRamp)rise=Math.max(rise,-h*dist*.76+.31)
   let camEnd=anchor.clone().add(v(-f*dist+h*.21,rise,-h*dist-f*.21))
   let look=anchor.clone().add(v(f*1.18,.12+height*.047-g.pitch*1.5,h*1.18))
   // A slight shoulder offset keeps even Draco's reflected face in view.
   if(!shot&&p.x<14.65&&p.x>11.8&&Math.abs(p.z-23)<1.8){
     const weight=ease(.68,.97,f)*ease(11.8,12.65,p.x)*(1-ease(.64,1.8,Math.abs(p.z-23)))
     camEnd.lerp(anchor.clone().add(v(-f*2.29-h*.83,1.35,-h*2.29+f*.83)),weight)
     look.lerp(v(14.65,1.05,23),weight*.85)
   }
   // Frame the ornament over the shoulder. Keep the ordinary orbit and collision checks.
   if(!shot&&g.pickleBeat!=null&&!opt.motion){
     const blend=(1-ease(10.62,11,g.pickleBeat))*(1-ease(1.58,2.8,range(p,by.pickle)))
     camEnd.lerp(anchor.clone().add(v(-f*1.46+h*1.28,1.02,-h*1.46-f*1.28)),blend)
     look.lerp(anchor.clone().add(v(f*.96,.22,h*.96)),blend)
   }
   if(!shot){
     camEnd=safeCamera(anchor,camEnd,s,p.i)
     look.lerp(anchor,.58*(1-ease(1.9,2.94,camEnd.distanceTo(anchor))))
   }else{camEnd.set(...shot[0]);look.set(...shot[1])}
   let snap=last!==(id||'walk')||selected!==p.i||g.resetCamera&&!opt.motion||!!shot||!dt
   // The boom is solved from the requested orbit exactly once. Re-solving from
   // the smoothed point alternated between the hedge and the overhead boards.
   let lerp=snap?1:opt.motion?1-Math.exp(-dt*7):spring(dt,camPos.distanceTo(anchor),camEnd.distanceTo(anchor))
   camPos.lerp(camEnd,lerp);aim.lerp(look,snap?1:1-Math.exp(-dt*(opt.motion?7:12)));g.resetCamera=false
   cam.position.copy(camPos);cam.lookAt(aim);cam.aspect=W/H;cam.fov=shot?(shot[2]||46):58;cam.updateProjectionMatrix()
   if(!shot)for(let [i,pet] of models.entries()){
     if(i!==p.i&&vec(actor[i]).distanceTo(camPos)<1.52)pet.actor.visible=false
   }
   const scale=Math.min(low?.68:1,mobile?Math.sqrt(850000/(W*H)):1)*factor
   let w2=Math.max(1,Math.round(W*scale)),h2=Math.max(1,Math.round(H*scale))
   if(ren.domElement.width!==w2||ren.domElement.height!==h2)ren.setSize(w2,h2,false)
   glass.update(ren,cam,low||mobile)
   ren.render(sc,cam)
   if(w.errors.length)throw Error(w.errors[0])
   ctx.drawImage(ren.domElement,0,0,W,H);last=id||'walk';selected=p.i
 }
 const memories={}
 for(const key of ['treasure','robot','prism','picnic','race','otis','possum','grandpa']){
   let img=memories[key]=new Image()
   img.decoding='async';img.src='assets/story-'+key+'.webp'
 }
 return {draw,project,w,models,sc,cam,glass:glass.pane,disposeMirror:glass.dispose,actors:anim,memories,tire}
}
async function loadYard(){let yard=new Image();yard.src='./assets/yard.png';await yard.decode();return yard}
