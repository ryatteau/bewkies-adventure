import * as T from './vendor/three.module.min.js'
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js'
import {shadow} from './pets.js'
import {burrow} from './forest.js'

// The supplied GLB faces +X. Its banding lives in vertex colors, not a texture.
export async function porcupine(scene){
 const loader=new GLTFLoader()
 async function model(file){
   const {scene:animal,animations}=await loader.loadAsync(new URL('./assets/'+file,import.meta.url).href)
   animal.scale.setScalar(2.46)
   animal.visible=false
   const mixer=new T.AnimationMixer(animal)
   const sniff=T.AnimationClip.findByName(animations,'Sniff')
   mixer.clipAction(sniff).play()
   animal.traverse(mesh=>{
     if(!mesh.isSkinnedMesh)return
     mesh.castShadow=true
     mesh.receiveShadow=true
   })
   group.add(animal)
   return {animal,mixer,duration:sniff.duration}
 }
 const group=new T.Group()
 group.name='Wildflower porcupine'
 group.position.set(burrow.x,.009,burrow.z)
 group.rotation.y=.64
 const pool=shadow(1.36,.72,.78)
 pool.position.x=-.045
 group.add(pool)
 // Small contact shadows ground the paws even under the broad tree shadows.
 for(const x of [-.22,.185])for(const side of [-1,1]){
   const pad=shadow(.21,.15,.83)
   pad.position.set(x,.002,side*.108)
   group.add(pad)
 }
 scene.add(group)
 const fill=new T.PointLight(0xfff1de,1.55,2.35)
 fill.position.set(.82,.97,.45)
 group.add(fill)
 const trail=await model('Porcupine-Game.glb')
 let loading,portrait
 return (t,near,low,less,watch)=>{
   group.visible=near||watch
   if(!group.visible)return
   // Stream the detailed coat only on demand. Both rigs share the same clock.
   if(watch&&!low&&!loading){
     loading=model('Porcupine.glb').then(m=>{portrait=m})
       .catch(error=>console.warn('Using trail coat for the close-up',error))
   }
   const active=watch&&!low&&portrait?portrait:trail
   trail.animal.visible=active===trail
   if(portrait)portrait.animal.visible=active===portrait
   active.mixer.setTime((t*(less?.42:1))%active.duration)
 }
}

// Fixed observation points keep the camera outside the spines and the flowers.
export function observe(i,eye,aim,aspect){
 const [a,h,d]=[[1.72,.48,1.16],[2.21,.31,1.32],[.64,.42,1.32],[4.29,.5,1.29],[1.94,1.49,.06]][i]
 aim.set(burrow.x,.24,burrow.z)
 eye.set(d*Math.cos(a),h-.24,-d*Math.sin(a))
 eye.multiplyScalar(Math.max(1,1.12/aspect)).add(aim)
}
