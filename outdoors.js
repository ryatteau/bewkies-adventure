import * as T from './vendor/three.module.min.js'
import {Batch} from './scenery.js'

function bluebird(){
 const b=new Batch()
 b.orb(0x298edf,0,0,0,.21,.21,.38).orb(0xffaf54,0,-.03,.07,.195,.177,.26)
 b.orb(0x2689de,0,.094,.129,.206,.192,.2)
 b.shape('cone',0xffb031,0,.07,.252,.08,.107,.065,Math.PI/2)
 for(const s of [-1,1]){
   b.orb(0x10182d,.078*s,.11,.179,.04)
   b.shape('leaf',0x144b91,.036*s,.03,-.229,.08,.044,.226,.19,-s*.19)
 }
 const body=b.mesh()
 body.castShadow=false
 for(const s of [-1,1]){
   const wing=new Batch()
   for(let i=0;i<4;i++)wing.shape('leaf',[0x50bdff,0x248cea,0x1862ae,0x144b91][i],
     s*(.16-i*.017),0,.07-i*.063,.36-i*.034,.046,.1,0,s*(.12+i*.11))
   const mesh=wing.mesh()
   mesh.castShadow=false;mesh.position.set(s*.068,.036,0);body.add(mesh)
 }
 return body
}

export function outdoors(scene,spots){
 const root=new T.Group()
 scene.add(root)
 const bird=bluebird(),flock=[bird,bird.clone(),bird.clone()]
 root.add(...flock)
 const shape=new T.Shape()
 for(let j=0;j<10;j++){
   const angle=j*Math.PI/5,r=j%2?.115:.222
   shape[j?'lineTo':'moveTo'](Math.sin(angle)*r,Math.cos(angle)*r)
 }
 shape.closePath()
 const gem=new T.ExtrudeGeometry(shape,{depth:.045,bevelSegments:2,bevelSize:.019,bevelThickness:.022})
 gem.translate(0,0,-.022)
 const amber=new T.MeshStandardMaterial({color:0xffcc39,emissive:0xff8a00,emissiveIntensity:.65,roughness:.31})
 const stars=spots.map(([x,z])=>{
   const star=new T.Mesh(gem,amber)
   star.position.set(x,.66,z);root.add(star)
   return star
 })
 return (active,p,t,mask,less,low,wet,floor,aspect)=>{
   root.visible=active
   if(!active)return
   const time=less?0:t
   stars.forEach((m,i)=>{
     const {x,z}=m.position
     m.visible=!(mask & 1<<i)&&Math.hypot(x-p.x,z-p.z)<(low?10:17)
     if(!m.visible)return
     m.position.y=floor(x,z)+.65+.064*Math.sin(time*2.8+i)
     m.rotation.y=less?Math.atan2(p.x-x,p.z-z):time*1.64
   })
   flock.forEach((m,i)=>{
     const friend=i===0&&mask===15
     m.scale.setScalar(friend&&aspect<.75?.78:1)
     m.visible=friend||(!less&&wet<.58&&(!low||!i))
     if(!m.visible)return
     const a=t*.31-i*.09
     if(friend){
       const side=Math.min(1.12,aspect*1.25)+.055*Math.sin(time*1.8)
       m.position.set(p.x+side*Math.cos(p.yaw),p.y+1.19+.1*Math.sin(time*3),p.z-side*Math.sin(p.yaw))
       m.rotation.set(0,p.yaw-.72+.46*Math.sin(time*2.2),0)
     }else{
       m.position.set(p.x+12*Math.sin(a),5.9+.8*Math.cos(2*a+i*.45),p.z+(10+i)*Math.cos(a))
       m.rotation.set(.1*Math.sin(2*a),a+Math.PI/2,-.24)
     }
     const flap=less?-.52:.8*Math.sin(24*t+i)*(friend?1:Math.max(0,Math.sin(t*2+i*.4)))
     m.children[0].rotation.z=-flap;m.children[1].rotation.z=flap
   })
 }
}
