import {shrub} from './wildflowers.js'
import * as T from './vendor/three.module.min.js'
import {stem} from './wildflowers.js'
import {Batch,at,shade,tree,bush,fence,mailbox,turf,ivory,berry,pine,gold,navy} from './scenery.js'
import {musicCabinet} from './jukebox.js'
import {edgeTreeX,planks,support,ropePost,tunnels,pots,littleDoor,quilt} from './solids.js'
import {walls,homes,trees,paths,high,wallAt} from './routes.js'
import {neighbor,tire,table} from './homes.js'
import {seedRandom} from './sound.js'
import {clamp,mix,ease} from './roster.js'
import {chimes} from './solids.js'
import {range,by} from './trail.js'
export const wood=0x995538,tan=0xda995c,leaf=0x44784f,aqua=0x54bcae,blue=0x237fa1,red=0xdf4233,pink=0xff938b
export const build=(scene,x,y,z,fn,scale=1,yaw=0)=>{
 let b=new Batch();fn(b)
 let m=at(b.mesh(),x,y,z,scene);m.scale.setScalar(scale);m.rotation.y=yaw;return m
}
export function ball(b,x=0,y=0,z=0,s=1){
 b.orb(red,x,y,z,.44*s)
 b.pole(0x175aab,x,y+.21*s,z,.159*s,.036*s).pole(0x57acea,x,y+.231*s,z,.124*s,.014*s)
}
export function rope(b){
 for(let j=-8;j<=8;j++){
   b.orb(j%2?0xffca2f:0xe28b1f,j*.033,.016*Math.sin(j*1.6),.016*Math.cos(j*1.6),.076,.077,.078)
 }
 for(let k of [-1,1]){
   b.orb(0xffc531,.184*k,0,0,.151,.145,.126).pole(0x137b86,.18*k,0,0,.154,.072)
   for(let i=-2;i<=2;i++)b.bar(0xffd63f,[.24*k,0,0],[.34*k,i*.026,i*.024],.026)
 }
}
function pot(b,x,z,y=0){
 b.pole(0xc96b4d,x,y+.16,z,.38,.32).pole(0xf19563,x,y+.32,z,.45,.08)
 for(let j=0;j<9;j++){
  let a=j*2.4;b.shape('leaf',j%2?leaf:0x7cac38,x+.124*Math.cos(a),y+.45,z+.13*Math.sin(a),.14,.42,.14,.58,a)
  b.orb([pink,ivory,gold][j%3],x+.19*Math.cos(a),y+.56+.08*Math.sin(j),z+.21*Math.sin(a),.117)
 }
}
export function road(b,a,c,w,color,y=.008){
 let [x,z]=a,[u,v]=c
 b.box(color,(x+u)/2,y-.041,(z+v)/2,w,.082,Math.hypot(u-x,v-z)+.26,0,Math.atan2(u-x,v-z))
 b.pole(color,u,y-.04,v,w,.08)
}
function base(scene){
 const r=seedRandom(479),b=new Batch()
 b.box(0x86aa52,12,-.16,12,170,.31,160)
 for(let a of paths)for(let i=1;i<a.length;i++){
   let p=a[i-1],q=a[i];road(b,p,q,2.46,0xc2b678)
   road(b,p,q,1.96,0xe0bf88,.012)
   for(let j=0;j<28;j++){
    let f=r(),x=mix(p[0],q[0],f)+(r()-.5)*2.36,z=mix(p[1],q[1],f)+(r()-.5)*2.36
    b.shape('bloom',j%2?0xc3a571:0xf5d698,x,.013,z,.042+r()*.088,.016,.059)
   }
 }
 for(let j=0;j<13;j++)b.box(j%2?0xcdab88:0xe1bf99,0,.006,2.38+j*.497,1.77,.04,.463)
 scene.add(b.mesh(turf))
 const sky=new Batch(),clouds=new Batch()
 for(let j=0;j<63;j++){
   let a=j*2.4,d=42+r()*19,x=13+Math.sin(a)*d,z=14+Math.cos(a)*d
   // The backdrop's shrubs and hills must stay beyond the garage corner.
   if(x<0&&z<0){
     d=Math.max(d,Math.min(47/-Math.sin(a),41/-Math.cos(a)))
     x=13+Math.sin(a)*d;z=14+Math.cos(a)*d
   }
   sky.orb([0x557970,0x719588,0x7295a1][j%3],x,-3,z,17+r()*18,14+r()*13,23)
   for(let n=0;n<3;n++)clouds.orb(ivory,x+n*3,11+Math.sin(j)*3+n%2,z,10,3.3,5)
   for(let i=0;i<3;i++)sky.shape('leaf',[0x50825a,0x316556,0x649354][i],13+(x-13)*.76,1.48+i,14+(z-14)*.76,7,6,6)
 }
 const drift=clouds.mesh()
 drift.castShadow=false;scene.add(drift)
 let m=sky.mesh();m.castShadow=false;scene.add(m)
 const env=new T.Mesh(new T.SphereGeometry(88,30,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{high:{value:new T.Color(0x6fc5ec)},low:{value:new T.Color(0xffeed0)}},
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float h;uniform vec3 high,low;void main(){gl_FragColor=vec4(mix(low,high,smoothstep(-.16,.56,h)),1.);\n#include <colorspace_fragment>\n}'
 }))
 at(env,12,0,12,scene);env.renderOrder=-20
 return {drift,high:env.material.uniforms.high.value,low:env.material.uniforms.low.value}
}
function rail(b,x,z,w,d,h){
 let along=w<d,len=Math.max(w,d),n=Math.ceil(len/.29)
 for(let y of [.22,.68])b.box(wood,x,y,z,w,.11,d)
 for(let i=0;i<n;i++){
  const t=(i+.5)*len/n-len/2,a=along?x:x+t,c=along?z+t:z
  b.box(i%3?ivory:0xfff0d2,a,h/2,c,along?.1:.2,h,.12+(along?.08:0))
  for(let y of [.22,.68])b.shape('bloom',0xb39872,a+(along?.051:0),y,c+(along?0:.061),.025,.025,.025)
  b.box(0xffe8b9,a,h,c,along?.101:.147,.146,along?.146:.12,along?.785:0,0,along?0:.785)
 }
}
function structure(b){
 // A conservatory, open roof beams and an enclosed link to the workshop.
 for(let j=0;j<22;j++)b.box(j%3?0xd39862:0xe4ae75,11.5,.012,22+j*.195,7,.039,.19)
 for(let i of [-1,1])b.box(wood,11.5,2.7,24+1.07*i,7.28,.2,2.59,-.255*i)
 for(let z of [22,26.17])for(let x of [8,10,12,15])b.box(ivory,x,1.25,z,.18,2.52,.18)
 for(let w of walls.filter(o=>o.type==='sun'||o.type==='link')){
  let {x,z,d,w:l}=w
  b.box(0x93bdad,x,.46,z,l,.91,d)
  for(let y of [.92,1.74,2.39])b.box(ivory,x,y,z,l+.055,.12,d+.055)
  let n=Math.ceil(Math.max(l,d)/.82)
  for(let i=0;i<=n;i++)b.box(ivory,x+(l>d?l*(i/n-.5):0),1.59,z+(d>l?d*(i/n-.5):0),.1,1.76,.1)
 }
 b.box(0x77a6af,-6.17,2.58,-1.7,1.9,.16,4)
 for(let i=0;i<15;i++)b.box(tan,-6.15,.001,-.24*i,1.6,.055,.234)
 b.box(0x155c69,11.7,.038,24,3.75,.022,2.3)
 for(let n of [-1,1])b.box(0xf7c773,11.7,.056,24+n,3.45,.014,.043)
 b.box(wood,12.5,.23,25.6,2.4,.41,.76).orb(pink,12.5,.52,25.54,2.38,.37,.91)
 b.box(wood,14.78,1.18,23,.14,2.34,1.78).box(0xa1d4df,14.689,1.2,23,.07,2.12,1.6)
 for(let p of pots)pot(b,...p)
 for(let i=0;i<10;i++)b.box(i%2?ivory:aqua,-2.37,.113,.52+i*.14,2.62,.023,.14)
 b.orb(0xb35635,2.7,.075,4,1.85,.18,1.5).orb(tan,2.7,.15,4,1.57,.12,1.24)
 b.pole(0x306a6e,16,.079,27,1.75,.13).pole(0x4b9994,16,.134,27,1.74,.05)
 const post=ropePost
 b.pole(wood,post.x,post.h/2,post.z,.28,post.h)
 for(let i=0;i<24;i++)b.pole(i%2?0xeaaf71:0xf1cf85,post.x,.12+i*.04,post.z,post.r*2,.038)
 // Low playhouse with a knothole and high boardwalk.
 for(let i of [-1,1])for(let j of [-1,1])b.pole(wood,10+i*1.22,.8,14+j, .14,1.6)
 b.box(tan,10,1.6,14,3,.2,2.6)
 b.shape('ring',wood,10,1,14.78,.79,.79,2.3)
 for(let i of [-1,1])b.box(berry,10+.84*i,3.49,14.2,2.08,.16,3.3,0,0,-.4*i)
 for(let i of [-1,1])b.box(wood,10+i*1.21,2.36,15,.14,1.54,.14)
 for(let {x,z,w,d,y,yaw,j} of planks)b.box(j%3?tan:0xc08250,x,y-.074,z,w,.135,d,0,yaw)
 for(let [x,z,h] of support)b.pole(wood,x,h*.5,z,.108,h)
 // Chimes hang from the underside of each walkway, above the jumping dogs.
 for(const [x,z,top] of chimes){
   b.box(wood,x,top-.026,z,.713,.052,.11)
   for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.152,length=.211+.047*i
    b.pole(navy,u,top-.077,z,.011,.067)
    b.pole(i%2?0xf2c053:0xc4d9e1,u,top-.11-length/2,z,.058,length)
    b.orb(0xb17b38,u,top-.11-length,z,.063,.022,.063)
   }
 }
 b.box(wood,10,1.18,15,.34,2.32,.35);b.orb(tan,10,1.826,14.6,1.36,.248,.85)
 for(let j=0;j<4;j++)b.shape('ring',j%2?wood:tan,10,1.804+j*.049,14.6,1.31,.83,.65,1.57)
 ball(b,9.74,2.104,14.42,.87)
 b.orb(0x309fa8,10.24,2.057,14.48,.46,.336,.33).orb(0x4bbdbc,10.146,2.265,14.381,.289)
 b.orb(gold,10.055,2.244,14.266,.165,.091,.142)
 for(let k of [-1,1])b.orb(navy,10.146+k*.089,2.309,14.273,.043)
}
// A cream casing, a recessed blue plank door and a low brass push paddle.
// The door and its hardware share a real hinge, including after the scene.
function hedgeDoor(scene,frame){
 const {x,z,width:w,latch,face}=littleDoor
 const enamel=0x15668a,light=0x2989aa,shade=0x104459,brass=0xf6ac30,edge=0xeab16b
 for(let side of [-1,1]){
   frame.box(wood,side*1.095,.89,z,.22,1.78,.52)
   frame.box(ivory,side*1.095,.86,z-.28,.218,1.72,.11)
   frame.box(ivory,side*1.095,.86,z+.28,.218,1.72,.11)
   frame.box(edge,side*1.095,.125,z,.253,.25,.691)
   frame.box(edge,side*1.095,1.61,z,.274,.095,.699)
 }
 frame.box(ivory,0,1.74,z,2.446,.21,.66).box(wood,0,1.885,z,2.6,.082,.78)
 frame.box(edge,0,1.817,z,2.519,.077,.73)
 frame.box(0xc38a4a,0,.018,z,2,.039,.6)
 const hinge=build(scene,x,0,z,b=>{
   const mid=w/2
   b.box(shade,mid,.472,0,w,.871,.105)
   for(let n=0;n<7;n++){
     const u=.136+(n+.5)*(w-.272)/7
     b.box(n%2?enamel:light,u,.468,0,(w-.272)/7-.009,.766,.133)
   }
   for(let x of [.078,w-.078])b.box(enamel,x,.831,0,.156,1.56,.188)
   for(let y of [.117,.881,1.529])b.box(enamel,mid,y,0,w,.154,.185)
   // Real openings between the mullions let the puppy peek through.
   for(let dx of [-.823,-.277,.277,.823])b.box(ivory,mid+dx,1.2,0,.056,.514,.148)
   for(let y of [.971,1.436])b.box(ivory,mid,y,0,w-.259,.061,.148)
   for(let y of [.272,1.329]){
     b.pole(navy,0,y,-.11,.082,.244)
     b.box(navy,.193,y,-.109,.393,.098,.045)
     for(let u of [.09,.313])b.orb(brass,u,y,-.138,.046)
   }
   const cx=latch-x
   b.box(shade,cx,.414,-.095,.285,.397,.065)
   b.box(brass,cx,.414,-.127,.24,.339,.04)
   b.bar(wood,[cx,.41,-.121],[cx,.41,face-z+.071],.086)
   b.orb(brass,cx,.41,face-z+.07,.285,.221,.141)
   b.orb(0xffdf73,cx,.456,face-z+.012,.119,.05,.035)
   b.orb(brass,cx,.414,.173,.217,.194,.149)
   for(let side of [-1,1]){
     const p=side*.084
     b.orb(ivory,.822,.397,p,.392,.253,.055)
     for(let k of [-1.5,-.5,.5,1.5])
       b.orb(ivory,.822+k*.129,.638-.033*k*k,p,.096,.138,.054,0,0,-k*.23)
   }
 })
 hinge.name='Hedge door'
 return hinge
}
export function environment(scene){
 let sky=base(scene),b=new Batch(),r=seedRandom(62),doors=[],detail=[]
 for(let [type,x,z,yaw] of homes){
   let m=build(scene,x,0,z,a=>neighbor(a,type),1,yaw)
   shade(scene,x,z,10,7,.47,.016)
 }
 for(let w of walls){
  let {x,z,w:l,d,h,type}=w
  if(type==='hedge'){
   b.box(0x305334,x,h*.31,z,l>d?l-.18:l*.52,h*.62,d>l?d-.18:d*.52)
   let n=Math.ceil(Math.max(l,d)/.67)
   for(let j=0;j<n;j++){
    let t=(j+.5)/n-.5
    shrub(b,x+(l>d?l*t:0),0,z+(d>l?d*t:0),l>d?1.25:Math.max(l+.21,1.32),1.49+r()*.19,d>l?1.25:Math.max(d+.21,1.32),14)
   }
  }else if(type==='fence')rail(b,x,z,l,d,h)
  else if(w.gate==='flap')doors.push([hedgeDoor(scene,b),w])
  else if(w.gate){
    let m=build(scene,x,0,z,q=>{
     q.box(w.gate==='invite'?0x4e9384:0xa45b37,0,h/2,0,l,h,d)
     for(let i=0;i<3;i++)q.box(0xedb881,0,.13+.49*i,0,l+.042,.07,d+.043)
     for(let k of [-1,1]){
       let a=l>d
       q.orb(ivory,a?0:k*.18,.52,a?k*.19:0,.35,.28,.35)
       for(let n of [-1,0,1])q.orb(ivory,a?n*.17:k*.18,.76-.055*Math.abs(n),a?k*.19:n*.17,.129)
     }
    });doors.push([m,w])
  }
 }
 // Permit play within the three-sided breezeway.
 structure(b)
 const updateMusic=musicCabinet(scene)
 for(let [x,z,s] of trees){
   tree(b,x,z,s,r,r()<.43);shade(scene,x,z,4.1,3.8,.57,.022)
 }
 for(let i=0;i<25;i++){
  let x=edgeTreeX(i),z=-7+i*1.86
  tree(b,x,z,2+r()*1.9,r,i%5===0)
 }
 for(let [x,z] of [[-4,8],[2.3,9],[4.4,9],[-2.3,22],[3.7,22],[8.7,21.6],[15.99,21.8],[-6.7,15],[6,5],[19,32.8],[23,6],[26,6],[6,25],[-2,32],[30,6]]){
  bush(b,x,0,z,1.84,r);shade(scene,x,z,2.2,2,.45,.022)
 }
 mailbox(b,1.98,8);mailbox(b,-6.3,20)
 build(scene,-.66,0,17,tire,1.74)
 // A low route branches off the main path, with dog-height exits at each end.
 for(let [x,z] of tunnels){
   for(let i=0;i<5;i++){
     let u=z+i*.28
     b.shape('ring',i%2?0xd45935:0xe99736,x,.56,u,1.94,1.94,2.12)
     b.box(wood,x,.009,u,1.52,.053,.275)
   }
 }
 // Wood platform and cloth cat door at the cross-path.
 for(let i=0;i<7;i++)b.box(i%2?0xc28a55:tan,30.03+i*.54,.013+i*.0297,29.19,.548,.052,1.39,0,0,.054)
 for(let k of [-1,1]){
   b.box(tan,17,.57,17+k*1.52,.31,1.21,.114)
   b.shape('cone',pink,17,1.39,17+k*1.52,.33,.49,.34)
 }
 let terrain=b.mesh();scene.add(terrain)
 // Leave room for wind-bent blades and flower clusters along the cloth and patio edges.
 const covered=(x,z)=>Math.hypot(x-by.trade.x,z-by.trade.z)<.71||Math.abs(x-quilt.x)<quilt.w/2+1.52&&Math.abs(z-quilt.z)<quilt.d/2+1.07||
   x>31.6&&x<37.2&&z>29.05&&z<31.13||x>13.5&&x<21.91&&z>28.65&&z<33.17||tunnels.some(([u,v])=>Math.abs(x-u)<1.16&&Math.abs(z-v-.56)<.9)
 // Recycle a small set of high density ground cells. Premade instanced grass bends near feet.
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:false})
 const foot={value:new T.Vector3()},wind={value:0}
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{foot,wind})
  sh.vertexShader='uniform vec3 foot;uniform float wind;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
  vec3 transformed = vec3(position); vec3 dp = instanceMatrix[3].xyz-foot;
  transformed.x += position.y*(.14*sin(wind+instanceMatrix[3].z*3.+instanceMatrix[3].x*.74)+.94*(1.-smoothstep(.18,.72,length(dp.xz))));`)
 }
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute([-.14,0,0,.14,0,0,.27,1,0],3));blade.computeVertexNormals()
 const grass=new T.InstancedMesh(blade,mat,7200),a=new T.Object3D()
 grass.frustumCulled=false;scene.add(grass)
 let cell=''
 function stream(p,low,t){
  let id=Math.floor(p.x/4)+','+Math.floor(p.z/4)+low
  foot.value.set(p.x,p.y,p.z);wind.value=t*1.9+.56*Math.sin(t*.61)
  if(cell===id)return
  cell=id
  let r=seedRandom(601),n=0
  for(let j=0;j<(low?1300:7200);j++){
   let x=Math.floor(p.x/4)*4+r()*22-9,z=Math.floor(p.z/4)*4+r()*22-9
   if(x>8&&x<15&&z>22&&z<26.4||z<2.2&&z>-4.3&&x>-12&&x<6||z>33&&z<37.56&&x>-10&&x<15)continue
   let path=paths.some(line=>line.some(([u,v],i)=>{
    if(!i)return false
    let [a,b]=line[i-1],dx=u-a,dz=v-b,k=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    return (x-a-dx*k)**2+(z-b-dz*k)**2<1.39
   }))
   if(path||covered(x,z))continue
   let h=.076+r()*.154
   a.position.set(x,0,z);a.scale.setScalar(h);a.rotation.y=r()*6.28;a.updateMatrix()
   grass.setMatrixAt(n,a.matrix);grass.setColorAt(n++,new T.Color([0x67963c,0x95b54e,0xb5c74d,0x40743b][j%4]))
  }
  grass.count=n;grass.instanceMatrix.needsUpdate=true;if(n)grass.instanceColor.needsUpdate=true
 }
 let cells=new Map()
 function flowerCell(x,z){
   let b=new Batch(),r=seedRandom(21*x+157*z)
   for(let j=0;j<20;j++){
     let u=x*8+8*r(),v=z*8+8*r()
     // Keep the apple visitor's resting spot clear in both the film and album.
     if(Math.abs(u-37.15)<1.03&&Math.abs(v-15.91)<.76)continue
    if(v>21&&v<27&&u>7&&u<16||v>33||v<2.2&&u<5.7||covered(u,v)||wallAt(u,v,{flags:{},routes:[]},0,.01))continue
     if(paths.some(line=>line.some(([a,c],i)=>{
       if(!i)return false
       let [x,z]=line[i-1],dx=a-x,dz=c-z,q=clamp(((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz))
       return Math.hypot(u-x-dx*q,v-z-dz*q)<1.58
     })))continue
     for(let k=0;k<6;k++){
       let a=u+.2*Math.cos(k*1.1),c=v+.21*Math.sin(k*1.1)
       if(k===0&&j%3===0){stem(b,a,0,c,.24,.03,.02,.087,j%2?0xff87a0:ivory,u+v);continue}
       b.shape('bloom',k%2?0x69963f:0x618735,a,k===0?.2:.073,c,.11,k===0?.107:.21,.103,.35,k)
     }
   }
   let m=b.mesh();m.castShadow=false;scene.add(m);return m
 }
 return {sky,step(g,p,t){
   updateMusic(g,p,t)
   for(let [m,w] of doors){
     if(w.gate==='flap'){
       const shake=g.scene==='swing'?Math.max(0,1-Math.abs((g.show.t-3.17)*2.2)):0
       const open=g.scene==='flap'?ease(1.03,2.19,g.show.t):Number(!!g.s.flags.flap||g.s.routes.includes('flap'))
       m.rotation.y=-Math.PI/2*open+shake*.066*Math.sin(t*27)
       continue
     }
     if(w.gate==='prism'){
       // This sliding gate also opens for the friend after the porch bell.
       // Chester can slip through on his own before anyone rings the bell.
       const gap=g.s.pet===2&&!g.scene?1-ease(.49,1.64,Math.hypot(p.x-w.x,Math.max(0,Math.abs(p.z-w.z)-1.5))):0
       const open=g.scene==='prism'?ease(2.33,4.16,g.show.t):
         g.s.flags.prism||g.s.routes.includes('prism')?1:
         g.scene==='porch'?ease(2.32,3.51,g.show.t):g.s.flags.porch?1:gap
       m.visible=open<1
       m.position.set(w.x,0,w.z+3.25*open)
       continue
     }
     m.visible=!g.s.routes.includes(w.gate)&&!g.s.flags[w.gate]||g.scene===w.gate
     m.rotation.x=g.scene===w.gate?-1.54*clamp((g.show.t-.34)/1.42):0
     m.position.y=g.scene===w.gate?.78*(1-Math.cos(m.rotation.x)):0
     m.position.z=w.z-.60*Math.sin(m.rotation.x)
   }
   const breeze=g.pref.motion?0:t
   sky.drift.rotation.y=breeze*.006
   stream(p,g.pref.low,breeze)
   let cx=Math.floor(p.x/8),cz=Math.floor(p.z/8),size=g.pref.low?1:2,added=0
   for(let [k,m] of cells)if(Math.abs(m.userData.x-cx)>size||Math.abs(m.userData.z-cz)>size){m.removeFromParent();m.geometry.dispose();cells.delete(k)}
   for(let x=cx-size;x<=cx+size&&added<2;x++)for(let z=cz-size;z<=cz+size&&added<2;z++){
     let k=x+','+z
     if(!cells.has(k)){let m=flowerCell(x,z);m.userData={x,z};cells.set(k,m);added++}
   }
 }}
}
