// Fern Hollow lodge. Coordinates are in the room's frame, with the television to -Z.
// Keep a continuous clear aisle between the cabinet and the seat, even for Draco.
import * as T from './vendor/three.module.min.js'
import {Batch} from './scenery.js'

const treeX=-3.93,treeZ=-3.54
export const nearPickleTree=(x,z)=>Math.hypot(x-treeX,z-treeZ)<2.04

export function cabinWalk(x,z){
 if(Math.hypot(x-treeX,z-treeZ)<1.24)return false
 return Math.abs(x)<=4.45 && z>=-2.54 && z<=(Math.abs(x)>3.48?1.75:.31)
}

const oak=0x784327,pine=0x16483f,honey=0xd88b44,brass=0xffc251,cream=0xffdfac
const V=T.Vector3
function smooth(x){
 x=Math.max(0,Math.min(1,x))
 return x*x*(3-2*x)
}

function christmasTree(room,b,lights){
 const x=treeX,z=treeZ
 b.pole(0xa42128,x,.035,z,1.83,.052)
 b.pole(brass,x,.063,z,1.74,.018)
 b.pole(0xc33931,x,.08,z,1.66,.02)
 b.pole(oak,x,.42,z,.26,.74)
 // Overlapping whorls with scalloped boughs, draped lights and glass baubles.
 for(let tier=0;tier<5;tier++){
  const y=.57+tier*.55,r=.92-.138*tier,n=12-tier
  const green=[0x105143,0x14604a,0x166e50,0x207d59,0x308960][tier]
  b.shape('cone',green,x,y+.56,z,2*r,1.18,2*r)
  for(let j=0;j<n;j++){
   const a=j*Math.PI*2/n+tier*.74
   const at=(radius,h)=>[x+radius*Math.sin(a),y+h,z+radius*Math.cos(a)]
   b.shape('leaf',green,...at(.61*r,.17),r*.69,.36,r*.94,.52,a)
   if(j%2===0){
    b.orb([0xec3025,0xffb52c,0x70d9e3,0xe53147][(j/2+tier)%4],...at(.96*r,.074),.186)
    b.pole(brass,...at(.96*r,.177),.059,.044)
    lights.orb(0xffefae,...at(.96*r,.11).map((v,k)=>k===2?v+.075:v),.035)
   }
  }
  const count=32-tier*4
  let prev
  for(let j=0;j<=count;j++){
   const a=j*2*Math.PI/count,h=.298+.082*Math.cos(4*a+tier)
   const radius=r*(1-h/1.15)+.088
   const point=[x+radius*Math.sin(a),y+h,z+radius*Math.cos(a)]
   if(prev)b.bar(brass,prev,point,.025)
   if(j%2===0&&j<count)lights.orb(j%4?0xffca48:0xfff4cb,...point,.092)
   prev=point
  }
 }
 const star=new T.Shape()
 for(let i=0;i<10;i++){
  const r=i%2?.148:.327,a=i*Math.PI/5
  star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
 }
 star.closePath()
 const topper=new T.Mesh(new T.ExtrudeGeometry(star,{depth:.078,bevelThickness:.026,bevelSize:.025,bevelSegments:2}),new T.MeshBasicMaterial({color:0xffce41}))
 topper.position.set(x,4.04,z)
 topper.rotation.set(-.34,-.1,0)
 room.add(topper)
 lights.orb(0xfff5ad,x,4.07,z+.105,.19)
 // A curved green pickle ornament hangs on the front of the middle tier.
 const px=x+.04,pz=z+.69
 b.bar(brass,[px,2.27,pz-.21],[px,2.04,pz],.026)
 b.pole(brass,px,2.03,pz,.09,.08)
 for(let i=0;i<9;i++){
  const u=i/8,dx=.15*u*u
  b.orb(0x99cc29,px+dx,1.96-.39*u,pz,.158,.17,.16)
  if(i%2===0)b.orb(0xd0ed58,px+dx+.033*Math.sin(i),1.96-.39*u,pz+.077,.039)
 }
 for(const [dx,dz,w,h,c] of [[-.44,.65,.46,.38,0xb82530],[.36,.61,.55,.47,0x208991],[.03,.89,.32,.27,0xee4b39]]){
  b.box(c,x+dx,.09+h/2,z+dz,w,h,w)
  b.box(brass,x+dx,.09+h/2,z+dz,w+.01,h+.01,.073)
  b.box(brass,x+dx,.09+h/2,z+dz,.073,h+.014,w+.01)
  for(const s of [-1,1])b.shape('ring',brass,x+dx+s*.07,h+.14,z+dz,.166,.092,.22,0,0,s*.52)
 }
 const glow=new T.PointLight(0xffbc53,3,3.8,1.5)
 glow.position.set(x,2.3,z+1.04)
 room.add(glow)
}

// Small tileable fabrics and floorboards. No external texture requests.
function paint(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 return texture
}
function weave(c,w,h){
 c.fillStyle='#fff5c826'
 for(let i=0;i<h;i+=4)c.fillRect(0,i,w,1)
 c.fillStyle='#2712151b'
 for(let i=0;i<w;i+=3)c.fillRect(i,0,1,h)
}
function planks(c,w,h){
 c.fillStyle='#69381d';c.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=64){
  c.fillStyle=['#c6733b','#d99758','#dd9550','#d88243','#cf8548'][(y/64)%5]
  c.fillRect(0,y,w,62)
  c.fillStyle='#ffc778';c.fillRect(0,y+2,w,2)
  const knot=(y*7.4+52)%w
  c.fillStyle='#51230f88';c.fillRect(knot,y,2,64)
  for(let i=0;i<15;i++){
   c.beginPath()
   c.strokeStyle=i%2?'#69361a21':'#f7d48a32'
   const u=y+5+3.6*i
   c.moveTo(0,u)
   c.bezierCurveTo(knot,u+10*Math.sin(i+y),knot+57,u-10,w,u)
   c.stroke()
  }
  c.strokeStyle='#56280c44'
  for(let n=1;n<=3;n++){
   c.beginPath();c.ellipse((knot+184)%w,y+33,n*10,n*2.6,0,0,Math.PI*2);c.stroke()
  }
 }
}
function rug(c,w,h){
 c.fillStyle='#963525';c.fillRect(0,0,w,h)
 for(const [inset,color] of [[8,'#ffbf61'],[16,'#b84327'],[46,'#f3c47d'],[55,'#255654'],[67,'#296968']]){
  c.fillStyle=color;c.fillRect(inset,inset,w-2*inset,h-2*inset)
 }
 function diamond(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.fill()
 }
 for(let i=0;i<31;i++)for(const y of [31,h-31])diamond(32+i*32,y,10,'#f6bf70')
 for(let i=0;i<=12;i++)for(const x of [31,w-31])diamond(x,64+i*32,10,'#f6bf70')
 for(let i=0;i<5;i++){
  const x=168+172*i
  diamond(x,256,85,'#efc384');diamond(x,256,75,'#ab3d2b')
  diamond(x,256,44,'#f4a93d');diamond(x,256,23,'#255654')
  for(const y of [116,396])diamond(x,y,18,'#508782')
 }
 weave(c,w,h)
}
function plaid(c,w,h){
 c.fillStyle='#d1432c';c.fillRect(0,0,w,h)
 for(let k=0;k<2;k++){
  for(let x=0;x<w;x+=128){
   c.fillStyle='#4e193281';c.fillRect(x,0,52,h)
   c.fillStyle='#ffdea5';c.fillRect(x+83,0,7,h)
   c.fillStyle='#ffb650';c.fillRect(x+19,0,3,h)
  }
  c.translate(w,0);c.rotate(Math.PI/2)
 }
 weave(c,w,h)
}
function badge(c){
 c.translate(128,128)
 c.fillStyle='#ffb630';c.beginPath();c.arc(0,0,127,0,Math.PI*2);c.fill()
 c.strokeStyle='#8d391d';c.setLineDash([10,6]);c.lineWidth=5
 c.beginPath();c.arc(0,0,116,0,Math.PI*2);c.stroke();c.setLineDash([])
 c.lineWidth=12;c.strokeStyle='#154545'
 c.beginPath();c.moveTo(-38,-82);c.lineTo(0,-47);c.lineTo(38,-82);c.stroke()
 c.fillStyle='#154545';c.beginPath();c.roundRect(-85,-52,170,120,22);c.fill()
 c.fillStyle='#fdf4c9';c.beginPath();c.roundRect(-71,-36,120,90,13);c.fill()
 c.beginPath();c.arc(66,-17,8,0,Math.PI*2);c.fill()
 c.fillStyle='#ca3d2e';c.beginPath();c.moveTo(-28,-20);c.lineTo(18,9);c.lineTo(-28,37);c.fill()
 weave(c,256,256)
}

// Bevel soft surfaces by projecting a regular box onto its rounded core.
function cushion(w,h,d,r){
 const mesh=new T.BoxGeometry(w,h,d,18,8,16)
 const {position,normal}=mesh.attributes
 const bounds=new V(w/2-r,h/2-r,d/2-r),min=bounds.clone().negate()
 const p=new V(),core=new V()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  core.copy(p).clamp(min,bounds)
  p.sub(core).normalize()
  normal.setXYZ(i,p.x,p.y,p.z)
  p.multiplyScalar(r).add(core)
  position.setXYZ(i,p.x,p.y,p.z)
 }
 return mesh
}

export function cabinRoom(scene){
 const room=new T.Group(),b=new Batch()
 scene.add(room)
 scene.background=new T.Color(0x44271f)
 function add(object,x,y,z){
  object.position.set(x,y,z);room.add(object);return object
 }
 function padded(color,x,y,z,w,h,d,r){
  const m=add(new T.Mesh(cushion(w,h,d,r),new T.MeshLambertMaterial({color})),x,y,z)
  m.receiveShadow=m.castShadow=true
  return m
 }
 function textile(map,x,y,z,w,h){
  const m=add(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map})),x,y,z)
  m.rotation.x=-Math.PI/2;m.receiveShadow=true
  return m
 }

 // Timber shell with an open camera side.
 const boards=paint(1024,512,planks)
 boards.wrapT=T.RepeatWrapping;boards.repeat.y=3
 textile(boards,0,-.01,4.14,10.35,18.375)
 const logs=new Batch()
 for(let i=0;i<20;i++){
  const y=i*.472+.23,c=[0xa65c33,0xae6238,0x9f542e,0xb36b3c][i%4]
  logs.box(c,0,y,-4.96,10.6,.463,.35)
  logs.box(oak,0,y-.23,-4.96,10.6,.042,.39)
  for(const s of [-1,1]){
   logs.box(c,5.2*s,y,4.14,.34,.47,18.375)
   logs.box(oak,5.18*s,y-.23,4.14,.369,.047,18.375)
  }
 }
 for(const s of [-1,1]){
  logs.box(oak,s*4.91,4.7,-4.65,.38,9.4,.38)
  logs.box(oak,s*4.99,.15,0,.22,.3,10)
 }
 logs.box(oak,0,5.14,-4.67,10,.38,.42)
 logs.box(oak,0,.15,-4.71,10,.3,.22)
 const wood=logs.mesh(new T.MeshLambertMaterial({vertexColors:true}))
 wood.castShadow=false;room.add(wood)

 // The inside of the green lodge door, amber window and thumb latch.
 b.box(pine,4.967,1.58,0,.15,3.17,2.1)
 for(const s of [-1,1]){
  b.box(cream,4.87,1.59,s*1.1,.19,3.2,.14)
  b.box(cream,4.87,2.3+s*.62,0,.068,.07,1.68)
 }
 b.box(cream,4.87,3.22,0,.2,.16,2.34)
 for(let i=-3;i<=3;i++)b.box(0x296451,4.875,.8,i*.24,.036,1.36,.215)
 b.box(0xffc05c,4.875,2.3,0,.04,1.18,1.61)
 b.box(oak,4.81,2.3,0,.05,.087,1.65)
 b.box(oak,4.81,2.3,0,.05,1.22,.092)
 b.orb(brass,4.75,1.27,.77,.22)
 b.box(0x985226,4.26,.01,0,1.24,.025,2.05)
 for(const s of [-1,1])b.box(brass,4.26,.027,.86*s,1.16,.012,.055)

 textile(paint(1024,512,rug),-.26,.01,-1.05,7.41,3.98)
 for(let i=0;i<52;i++)for(const s of [-1,1])
  b.box(cream,-.26+s*3.75,.009,-2.99+i*.076,.13,.015,.041)

 // Cabinet, inset screen and physical standby lamp.
 for(const s of [-1,1]){
  b.box(oak,s*2.6,.17,-4.05,.22,.34,.85)
  b.box(0xb66536,s*2.72,.52,-4.05,.15,.63,.89)
  b.box(oak,s*1.49,.52,-4.05,.13,.6,.89)
  b.box(0x583120,s*1.96,.931,-4.09,.26,.124,.71)
 }
 b.box(0x47231b,0,.5,-4.48,5.46,.6,.1)
 b.box(0xaa5e34,0,.22,-4.05,5.55,.13,.93)
 b.box(honey,0,.81,-4.05,5.93,.15,1.02)
 b.box(0xe9a85e,0,.82,-3.53,5.84,.037,.018)
 for(let i=0;i<6;i++){
  const x=-2.54+i*.158,h=[.41,.33,.42,.39,.38,.43][i]
  b.box([0x22665b,0xd34a29,0xe4a141][i%3],x,.291+h/2,-3.89,.143,h,.47)
  b.box(cream,x,.259+h,-3.642,.135,.027,.016)
 }
 b.box(0xae6037,2.09,.47,-3.94,1.01,.36,.6)
 for(let i=0;i<4;i++)b.box(0xe19b52,2.09,.344+i*.083,-3.628,1.03,.042,.028)
 b.box(0x68351c,2.09,.535,-3.61,.37,.089,.028)
 b.box(0x223238,0,.422,-3.975,2.62,.27,.57)
 for(const s of [-1,1])b.orb(0x161e24,s*1.1,.422,-3.683,.21,.21,.044)
 padded(oak,0,2.7,-4.467,5.99,3.55,.48,.18)
 padded(honey,0,2.7,-4.306,5.91,3.46,.19,.09)
 padded(0x211a18,0,2.7,-4.246,5.71,3.255,.084,.04)
 const screen=add(new T.Mesh(new T.PlaneGeometry(5.6,3.15),new T.MeshBasicMaterial({color:0x17262a,toneMapped:false})),0,2.7,-4.2)
 const led=add(new T.Mesh(new T.SphereGeometry(.028,10,8),new T.MeshBasicMaterial({color:0xff6740})),2.59,1.016,-4.195)

 const backrests=[]
 // Green velvet with a rolled edge, piping, two separate seat pads and walnut feet.
 for(const s of [-1,1]){
  for(const z of [1.01,3.23])b.pole(oak,s*2.43,.135,z,.24,.27)
  padded(0x265651,s*2.75,.675,2.16,.42,1.01,2.73,.19)
  const back=padded(0x36756e,s*1.305,1.16,3.473,2.63,1.58,.473,.2)
  back.rotation.x=.082;backrests.push(back)
  padded(0x427f78,s*1.305,.538,2.0,2.60,.324,2.5,.154)
  b.bar(0x87b49a,[s*.135,.53,.748],[s*2.50,.53,.748],.025)
 }
 padded(0x184842,0,.308,2.174,5.77,.29,2.89,.118)
 padded(0xdf8d34,2.042,1.187,2.86,1.05,.99,.44,.206).rotation.set(-.27,-.13,-.25)
 padded(0xdea839,-2.13,1.18,2.86,.92,.99,.45,.223).rotation.set(-.32,.16,.21)
 padded(0xbe412e,1.515,.774,1.58,1.68,.16,1.75,.079)
 textile(paint(512,512,plaid),1.515,.856,1.58,1.596,1.66)
 for(let i=0;i<26;i++)b.bar(cream,[.785+i*.058,.84,.75],[.785+i*.058,.63,.663],.034)
 const patch=textile(paint(256,256,badge),1.39,.86,1.45,1,1)
 patch.material.alphaTest=.35;patch.rotation.z=-.18

 // Gold paw remote. The centre button follows the same tap cue as the front paw.
 b.orb(0x502b1d,-.20,.722,1.13,.398,.118,.341)
 b.orb(brass,-.20,.744,1.13,.399,.092,.353)
 for(let i=0;i<4;i++){
  const theta=-.99+i*.66,x=-.2+.212*Math.sin(theta),z=1.125-.203*Math.cos(theta)
  b.orb(brass,x,.745,z,.133,.101,.171,0,-theta,0)
  b.orb(pine,x,.785,z,.075,.041,.088,0,-theta,0)
 }
 const button=add(new T.Mesh(new T.SphereGeometry(.107,16,8),new T.MeshBasicMaterial({color:0xffefe3})), -.2,.785,1.13)
 button.scale.y=.245

 // The left corner holds the Christmas tree.
 {
  const x=3.956
  b.pole(0x573120,x,.061,-3.83,.65,.122)
  b.pole(brass,x,1.31,-3.83,.075,2.62)
  b.orb(brass,x,2.43,-3.83,.245)
  const shade=add(new T.Mesh(new T.CylinderGeometry(.344,.594,.84,20),new T.MeshBasicMaterial({color:0xffdda1})),x,2.886,-3.83)
  for(const y of [-1,1])b.shape('ring',honey,x,shade.position.y+.414*y,-3.83,y<0?1.23:.736,y<0?1.23:.736,.68,Math.PI/2)
  add(new T.PointLight(0xffb658,4.5,3.95,1.6),x,2.788,-3.635)
  const pot=x+.443
  b.pole(0xb45138,pot,.32,-3.23,.61,.64)
  b.pole(0xeb9962,pot,.60,-3.23,.702,.18)
  for(let i=0;i<11;i++){
   const a=i*2.4,length=.66+.19*Math.cos(i*2)
   b.shape('leaf',[0x236347,0x59823f,0x498044][i%3],pot+.29*Math.sin(a),.87+.045*i,-3.23+.29*Math.cos(a),
    .33,length,.158,1.14-.088*i,a,0)
  }
 }
 // Strings hanging in two scallops above the screen.
 const lights=new Batch()
 christmasTree(room,b,lights)
 for(let i=-16;i<=16;i++){
  const bulb=u=>[u*.294,5.42-.55*Math.abs(Math.sin(u*Math.PI/16)),-4.34]
  const [x,y,z]=bulb(i)
  if(i>-16)b.bar(oak,bulb(i-1),bulb(i),.028)
  b.pole(oak,x,y-.048,z,.065,.109)
  lights.orb([0xffb546,0xffe9b7,0xff8885,0xb9ffe7][i&3],x,y-.148,z,.137,.166,.137)
 }
 room.add(lights.mesh(new T.MeshBasicMaterial({vertexColors:true})))
 room.add(b.mesh(new T.MeshLambertMaterial({vertexColors:true})))
 room.add(new T.HemisphereLight(0xfff8df,0xe3c3b8,1.65))
 const key=add(new T.DirectionalLight(0xffefd5,1.68),3,7,4)
 Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:20})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(1024,1024)
 key.shadow.normalBias=.014;key.shadow.bias=-.00017
 const tvLight=add(new T.PointLight(0xaadfff,0,8.5,1.22),0,2.42,-2.65)
 const eye=new V(),focus=new V(),watchEye=new V(0,3.32,4.55),watchFocus=new V(0,2.42,-4.2)
 function update(camera,g,dt,time,aspect){
  const {phase,t}=g.cabin
  const tap=phase==='sit'?smooth((t-2.83)/.12)*(1-smooth((t-3.01)/.09)):0
  const on=phase==='watch'||(phase==='sit'&&t>=2.95)
  button.position.y=.785-.025*tap
  button.material.color.setHex(on?0x7affca:0xffefe3)
  patch.visible=!!g.s.moviePatch
  screen.material.color.setHex(screen.material.map?0xffffff:0x17262a)
  led.material.color.setHex(on?0x7affca:0xff6740)
  key.castShadow=!g.s.low
  tvLight.intensity=on?7+(g.s.less?0:1.12*Math.sin(time*1.79)):0

  // Aisle camera, three-quarter approach and straight-on bezel. Interpolate
  // the lens and target as well as the eye to avoid a snap on the last frame.
  const watch=phase==='watch'?1:phase==='sit'&&!g.s.less?smooth((t-2.62)/.73):0
  const side=phase==='walk'||phase==='approach'||g.s.less?0:phase==='rise'?1-smooth((t-1.03)/.62):smooth(t/.53)
  const follow=1-smooth((aspect-.6)/.76)
  const x=Math.max(-2.37,Math.min(2.37,g.p.x*.68))*follow
  // Frame each lead's ears inside the lower margin, clear of the movie.
  watchEye.y=[2.10,1.88,1.96,2.42][g.pet]??2.35
  eye.set(Math.max(-4.8,-3.45+x),8.42,8.94).lerp(new V(-3.92,4.21,3.98),side).lerp(watchEye,watch)
  focus.set(x,.58,-.12).lerp(new V(-.36,1.08,.47),side).lerp(watchFocus,watch)
  for(const back of backrests)back.visible=watch<.95
  const aisle=Math.max(.47,Math.min(.81,.52/aspect))
  const close=Math.max(.468,Math.min(.89,.41/aspect))
  const lens=Math.max(.258,.357/aspect)
  camera.fov=360/Math.PI*Math.atan((aisle+(close-aisle)*side)*(1-watch)+lens*watch)
  camera.aspect=aspect;camera.position.copy(eye)
  camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function dispose(){
  room.removeFromParent()
  room.traverse(o=>{
   o.geometry?.dispose()
   if(o!==screen)o.material?.map?.dispose()
   o.material?.dispose()
   if(o.isLight)o.dispose()
  })
 }
 return {screen,update,dispose}
}
