import * as T from './vendor/three.module.min.js'
import {initWorld,squirrel} from './world.js'
import {trot,runners,rig} from './motion.js'
import {crew,ease,mix,clamp,bump,pulse} from './roster.js'
import {environment,build,ball} from './yards.js'
import {wallAt,high,ground,nearest,route} from './routes.js'
import {by,bearing,wrap,range,places} from './trail.js'
import {pat,sleeper} from './actors.js'
import {at,shade} from './scenery.js'
import {life} from './wild.js'
import {cinema} from './film.js'
export async function load(){
 const [w,models,plate]=await Promise.all([initWorld(),runners(),loadYard(),document.fonts.load('42px Lilita'),document.fonts.load('800 24px Nunito')])
 const {ren}=w,sc=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.035,112)
 sc.fog=new T.FogExp2(0xffefcf,.029)
 const sun=new T.DirectionalLight(0xffe3af,2.15),fill=new T.HemisphereLight(0xfff6e9,0xc1ae90,1.84)
 sc.add(sun,sun.target,fill)
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:68})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536)
 sun.castShadow=true;sun.shadow.normalBias=.032;sun.shadow.bias=-.00024
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false
 let env=environment(sc),anim=life(sc),otis=sleeper(sc),hand=pat(sc)
 const nut=at(squirrel(),0,0,0,sc),red=build(sc,0,0,0,b=>ball(b)),toy=build(sc,0,0,0,b=>ball(b),.62)
 const spin=shade(sc,0,0,.93,.66,.69,.032)
 for(let pet of models){sc.add(pet.actor);pet.skin.castShadow=true}
 let selected=-1,lastDay=-1,camPos=new T.Vector3(),aim=new T.Vector3(),last='',lastShadow='',age=0
 const v=(...a)=>new T.Vector3(...a),vec=q=>v(q.x,q.y,q.z)
 function project(x,y,z){
   let a=v(x,y,z).project(cam);return {x:(1+a.x)*.5,y:(1-a.y)*.5,front:a.z<1&&a.z>0}
 }
 function draw(ctx,g,dt=1/60){
   let {s,t,lead:p,pref:opt,scene:id,mode}=g,ft=g.show?.t||0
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
   let low=opt.low,day=s.time,rain=g.weather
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
   const mid=id==='finish'?{x:0,y:0,z:3}:p
   let u=Math.round(mid.x/5)*5,z=Math.round(mid.z/5)*5,key=u+','+z+','+day+low
   if(lastShadow!==key||age++>9&&!low){
    sun.target.position.set(u,0,z);sun.position.set(u-14,[18,24,7,15][day],z+10)
    lastShadow=key;ren.shadowMap.needsUpdate=true;age=0
   }
   sun.castShadow=!low;lastDay=day
   env.step(g,mid,t)
   let target=g.goal,actor=g.pack.map((a,i)=>{
     let {gait,idle,walk,age,act}=a,look=target&&g.hint&&a===p&&idle>1
     let near=age<1.39,still=g.rest&&range(a,p)<3,cat=i===1||i===2
     let sleep=still&&g.rest==='sleep',lay=sleep||a!==p&&idle>12&&i!==3
     let sit=!lay&&(still&&g.rest==='sit'||idle>5+i)
     let sniff=near&&['sniff','dig','scent','dry','leaves','wheel'].includes(act)
     let tap=near&&['bat','feint','chute','scratch','dig','leaves'].includes(act),shake=near&&act==='shake'
     let roll=near&&act==='roll'?Math.sin(age*2.24)**2:0
     let phase=t*(1.3+i*.33)+i*3
     return {x:a.x,z:a.z,y:a.y+.026+roll*.45,yaw:a.yaw,roll:roll*5.93,
       scale:crew[i].stature*(i===3?.884:.96),gait,distance:walk,step:[.91,.85,.841,1.05][i],
       turn:look?clamp(wrap(bearing(a,target)-a.yaw),-.76,.76):shake?.48*Math.sin(age*32):.16*Math.sin(phase)*(1-gait),
       nod:sniff?.56+.096*Math.sin(age*16):near&&act==='look'?-.29:.051*Math.sin(phase*1.5)-.033+.19*(a.land>0),
       tilt:shake?.247*Math.sin(age*27):.06*Math.sin(phase)*(1-gait),ear:near?.13:.029*Math.sin(phase*2),
       tail:cat?.31+.25*gait:i===3?.49:.23,sit:sit?ease(0,.65,still?g.age:idle-i-5):0,
       sploot:lay?ease(0,.72,still?g.age:idle-12):0,blink:sleep?1:undefined,
       stamp:tap?Math.abs(Math.sin(age*13)):0,frontR:tap?.118*Math.max(0,Math.sin(age*15)):0,
       bow:sniff?.48:0,stop:clamp(a.land*4),perk:near?.11:0}
   })
   let b=actor[0]
   otis(-2.4,1.14,t);hand.visible=false;nut.visible=!s.flags.swing;red.visible=!s.flags.swing
   let o=s.flags.squeak
   nut.position.set(o?-.46+Math.sin(t)*.46:.98,o?.72:.79,o?17.23:8.99)
   nut.rotation.y=Math.PI*.5;nut.scale.setScalar(o?1.35:1);nut.run(.035*Math.sin(t))
   red.position.set(o?-.09:.49*(1-ease(0,1.7,g.age)),o?.28:.264,o?17:5.15+.56*(1-ease(0,1.7,g.age)))
   red.rotation.x=o?0:ease(0,1.7,g.age)*2.5
   if(!o&&id!=='squeak'&&p.i!==0)actor[0].turn=.41
   if(!id&&s.flags.carry&&!s.flags.basket){b.turn=0;b.nod=0}
   let shot=cinema({g,actor,b,t,ft,id,nut,red,hand,otis,anim})
   anim.step(g,t,id,ft,actor)
   spin.visible=red.visible;spin.position.x=red.position.x;spin.position.z=red.position.z
   spin.material.opacity=.68/(1+Math.max(0,red.position.y-.27)*3)
   toy.visible=!!(s.toy||s.flags.carry&&!s.flags.basket||id==='carry')
   let lead=actor[p.i]
   for(let [i,pet] of models.entries()){
    let a=actor[i],d=range(a,lead)
    pet.actor.visible=d<(low?13:24)||!!shot
    pet.strands.visible=(!low||i===p.i)&&d<6
    if(!pet.actor.visible)continue
    pet.actor.position.set(a.x,a.y,a.z);pet.actor.rotation.set(0,a.yaw,a.roll,'YXZ');pet.actor.scale.setScalar(a.scale)
    trot(pet,t,a)
    if(toy.visible&&i===(s.toy&&(!s.flags.carry||s.flags.basket)?p.i:0)){
     const head=v(...pet.meta.head),q=v(0,-.14,[.244,.22,.22,.32][i]).applyMatrix3(pet.skin.material.uniforms.headR.value).add(head)
     toy.position.copy(pet.actor.localToWorld(q))
    }
   }
   let f=Math.sin(g.yaw),h=Math.cos(g.yaw),height=lead.scale
   let anchor=v(lead.x,lead.y+.52*height,lead.z),dist=W/H<1.1?3.36:3.21
   let rise=1.22+.24*height+g.pitch*2.7
   if(lead.y>1.5)rise+=.63
   let camEnd=anchor.clone().add(v(-f*dist+h*.21,rise,-h*dist-f*.21))
   let look=anchor.clone().add(v(f*1.18,.12+height*.047-g.pitch*1.5,h*1.18))
   if(!shot){
    for(let u=.17;u<=1;u+=.038){
     let q=anchor.clone().lerp(camEnd,u)
     let obstacle=wallAt(q.x,q.z,s,p.i,.156,q.y)
     if(obstacle){
       if(obstacle.h<1.55){camEnd.y=Math.max(camEnd.y,lead.y+2.38);continue}
       camEnd.lerpVectors(anchor,camEnd,u-.045);camEnd.y+=.39+Math.max(0,.78-u)*2.17
       if(u<.52)look.lerp(anchor,.55)
       break
     }
    }
   }else{camEnd.set(...shot[0]);look.set(...shot[1])}
   let snap=last!==(id||'walk')||selected!==p.i||g.resetCamera||!!shot||!dt
   let lerp=snap?1:1-Math.exp(-dt*(opt.motion?9:15))
   camPos.lerp(camEnd,lerp);aim.lerp(look,lerp);g.resetCamera=false
   cam.position.copy(camPos);cam.lookAt(aim);cam.aspect=W/H;cam.fov=shot?(shot[2]||46):58;cam.updateProjectionMatrix()
   if(!shot)for(let [i,pet] of models.entries()){
     if(i!==p.i&&vec(actor[i]).distanceTo(camPos)<1.52)pet.actor.visible=false
   }
   let w2=Math.round(W*(low?.68:1)),h2=Math.round(H*(low?.68:1))
   if(ren.domElement.width!==w2||ren.domElement.height!==h2)ren.setSize(w2,h2,false)
   ren.render(sc,cam)
   if(w.errors.length)throw Error(w.errors[0])
   ctx.drawImage(ren.domElement,0,0,W,H);last=id||'walk';selected=p.i
 }
 const memories={}
 for(const key of ['socks','robot','prism','picnic','race','otis','possum','grandpa']){
   let img=memories[key]=new Image()
   img.decoding='async';img.src='assets/story-'+key+'.webp'
 }
 return {draw,project,w,models,sc,cam,actors:anim,memories}
}
async function loadYard(){let yard=new Image();yard.src='./assets/yard.png';await yard.decode();return yard}
