import * as T from './vendor/three.module.min.js'
import {site,shapes} from './rockStack.js'

function pebble(s,map){
 // Round each shoulder inside the collision outline. Keep long bearing faces.
 const points=[]
 s.points.forEach(([x,y],i,a)=>{
  const [u,v]=a[(i+a.length-1)%a.length],[r,t]=a[(i+1)%a.length]
  const l=Math.min(.38,.046/Math.hypot(x-u,y-v)),h=Math.min(.38,.046/Math.hypot(x-r,y-t))
  for(const k of [0,.33,.67,1]){
   points.push([x+(u-x)*l*(1-k)**2+(r-x)*h*k*k,y+(v-y)*l*(1-k)**2+(t-y)*h*k*k])
  }
 })
 const xyz=[],uv=[],faces=[],n=points.length
 for(const [z,k] of [[-1,.01],[-.88,.62],[-.57,.91],[0,1],[.57,.91],[.88,.62],[1,.01]]){
  for(const [x,y] of points){
   const j=xyz.length/3,i=j%n===n-1?j-n+1:j+1
   xyz.push(k*x,k*y,z*s.w*.59);uv.push(k*x+.5,k*y+.5)
   if(j>=n)faces.push(j-n,i-n,j,i-n,i,j)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces);geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshStandardMaterial({color:s.color,map,roughness:.94,side:T.DoubleSide}))
}
export function rockView(scene){
 const group=new T.Group()
 group.position.set(site.x,.084,site.z);scene.add(group)
 const c=document.createElement('canvas');c.width=c.height=384
 const ctx=c.getContext('2d');ctx.fillStyle='#f2f0eb';ctx.fillRect(0,0,384,384)
 let seed=487
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<7800;i++){
  ctx.fillStyle=i%3?'#51463a33':'#ffffffbb'
  ctx.beginPath();ctx.ellipse(rand()*384,rand()*384,.3+rand()*2,.4+rand(),rand(),0,7);ctx.fill()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 function disc(x,y,z,w,d,color,alpha=1){
  const m=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}))
  m.rotation.x=-Math.PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);group.add(m);return m
 }
 const patch=disc(0,-.078,.34,2.08,1.35,0xd9ae76)
 patch.material.map=map
 const rim=patch.geometry.attributes.position
 for(let j=1;j<rim.count;j++){
  const k=1+.045*Math.sin(j*Math.PI/4)+.024*Math.cos(j*Math.PI/3)
  rim.setXY(j,rim.getX(j)*k,rim.getY(j)*k)
 }
 const footing=disc(0,-.071,0,.79,.42,0x643822,.38)
 const shelf=pebble({...shapes[0],w:.7,color:0xc79767},map)
 shelf.scale.set(1.44,.31,1.2);shelf.position.y=-.045;group.add(shelf)
 const meshes=shapes.map(s=>pebble(s,map));group.add(...meshes)
 const shadows=shapes.map(()=>disc(0,0,0,.3,.1,0x2a160e,.44))
 const guide=disc(0,0,0,.3,.1,0xffd954,.65)
 const hints=shapes.map(s=>{
  const line=new T.LineLoop(new T.BufferGeometry().setFromPoints(s.points.map(([x,y])=>new T.Vector3(x,y,.36))),new T.LineBasicMaterial({color:0xffe560}))
  group.add(line);return line
 })
 const row=[-1.43,-.56,.21,.86,1.4]
 let current=1
 function display(g){
  const game=g.rocks?.game
  group.visible=!g.home&&g.dist(site.x,site.z)<16
  if(!group.visible)return
  if(current!==(game?.number??1)){
   current=game?.number??1
   const center=game?.stand.x??0,scale=(game?.stand.width??.61)/.61
   shelf.position.x=footing.position.x=center
   shelf.scale.x=1.44*scale;footing.scale.x=.79*scale
   meshes.forEach((m,i)=>{
    const s=game?.stones[i]??shapes[i],line=hints[i]
    const next=pebble(s,map)
    m.geometry.dispose();m.geometry=next.geometry;next.material.dispose()
    line.geometry.dispose()
    line.geometry=new T.BufferGeometry().setFromPoints(s.points.map(([x,y])=>new T.Vector3(x,y,.36)))
   })
  }
  guide.visible=game?.phase==='hold'
  if(guide.visible){
   guide.position.set(game.held.x,game.shadow+.012,.01)
   guide.scale.set(game.held.w*.83,.19,1)
  }
  meshes.forEach((m,i)=>{
   const shadow=shadows[i],hint=hints[i],s=game?.stones[i]??shapes[i]
   const p=game&&[...game.layers,...game.fallen,game.held].find(v=>v?.i===i)
   hint.visible=game?.hint?.i===i
   if(hint.visible){hint.position.set(game.hint.x,game.hint.y,0);hint.rotation.z=game.hint.a}
   const selected=game?.phase==='choose'&&game.selected===i
   const size=p?1:.76
   m.scale.setScalar(size);m.rotation.z=p?.a||0
   const x=p?.x??row[i],y=p?.y??(s.h*size-.076),z=p?0:1.01
   m.position.set(x,y,z)
   if(game&&!p&&i===0&&game.time<.85&&!g.s.less){
    const u=Math.min(1,game.time/.85)
    m.position.x+=.48*(1-u);m.position.z-=.48*(1-u)
   }
   if(game?.held===p&&p&&game.phase==='hold'&&!g.s.less){
    const u=Math.min(1,(game.time-game.tap)*4)
    m.position.lerp(new T.Vector3(row[i],s.h*.79-.076,1.01),(1-u)**2)
   }
   m.material.emissive.setHex(selected?0x533508:0)
   shadow.visible=!p||game.layers.includes(p)
   shadow.position.set(m.position.x,p?y-s.h+.006:-.072,m.position.z)
   shadow.scale.set(size*s.w*.96,size*s.w*.58,1)
  })
 }
 function pose(g,eye,aim,camera){
  const game=g.rocks.game,t=game.time,b=game.beat,i=g.pet,less=g.s.less
  const distance=3.64
  const height=Math.max(3.17,5.02/camera.aspect)
  camera.fov=360/Math.PI*Math.atan(height/(2*distance));camera.updateProjectionMatrix()
  eye.set(site.x,1.36,site.z+distance);aim.set(site.x,.835,site.z)
  const dance=b>=.4&&b<6.4&&!less,end=b>=6.4,beat=(b%.4)/.4,pulse=.5+.5*Math.cos(beat*2*Math.PI)
  const loose=game.fallen.at(-1),tap=t-(game.tap??-5)
  const p={x:site.x-1.36,z:site.z+.04,yaw:1.22,action:'idle',u:0,nod:0}
  if(!less&&t<.94){p.action='sniff';p.u=t/.94;p.yaw=.67+.55*p.u}
  if(!less&&tap<.46){p.action='paw';p.u=tap/.46}
  if(loose){p.nod=.38-.26*loose.y;p.turn=loose.x<-.9?-.76:.25}
  if(game.phase==='balance'){p.tilt=.25;p.nod=-.34}
  if(dance){
   if(i===0)p.nod=.48*pulse-.16
   if(i===1){p.action='paw';p.u=beat}
   if(i===2)p.rockTail=.86*Math.sin(beat*Math.PI*2)
   if(i===3){p.bow=pulse*1.45;p.nod=.22*pulse}
   if(b>=6)p.nod=-.27
  }
  if(end){
   if(i===0||i===3){p.bow=1.65;p.nod=.34}
   else if(i===1){p.action='paw';p.u=.45}
   else p.action='sit'
  }
  const actors=[];actors[i]=p;return actors
 }
 function targets(rocks,camera){
  const game=rocks.game
  rocks.scale=2*Math.tan(camera.fov*Math.PI/360)*3.64/innerHeight
  rocks.stones.forEach((b,i)=>{
   b.hidden=game.phase!=='choose'||!game.loose.includes(i)
   if(b.hidden)return
   const pt=meshes[i].getWorldPosition(new T.Vector3()).project(camera)
   b.style.left=(pt.x+1)*50+'%';b.style.top=(1-pt.y)*50+'%'
   b.style.width=Math.max(42,game.stones[i].w*2/rocks.scale)+'px'
   b.classList.toggle('marked',game.selected===i)
  })
 }
 return {display,pose,targets}
}
