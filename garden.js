import * as T from './vendor/three.module.min.js'
import {Batch,at,gold} from './scenery.js'
import {gardenBeat} from './moments.js'

export function fountain(sc){
 const root=at(new T.Group(),23,0,8,sc)
 const stone=0xb8a185,cap=0xe1caaa,bronze=0x39655c,brass=0xd79a46,iron=0x374841
 const b=new Batch()
 function turn(profile,color,metalness=0){
   const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),56)
   const material=new T.MeshStandardMaterial({color,metalness,roughness:metalness?.38:.88,side:T.DoubleSide})
   const piece=new T.Mesh(geo,material)
   piece.castShadow=piece.receiveShadow=true
   root.add(piece)
 }
 turn([[0,0],[.93,0],[.97,.034],[.97,.092],[.91,.123],[.864,.15],[.864,.317],[.91,.352],[.92,.38],[.805,.38],[.775,.17],[0,.17]],stone)
 turn([[.91,.35],[.96,.372],[.969,.423],[.939,.456],[.812,.456],[.79,.427],[.805,.38]],cap)
 turn([[.34,.17],[.34,.239],[.26,.28],[.18,.36],[.138,.64],[.192,.77],[.42,.91],[.44,.98],[.38,.98],[.32,.94],[0,.94]],bronze,.39)
 turn([[.131,.93],[.124,1.01],[.078,1.055],[.061,1.16],[.087,1.18],[.085,1.21],[.043,1.21],[.043,1.12]],brass,.51)
 for(const [radius,y] of [[.31,.249],[.16,.478],[.153,.711],[.441,.964],[.115,1.034]])
   b.pole(brass,0,y,0,radius*2,.027)
 for(let i=0;i<28;i++){
   const a=i*Math.PI/14,s=Math.sin(a),c=Math.cos(a)
   b.box(i%2?0xc3ac8c:0xb7a286,.863*s,.232,.863*c,.183,.18,.044,0,a)
   b.box(0x96816a,.88*s,.456,.88*c,.007,.002,.148,0,a)
   b.orb(0x538173,.282*s,.842,.282*c,.069,.205,.064,.98,a)
 }
 // Cast valve body and bolted flange connect the wheel spindle to the riser.
 b.bar(bronze,[0,.68,0],[0,.68,.783],.144)
 b.orb(bronze,0,.68,.637,.271,.268,.28)
 for(const [z,d,color] of [[.27,.19,brass],[.508,.19,brass],[.77,.337,iron],[.82,.225,brass],[.875,.115,iron]])
   b.bar(color,[0,.68,z],[0,.68,z+.067],d)
 const w=new Batch()
 w.shape('ring',0x743820,0,0,0,.917,.917,1.32)
 w.shape('ring',brass,0,0,.036,.942,.942,.32)
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4,c=Math.cos(a),s=Math.sin(a)
   b.orb(brass,.14*c,.68+.14*s,.845,.034)
   w.bar(0xad582c,[0,0,0],[.411*c,.411*s,0],.053)
   w.orb(brass,.39*c,.39*s,0,.076)
 }
 w.bar(iron,[0,0,-.093],[0,0,.067],.205)
 w.orb(brass,0,0,.067,.164,.164,.097)
 const {handle}=gardenBeat(0),x=.352*Math.cos(handle),y=.352*Math.sin(handle)
 w.bar(brass,[x,y,0],[x,y,.114],.075)
 w.orb(gold,x,y,.116,.161,.161,.156)
 const wheel=at(w.mesh(),0,.68,1,root)
 wheel.name='Garden handwheel'
 root.add(b.mesh())
 const water=new T.MeshStandardMaterial({color:0x41c4da,roughness:.17,transparent:true,opacity:.84})
 const pool=at(new T.Mesh(new T.CylinderGeometry(.793,.773,.025,56),water),0,.4,0,root)
 const flow=new T.Group(),ripples=new Batch(),foam=new Batch()
 root.add(flow)
 for(let i=0;i<8;i++){
   const a=Math.PI*i/4+.16,s=Math.sin(a),c=Math.cos(a)
   const arc=Array.from({length:13},(_,j)=>{
     const t=j/12
     return new T.Vector3(.645*t*s,1.2+1.37*t-2.17*t*t,.645*t*c)
   })
   flow.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arc),23,.017,7,false),water))
   ripples.shape('ring',0xaff9ff,.645*s,.409,.645*c,.184,.184,.1,Math.PI/2)
   for(let j=0;j<5;j++)foam.orb(0xc8fbff,.645*s+.057*Math.cos(j*4),.429+.034*Math.sin(i+j),.645*c+.055*Math.sin(j*4),.028)
 }
 const splash=foam.mesh()
 flow.add(ripples.mesh(),splash)
 return (beat,t,less)=>{
   wheel.rotation.z=beat.angle
   pool.visible=flow.visible=beat.stream>0
   pool.position.y=.206+.187*beat.stream
   flow.scale.y=1+(1-beat.stream)*.23
   flow.position.y=1.2*(1-flow.scale.y)
   water.opacity=.84*beat.stream
   splash.position.y=less?0:.018*Math.sin(13*t)
 }
}
