// Three r180. The room faces the -X side of the glass in yards.js.
import * as T from './vendor/three.module.min.js'
export function sunroomMirror(scene,{x=14.650,y=1.2,z=23,width=1.6,height=2.12,exclude=null}={}){
 // This game's custom pet shaders write display RGB without the Three color chunks.
 // Convert those pixels only on the linear render target. Share actual pose uniforms.
 const corrections=new Map()
 let disposed=false
 const linear={value:false}
 function register(models){
   if(disposed)return
   for(const pet of models)for(const mesh of [pet.skin,pet.strands]){
     const mat=mesh?.material
     if(!mat?.isShaderMaterial||corrections.has(mat)||mat.fragmentShader.includes('colorspace_fragment'))continue
     if(!mat.fragmentShader.includes('gl_FragColor=vec4(value,strand'))continue
     corrections.set(mat,mat.fragmentShader)
     mat.uniforms.sunroomLinear=linear
     mat.fragmentShader='uniform bool sunroomLinear;\n'+mat.fragmentShader.replace(/}\s*$/,
       'if(sunroomLinear) gl_FragColor.rgb=sRGBTransferEOTF(gl_FragColor).rgb;\n}')
     mat.needsUpdate=true
   }
 }
 const reflected=new T.PerspectiveCamera(), target=new T.WebGLRenderTarget(384,509)
 reflected.rotation.y=Math.PI/2
 target.texture.wrapS=T.ClampToEdgeWrapping
 target.texture.repeat.x=-1
 target.texture.offset.x=1
 const pane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({
   map:target.texture,fog:false,toneMapped:false,color:0xf9fcff
 }))
 pane.name='Sunroom • live glass'
 pane.position.set(x,y,z)
 pane.rotation.y=-Math.PI/2
 pane.visible=false
 scene.add(pane)
 // A bounding sphere includes empty space in front of this narrow, fixed plane.
 const box=new T.Box3(new T.Vector3(x,y-height/2,z-width/2),new T.Vector3(x,y+height/2,z+width/2))
 const frustum=new T.Frustum(), vp=new T.Matrix4(), eye=new T.Vector3()
 function update(renderer,cam,low=false){
   if(disposed)return false
   pane.visible=false
   cam.updateWorldMatrix(true,false)
   eye.setFromMatrixPosition(cam.matrixWorld)
   const distance=x-eye.x
   if(distance<.025||eye.distanceToSquared(pane.position)>144)return false
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   if(!frustum.intersectsBox(box))return false
   const size=low?224:384
   target.setSize(size,Math.round(size*height/width))
   // Off-axis frustum. The near plane is the pane, excluding the wall and its backing.
   // Looking back into the room reverses local Z, corrected once by the texture UV.
   reflected.position.set(x+distance,eye.y,eye.z)
   reflected.layers.mask=cam.layers.mask
   const near=distance+.001, k=near/distance, u=eye.z-z,v=y-eye.y
   reflected.near=near
   reflected.far=distance+cam.far
   reflected.projectionMatrix.makePerspective((u-width/2)*k,(u+width/2)*k,
     (v+height/2)*k,(v-height/2)*k,near,reflected.far)
   reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
   reflected.updateMatrixWorld()
   const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap
   const face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
   const auto=shadow.autoUpdate,dirty=shadow.needsUpdate,xr=renderer.xr.enabled
   const wasVisible=exclude?.visible
   try{
     if(exclude)exclude.visible=false
     renderer.xr.enabled=false
     shadow.autoUpdate=shadow.needsUpdate=false
     renderer.setRenderTarget(target)
     if(!renderer.autoClear)renderer.clear()
     linear.value=true
     renderer.render(scene,reflected)
     pane.visible=true
     return true
   }finally{
     if(exclude)exclude.visible=wasVisible
     linear.value=false
     renderer.setRenderTarget(previous,face,level)
     shadow.autoUpdate=auto
     shadow.needsUpdate=dirty
     renderer.xr.enabled=xr
   }
 }
 function dispose(){
   if(disposed)return
   disposed=true;pane.visible=false
   for(const [m,s] of corrections){m.fragmentShader=s;delete m.uniforms.sunroomLinear;m.needsUpdate=true}
   corrections.clear()
   pane.removeFromParent();pane.geometry.dispose();pane.material.dispose();target.dispose()
 }
 return {pane,register,update,dispose}
}
