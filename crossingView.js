import * as T from './vendor/three.module.min.js'
import {Batch,at} from './scenery.js'
import {lanes,laneX,toys} from './crossing.js'
import {prop} from './actors.js'
import {shadow,contacts} from './pets.js'
import {rig,trot} from './motion.js'
import {crew} from './roster.js'

const grass=0x9ac859,cream=0xffefb2,wood=0xb66338,gold=0xffc136
function landscape(){
 const b=new Batch()
 b.box(0x7eaf51,0,-.32,-4,42,.22,27)
 for(let i=-7;i<=7;i++)b.box(i%2?0x8abc56:grass,0,-.109,i-4,39,.211,1)
 for(const row of [1,2,7]){
   b.box(0x536477,0,0,-row,32,.024,1.02)
   for(let i=-16;i<=16;i++)b.box(cream,i*.83,.018,-row+.49,.487,.009,.033)
 }
 b.box(0x2eacca,0,-.013,-4.5,36,.082,2)
 for(let i=-36;i<=36;i++){
   b.orb(0x8ae0e2,i*.27,.032,-4.52+.88*Math.sin(i*49),.194,.009,.032)
   b.orb(0x64cdd4,i*.28,.032,-4.49+.87*Math.cos(i*17),.281,.01,.033)
 }
 for(const s of [-1,1])for(let i=0;i<11;i++){
   const z=1-i
   for(let j=0;j<6;j++){
     const x=s*(6.15+j*1.41)
     b.pole(wood,x,.85,z,.22,1.71)
     b.shape('leaf',i%2?0x286954:0x387d52,x,1.59+.24*Math.sin(3*j+i),z,2.3,2.11,2.09)
   }
 }
 for(const row of [0,3,6,8]){
   for(let i=-3;i<=3;i++)b.orb(0xb7d86a,i,.015,-row,.88,.034,.74)
   for(const s of [-1,1]){
     for(let j=0;j<8;j++){
       const x=s*(4.05+j*.61)
       b.orb(j%2?0x307e53:0x499446,x,.16,-row,.97,.72,.87)
       b.orb(j%2?gold:0xff9065,x,.514,-row,.17,.143,.164)
     }
   }
 }
 // Cedar fence and the green roof echo the entrance in the garden.
 for(const z of [-9.18,1.62]){
   for(let i=-26;i<=26;i++)b.box(0xe5a563,i*.439,.37,z,.39,.81,.103)
   b.box(wood,0,.451,z+.067,24,.113,.091)
   for(let i=-14;i<=14;i++){
     const h=1.1+Math.sin(i*13.27)*.41
     b.shape('leaf',i%2?0x39794e:0x256654,i*.939,h*.41,z+Math.sign(z),1.92,h*1.9,1.92)
   }
 }
 for(const s of [-1,1]){
   b.box(wood,s*.611,.43,-8.38,.301,.89,.912)
   b.box(0x176149,s*.412,1.021,-8.38,1.027,.131,1.184,0,0,-s*.386)
 }
 b.box(0x402e27,0,.468,-8.76,1.25,.946,.221)
 b.box(wood,0,.877,-8.33,1.22,.189,.814)
 b.orb(gold,0,1.015,-7.86,.27,.27,.088)
 return b.mesh()
}
function log(){
 const b=new Batch()
 b.bar(wood,[-1.31,0,0],[1.31,0,0],.55)
 for(const x of [-1.31,1.31]){
   b.orb(0xffc679,x,0,0,.029,.492,.492)
   b.orb(wood,x*1.008,0,0,.022,.267,.267)
   b.bar(0x6e422d,[x*.71,0,0],[x*.824,0,0],.576)
 }
 for(let i=-1;i<=1;i++)b.box(0xe69b54,.09*i,.268-.018*i*i,.094*i,1.4,.012,.034)
 return b.mesh()
}
function prize(i){
 const b=new Batch()
 if(i===0){
   b.orb(0xe62c24,0,0,0,.55)
   b.shape('ring',cream,0,0,0,.568,.568,.87,1.2,.41)
 }else{
   b.box(0xfff6de,0,0,0,.55,.18,.185)
   for(const x of [-.246,.246])for(const z of [-.084,.084])b.orb(0xfff6de,x,0,z,.23)
 }
 return b.mesh()
}

export function crossingView(models){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,55)
 const light=new T.DirectionalLight(0xfff1ce,2.07)
 light.position.set(-4,8,3)
 scene.add(landscape(),light,new T.HemisphereLight(0xfffaff,0xffe0bd,1.84))
 scene.background=new T.Color(0x6ba258)
 const pets=models.map(model=>{
   const pet=model.copy();contacts(pet);rig(pet);scene.add(pet.actor);return pet
 })
 const traffic=lanes.flatMap(lane=>[0,1,2].map(i=>{
   const obj=lane.log?log():prop(i%2?'van':'car')
   if(!lane.log){
     obj.rotation.y=lane.speed<0?Math.PI:0
     obj.scale.setScalar(.758)
     at(shadow(2.68,1.32,.66),0,.022,0,obj)
   }
   scene.add(obj)
   return {index:lanes.indexOf(lane),i,obj}
 }))
 const items=toys.map(({x,row},i)=>at(prize(i),x,.34,-row,scene))
 const ring=new Batch().shape('ring',gold,0,0,0,.94,.94,.56,Math.PI/2).mesh()
 scene.add(ring)
 return (ctx,g,ren)=>{
   const c=g.crossing,{t,row,x,count}=c,{width:w,height:h}=ctx.canvas
   const aspect=w/h,half=Math.max(5.62,3.97/aspect)
   Object.assign(cam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
   cam.position.set(0,16,7);cam.lookAt(0,.1,-4);cam.updateProjectionMatrix()
   for(const {index,i,obj} of traffic){
     const lane=c.lanes[index]
     if(!lane.log)obj.rotation.y=lane.speed<0?Math.PI:0
     obj.position.set(laneX(lane,t,i),lane.log?-.019:.026,-lane.row)
     if(obj.spin)obj.spin(Math.abs(lane.speed)*t,t)
   }
   const target=c.toys[count]||{x:0,row:8}
   ring.position.set(target.x,.064,-target.row)
   items.forEach((item,i)=>{
     item.position.x=c.toys[i].x;item.visible=i>=count
     item.position.y=.34+(g.pref.motion?0:.057*Math.sin(t*4))
     item.rotation.y=g.pref.motion?.44:t*1.7
   })
   pets.forEach((pet,i)=>pet.actor.visible=i===g.s.pet)
   const pet=pets[g.s.pet],scale=.78/crew[g.s.pet].stature**.44
   const lift=c.hop?Math.sin(Math.PI*(t-c.hop.start)/.22):0
   const ground=.041+.23*Math.min(1,Math.max(0,Math.min(row-3,6-row)))
   const air=lift*(g.pref.motion?.08:.34)
   pet.actor.position.set(x,ground+air,-row)
   pet.actor.scale.setScalar(scale);pet.actor.rotation.y=c.phase==='won'?0:c.yaw
   trot(pet,t,{scale,clearance:air,sploot:lift*.31,tail:.46,nod:-.13})
   if(ren.domElement.width!==w||ren.domElement.height!==h)ren.setSize(w,h,false)
   ren.render(scene,cam)
   ctx.drawImage(ren.domElement,0,0,w,h)
 }
}
