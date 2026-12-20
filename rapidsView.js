import * as T from './vendor/three.module.min.js'
import {racingCanoe} from './forest.js'
import {Batch} from './scenery.js'
import {bend,level,finish,gates,rocks,falls} from './rapids.js'
import {seedRandom} from './sound.js'

const {sin,cos,PI}=Math
function torrent(clock,hull){
 const grid=new T.PlaneGeometry(14,finish+100,24,1040)
 const p=grid.attributes.position
 for(let i=0;i<p.count;i++){
   const z=p.getY(i)+finish/2
   p.setXYZ(i,bend(z)+p.getX(i),level(z),z)
 }
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
   s.uniforms.riverTime=clock;s.uniforms.hull=hull
   const prefix='uniform float riverTime; uniform mat4 hull; varying vec3 crest; varying vec3 deck;\n'
   s.vertexShader=prefix+s.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     float t=riverTime;
     float a=position.z*2.3-t*5.+position.x+sin(position.x*2.+t)+sin(position.z*.61);
     float h=sin(a)*.068+cos(position.x*3.+position.z*4.5-t*8.)*.046;
     transformed.y+=h;
     deck=(hull*vec4(transformed,1.)).xyz;
     crest=vec3(position.x,position.z,h);`)
   s.fragmentShader=prefix+s.fragmentShader.replace('#include <color_fragment>',`
     if(abs(deck.x)<.49*(1.-deck.z*deck.z/4.32))discard;
     float x=crest.x+.087*sin(crest.y*3.+crest.x*2.-riverTime*4.),z=crest.y-riverTime*2.3;
     float ripple=sin(x*9.+sin(z*3.))+sin(x*13.+z*1.6)+cos(x*32.-z*.76);
     float foam=smoothstep(.071,.132,crest.z+ripple*.031+.018*sin(z*6.));
     vec3 blue=mix(vec3(.011,.19,.29),vec3(.043,.57,.58),.48+crest.z*3.+ripple*.07);
     diffuseColor.rgb=mix(blue,vec3(.85,1.,.99),foam);`)
 }
 return new T.Mesh(grid,mat)
}

export function rapidsView(ren,cast){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.05,105)
 scene.background=new T.Color(0xb8e6ed)
 scene.fog=new T.Fog(0xb8e6ed,22,74)
 const sun=new T.DirectionalLight(0xffebc8,2.1)
 sun.position.set(-6,10,3)
 const clock={value:0},hull={value:new T.Matrix4()}
 scene.add(sun,new T.HemisphereLight(0xfffaff,0x83adbc,1.86),torrent(clock,hull))
 const random=seedRandom(892),white=0xfff8db,red=0xe73e20,gold=0xffbd15
 const foam=0xc8ffff
 // Short reaches are culled independently as the boat rounds each bend.
 const chunks=[]
 for(let start=-18;start<finish+55;start+=30){
   const b=new Batch()
   for(let z=start;z<start+30;z+=2){
     for(const side of [-1,1]){
       const y=level(z),x=bend(z)+side*(7.6+random())
       b.shape('leaf',0x609144,x+side*3,y-.44,z,10,3.9,6)
       b.shape('leaf',random()<.5?0x615d5e:0x85776a,x,y-.12,z,3.6,2+random()*2.3,4.4,0,random())
       if(z%6===0){
         b.shape('leaf',0x63776b,x+side*10,y+1,z,16,8+random()*19,14,.12,random())
         b.shape('leaf',0x719e4a,x+side*6,y+1,z,11,6,10)
       }
       for(let k=0;k<3;k++){
         const X=x+side*(.4+random()*1.7),Z=z+random()*2
         b.shape('leaf',k%2?0x458750:0x76a942,X,y+1.08,Z,1.8,1.4+random(),1.6)
         if(k===1)b.orb(0xffbd49,X-side*.66,y+1.61,Z,.26)
       }
       const h=4+random()*8,X=x+side*(1+random()*4)
       b.pole(0x684333,X,y+h*.28,z,.44,h*.62)
       for(let j=0;j<3;j++){
         const d=(.48-.09*j)*h
         b.shape('cone',[0x184b42,0x206451,0x388157][j],X,y+h*(.47+.17*j),z,d,h*.52,d)
       }
       for(let k=0;k<4;k++)b.orb(foam,bend(z)+side*(5.8+random()*.85),y+.066,z+random(),.22+random()*.48,.16,1.62)
     }
   }
   const m=b.mesh();scene.add(m);chunks.push({start,m})
 }
 const b=new Batch()
 for(const r of rocks){
   const x=bend(r.z)+r.x,y=level(r.z)
   b.shape('leaf',0x494755,x,y+.14,r.z,r.r*2.24,r.r*2.2,r.r*2.12,.17,.65)
   b.shape('leaf',0x807768,x+.08,y+r.r*.74,r.z,r.r*1.64,.71,r.r*1.47,.15,.41)
   for(let j=0;j<12;j++)b.orb(foam,x+sin(j*.55)*r.r,y+.094,r.z+cos(j*.55)*r.r,.64,.29,.8)
 }
 for(const z of falls)for(let i=0;i<56;i++){
   const Z=z+3+random()*3
   b.orb(foam,bend(Z)+(random()-.5)*12,level(Z)+.09,Z,.56,.35,.94)
 }
 for(const {x,z} of gates){
   const X=bend(z)+x,y=level(z)
   for(const d of [-1,1]){
     const a=X+d*1.68
     b.pole(white,a,y+1.09,z,.117,2.47)
     for(let k=0;k<4;k++)b.pole(red,a,y+.23+.55*k,z,.13,.27)
     b.orb(gold,a,y+2.36,z,.25)
     b.box(0xe9431e,a+d*.45,y+1.99,z,.91,.55,.06)
     for(const s of [-1,1])b.bar(white,[a+d*.62,y+1.99+s*.163,z-.042],[a+d*.34,y+1.99,z-.042],.073)
     b.orb(gold,a,y+.1,z,.49,.49,.49)
   }
   for(const s of [-1,1])for(const j of [0,1])
     b.bar(gold,[X+s*.66,y+.19,z-1.5+j*.75],[X,y+.16,z-1+j*.75],.135)
 }
 for(const d of [-1,1])b.pole(0x754435,bend(finish)+d*6,level(finish)+2.6,finish,.24,6)
 for(let j=0;j<24;j++)for(let k=0;k<2;k++)
   b.box((j+k)%2?white:0x233849,bend(finish)-5.75+j*.5,level(finish)+4.6+k*.5,finish,.505,.505,.08)
 scene.add(b.mesh())
 const boat=new T.Group(),paddle=new Batch()
 boat.add(racingCanoe());scene.add(boat)
 paddle.pole(0xf3c078,0,0,0,.061,1.74)
 paddle.orb(0xc8782e,0,-.81,0,.294,.69,.075)
 paddle.box(0x663316,0,.86,0,.21,.09,.09)
 // Twin blades pivot at the gunwales beside the rear thwart.
 const blades=[-1,1].map(d=>{
   const pivot=new T.Group(),blade=paddle.mesh()
   pivot.position.set(d*.473,.32,-.87)
   blade.position.y=-.21;pivot.add(blade);boat.add(pivot)
   return pivot
 })
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xdcffff}),90)
 const tmp=new T.Object3D();spray.frustumCulled=false;boat.add(spray)
 return (g,aspect)=>{
   const a=g.river,{t,x,z,vx,stroke,side}=a,calm=g.s.less?.22:1
   clock.value=t
   chunks.forEach(({start,m})=>m.visible=start>z-44&&start<z+75)
   const X=bend(z)+x,Y=level(z),grade=(level(z+2)-level(z-2))/4
   boat.position.set(X,Y+.053+.044*sin(t*8)*calm,z)
   boat.rotation.set(-Math.atan(grade)+.024*cos(t*7)*calm,Math.atan((bend(z+1)-bend(z-1))*.5+vx/17),calm*(vx*.031+sin(t*8)*a.hit*.23),'YXZ')
   const sweep=stroke/.51
   boat.updateMatrixWorld()
   hull.value.copy(boat.matrixWorld).invert()
   blades.forEach((blade,i)=>{
     const d=i*2-1,active=d===side
     const strokeAngle=active?sin(PI*sweep):0
     const pull=active?.75*sin(2*PI*sweep):0
     blade.rotation.set(0,d*(pull+.17+.024*vx),d*(1.49-.58*strokeAngle),'YXZ')
   })
   spray.count=a.speed>1?(g.s.low?36:90):0
   for(let i=0;i<spray.count;i++){
     const u=(t*1.91+i*.618)%1,d=i%2?1:-1
     tmp.position.set(d*(.53+u*(.74+.21*sin(i))),.04+sin(u*PI)*(.22+.19*cos(i)+a.hit*.8+(a.surge?.23:0)),-u*3.3+.63)
     tmp.scale.setScalar((.03+.027*(1+cos(i*11)))*(1-u*.52))
     tmp.scale.z*=2.4;tmp.updateMatrix();spray.setMatrixAt(i,tmp.matrix)
   }
   spray.instanceMatrix.needsUpdate=true
   const model=cast.models[g.pet].actor,original=model.parent
   const actors=[]
   actors[g.pet]={x:0,z:.19,y:.21,yaw:0,action:'sit',gait:0,distance:0,turn:vx*.053,tilt:-vx*.035,equip:g.gear[g.pet]}
   boat.add(model)
   cast.update({t,actors,low:g.s.low,less:g.s.less})
   const narrow=aspect<1,shake=calm*a.hit*.06*sin(t*61)
   camera.aspect=aspect;camera.fov=(narrow?75:56)+calm*Math.max(0,a.speed-10)*1.36
   camera.updateProjectionMatrix()
   camera.position.set(bend(z-3)+x*.78+shake,Y+(narrow?5.15:3.52)+shake,z-(narrow?7.8:5.65))
   camera.lookAt(bend(z+5)+x*.64,Y+.13,z+4.2)
   try{ren.render(scene,camera)}finally{original.add(model)}
 }
}
