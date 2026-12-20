import * as T from './vendor/three.module.min.js'
import {Batch,at,ivory,navy,berry,gold} from './scenery.js'
import {build,leaf,wood} from './yards.js'
import {creek} from './solids.js'
import {sailboatX,regatta,raceStart} from './moments.js'
import {seedRandom} from './sound.js'
const {bank,far,surface,left,right}=creek,foam=0xd3f9f4
const hulls=[0x209260,0x168cc7,0xe13934,0xf5a129]
function sails(parent,number,color){
 // Slightly bellied, sewn panels with painted numbers. Both sides can be seen from shore.
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=640
 const c=canvas.getContext('2d')
 c.fillStyle='#fffdf2';c.fillRect(0,0,512,640)
 c.fillStyle='#'+color.toString(16).padStart(6,'0')
 c.fillRect(0,558,512,17);c.fillRect(0,585,512,6);c.fillRect(0,36,512,30)
 c.fillStyle='#172f49';c.font='bold 88px Nunito, sans-serif';c.textAlign='center'
 c.save()
 if(number!==7){c.translate(392,0);c.scale(-1,1)}
 c.fillText(String(number),196,376);c.restore()
 c.beginPath();c.arc(189,479,19,0,7);c.fill()
 for(let j=-1;j<=1;j++){c.beginPath();c.arc(189+j*22,442+7*Math.abs(j),9,0,7);c.fill()}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const cloth=new T.MeshLambertMaterial({map,side:T.DoubleSide})
 for(const jib of [false,true]){
  const geo=new T.BufferGeometry(),pos=[],uv=[],tri=[],nx=10,ny=13
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   const v=i/ny,u=j/nx,k=i*(nx+1)+j
   const x=-.034+(jib?-1:1)*(.021+u*(jib?.49:.63)*(1-.994*v))
   pos.push(x,(jib?.205:.296)+v*(jib?1.063:1.226)+.055*u*(1-v),(.088*Math.sin(Math.PI*u)-.11*u)*(1-v)*(jib?-.67:1))
   uv.push(jib?.993-u*(1-v)*.27:.04+u*(1-v)*.94,v)
   if(i&&j)tri.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals()
  let sail=new T.Mesh(geo,cloth);sail.castShadow=true;parent.add(sail)
 }
}
function yacht(sc,index){
 const group=new T.Group(),color=hulls[index]
 sc.add(group);group.name='Sailboat '+index
 const b=new Batch()
 // Loft a pointed bow, rolled gunwales, a fine waterline and a transom.
 const sections=[[-.67,.005,.194],[-.49,.115,.165],[-.24,.176,.149],[.06,.192,.148],[.36,.162,.154],[.58,.119,.167]]
 function panel(a,b1,c,d,tint){
  const base=b.v.length/3,shade=new T.Color(tint)
  const n=new T.Vector3().crossVectors(new T.Vector3().subVectors(new T.Vector3(...b1),new T.Vector3(...a)),new T.Vector3().subVectors(new T.Vector3(...d),new T.Vector3(...a))).normalize()
  for(const p of [a,b1,c,d]){b.v.push(...p);b.n.push(n.x,n.y,n.z);b.c.push(shade.r,shade.g,shade.b)}
  b.i.push(base,base+1,base+2,base,base+2,base+3)
 }
 function section([x,r,h],s){return [[x,-.083,s*r*.31],[x,.032,s*r*.82],[x,.05,s*r*.88],[x,h-.022,s*r],[x,h,s*r]]}
 for(let j=1;j<sections.length;j++){
  const a=sections[j-1],d=sections[j]
  for(let side of [-1,1]){
    const p=section(a,side),q=section(d,side)
    for(let k=0;k<4;k++){
      const pts=[p[k],q[k],q[k+1],p[k+1]]
      panel(...(side<0?pts.reverse():pts),[color,ivory,color,navy][k])
    }
    b.bar(ivory,p[4],q[4],.019)
  }
  panel(section(a,-1)[4],section(a,1)[4],section(d,1)[4],section(d,-1)[4],0xf4d598)
 }
 const aft=sections.at(-1),p=section(aft,1),q=section(aft,-1)
 panel(p[0],p[4],q[4],q[0],color)
 b.pole(navy,-.034,.894,0,.025,1.524)
 b.bar(wood,[-.04,.28,0],[.61,.338,-.11],.024)
 b.bar(navy,[-.646,.187,0],[-.034,1.452,0],.008)
 b.bar(navy,[.558,.164,0],[-.034,1.568,0],.007)
 b.orb(gold,-.034,1.67,0,.059)
 b.box(color,.052,1.597,0,.168,.087,.012)
 b.box(ivory,.124,1.597,0,.018,.087,.014)
 for(let side of [-1,1]){
   b.bar(0x385b69,[.018,.145,.172*side],[-.035,1.379,0],.007)
   for(let x of [-.21,.006,.214])b.orb(ivory,x,.093,.18*side,.045)
 }
 if(index===1){
   // The frog sits on the stern facing the near bank, clear of the boom.
   b.orb(0x50ac43,.39,.25,-.122,.238,.20,.16)
   b.orb(0x89d448,.39,.36,-.167,.289,.164,.163).orb(0xf5e6a4,.39,.32,-.195,.226,.073,.109)
   for(let s of [-1,1]){
    const x=.39+s*.083
    b.orb(0x66b942,x,.433,-.183,.113).orb(ivory,x,.444,-.208,.081).orb(navy,x,.447,-.242,.043)
    b.orb(0x92ce48,.39+.102*s,.184,-.135,.093,.052,.103)
   }
 }
 const hull=b.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 group.add(hull);sails(group,[7,9,2,6][index],color)
 const wake=build(sc,0,0,0,b=>{
  for(let s of [-1,1]){
    b.bar(foam,[-.43,0,s*.133],[.84,0,s*.313],.019)
    b.bar(foam,[.61,0,s*.14],[1.31,0,s*.24],.013)
    for(let k=0;k<9;k++)b.orb(foam,.31+.13*k,.001,s*(.21+.058*Math.sin(k*9)),.072,.008,.042)
  }
 })
 wake.castShadow=false
 return {group,wake}
}
export function waterside(sc,b){
 // One continuous shoreline shared with navigation and the stepping-stone path.
 const r=seedRandom(173)
 const mat=new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform float time;
  void main(){
   float bank=smoothstep(0.,.77,min(p.z-34.61,37.42-p.z));
   vec2 st=p.xz*vec2(2.8,15.);
   float rip=sin(st.y+sin(st.x+time)*.81+time*1.7)*.52+sin(st.y*1.8+st.x-time)*.23;
   float light=pow(max(0.,sin(st.y*2.1+sin(st.x+time)*1.04+time)*cos(st.x*.7-rip)),9.);
   vec3 col=mix(vec3(.127,.58,.55),vec3(.052,.314,.39),bank)+.047*rip;
   gl_FragColor=vec4(col+light*.235,1.);
   #include <colorspace_fragment>
  }`})
 const sheet=new Batch().box(0xffffff,(left+right)/2,surface-.027,(bank+far)/2,right-left,.054,far-bank).mesh(mat)
 sheet.name='Creek surface';sheet.castShadow=false;sc.add(sheet)
 for(let i=0;i<51;i++){
  const x=left+.42+i*.457
  b.orb([0x968e7d,0xb7ab95,0xa59883][i%3],x,.048,far,.57+r()*.38,.18+r()*.21,.43+r()*.25)
  if(i%2===0){
   b.pole(leaf,x,.277,37.24,.027,.53).orb(wood,x,.556,37.24,.061,.223,.061)
   b.bar(leaf,[x,.04,37.25],[x+.12,.386,37.14],.036)
  }
  if(x<7.08||x>13.83)b.orb(0xc0ad83,x,.024,bank+.066,.452+r()*.15,.117,.281)
 }
 for(let i=0;i<9;i++){
  const x=7.5+.75*i
  b.box(0x918776,x,.009,33.94,.753,.062,1.37)
  b.box(i%2?0xb7b5a4:0xd2cbb5,x,.026,33.94,.731,.052,1.354)
 }
 const gate=build(sc,-3.86,surface,36,b=>{
   for(let side of [-1,1]){
    b.orb(berry,0,.064,side*1.25,.214,.218,.222)
    b.pole(ivory,0,.429,side*1.25,.021,.652)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)b.box((i+j)%2?ivory:navy,.038+i*.075,.683-.064*j,side*1.25,.076,.065,.013)
   }
 })
 const fleet=Array.from({length:4},(_,i)=>yacht(sc,i))
 const rings=Array.from({length:3},()=>build(sc,0,0,0,b=>b.shape('ring',foam,0,0,0,1,1,.056,1.57)))
 const wake=build(sc,0,0,0,b=>{
   for(let s of [-1,1])for(let k=0;k<2;k++)b.bar(foam,[s*(.18-k*.044),0,-.064],[s*(.352+k*.064),0,-.66-k*.116],.014)
 })
 return (g,t,id,q,bird)=>{
  const {motion}=g.pref,run=id==='race',released=g.s.flags.boat
  mat.uniforms.time.value=motion?0:t*.84
  gate.visible=run||!!g.s.flags.race
  for(const [i,{group:a,wake:w}] of fleet.entries()){
   const racing=run&&i>0,underway=racing&&q>=raceStart&&q<7.4||!i&&id==='boat'&&q>.95&&q<5.54
   a.visible=i?run||id!=='boat':!run
   const x=i?racing?regatta(q,i-1):7.24-.47*(i-1):id==='boat'?sailboatX(q):released?13.22:8.96
   const z=i?35.24+.779*(i-1):35.41
   a.position.set(x,surface+(motion?0:.013*Math.sin(t*3+i)),z)
   a.rotation.y=i?0:Math.PI
   a.rotation.x=motion?0:.035*Math.sin(t*2.7+i)
   a.rotation.z=motion?0:.023*Math.sin(t*3.06+i)
   w.visible=a.visible&&underway;w.rotation.y=a.rotation.y
   w.position.set(x,surface+.008,z);w.scale.z=1+.09*Math.sin(t*13+i)
  }
  // Always afloat. The goose glides around its cove with the tangent of its path.
  const a=t*.33,rx=.88,rz=.556
  const x=-6.9+rx*Math.sin(a),z=35.93+rz*Math.cos(a)
  bird.position.set(x,surface-.259+(motion?0:.009*Math.sin(t*3)),z)
  bird.rotation.y=Math.atan2(rx*Math.cos(a),-rz*Math.sin(a))
  bird.visible=true;bird.act(t,.21,.26*Math.sin(t*.93),.04)
  wake.position.set(x,surface+.009,z);wake.rotation.y=bird.rotation.y
  for(let [i,m] of rings.entries()){
    const v=((t*.37+i/3)%1),angle=a-v*.73
    m.position.set(-6.9+rx*Math.sin(angle),surface+.008,35.93+rz*Math.cos(angle))
    m.scale.set(.28+v*.89,.25+v*.72,1);m.visible=!motion&&v<.95
  }
 }
}
