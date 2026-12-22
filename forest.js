import {shrub,rootFlare} from './wildflowers.js'
// Fern Hollow. Geometry and habitat placement are seeded, so the same forest
// can be used by the renderer, path planner, replay and offline illustrations.
import * as T from './vendor/three.module.min.js'
import {stem} from './wildflowers.js'
import {Batch} from './scenery.js'
import {seedRandom} from './sound.js'
import {clamp,mix,ease} from './roster.js'

const TAU=2*Math.PI,{cos,sin,abs,hypot}=Math
const trail=[[0,-5],[0,2],[0,5],[-4,9],[-6,14],[-4,18],[2,22],[5,26],[3,29],[0,32],[0,38],[-4,42],[-6,46],[-3,50],[4,54],[6,57],[3,60],[0,64]]
function nearPath(x,z){
 let nearest=1e4
 for(let i=1;i<trail.length;i++){
  const [a,b]=trail[i-1],dx=trail[i][0]-a,dz=trail[i][1]-b
  const f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
  nearest=Math.min(nearest,(x-a-f*dx)**2+(z-b-f*dz)**2)
 }
 return Math.sqrt(nearest)
}
export const walls=[]
function barrier(x,z,w,d,h){walls.push({x,z,w,d,h})}
barrier(6.6,8.7,6.45,5.52,5.67)
// Keep the planting exclusions until grow() finishes.
const stepsIndex=walls.length
barrier(6.6,5.52,3.74,.85,.39)
barrier(-8.52,22.4,3.65,3.53,2.32)
const tentIndex=walls.length
barrier(-4.63,26.6,3.23,3.48,2.32)
barrier(-3.72,23.48,1.27,1.28,.51)
barrier(-7.95,25.46,2.39,.48,.52)
barrier(5,37.9,4.16,.91,.68)
for(const side of [-1,1])barrier(1.76*side,34.5,.154,5.69,1.02)

const free=(x,z,r=0)=>walls.every(o=>abs(o.z-z)>o.d*.5+r||abs(o.x-x)>o.w*.5+r)
const forestFloor=(x,z)=>z< -9
 ? Math.max(0,Math.max(abs(x)-10,abs(z+24)-9))*.19
 : Math.max(0,abs(x)-12.4)*(.28+.13*sin(z*.27+x*.22))+.43*Math.max(0,-z-2)
const grove=[],outcrops=[]
function grow(){
 const r=seedRandom(4894)
 function tree(x,z,s,kind,far=false){
   const rad=(kind===1?.021:.037)*s
   if(!far){
     if(!free(x,z,.87)||nearPath(x,z)<3.5+rad)return
     barrier(x,z,rad*2,rad*2,s)
   }
   grove.push({x,z,y:forestFloor(x,z),s,kind,far})
 }
 // Old trees frame the paths. Birch and fir alternate with deciduous canopy.
 for(const [x,z,h,t] of [[-4.9,3,9.1,0],[4,1.6,7,1],[1.06,11.7,9.7,0],[-10.51,11.48,10,1],[-1.26,15,11,0],[2.45,17.52,9.6,1],[8.37,23.23,9,2],[-2.96,30.1,8,1],[9.17,40,10,1],[-9.98,47.85,9,0],[1.26,46.6,11,2],[9.6,56.9,11,0],[-5.45,61.06,11,0],[7.5,65,12,2]])tree(x,z,h,t)
 for(let k=0;k<320;k++){
   const x=24*r()-12,z=69*r()
   if(abs(z-34.5)<4.5||z>58&&abs(x)<6||x>0&&z>49&&z<56||x>1&&z<6||abs(x)<6.4&&z>19&&z<26||z>37&&z<41&&x>1)continue
   if(grove.some(g=>(x-g.x)**2+(z-g.z)**2<8.1))continue
   tree(x,z,6+r()*4.8,Math.floor(3*r()))
 }
 for(const sign of [-1,1]){
   for(let j=0;j<44;j++){
     const z=-7+j*1.76+r()
     if(abs(z-34.5)<3.7)continue
     tree(sign*(13.4+r()*7.1),z,6+r()*7,j%4===0?0:2,true)
   }
   for(let j=0;j<6;j++)tree(sign*(11+r()*3),-15.3-j*3.38,7+r()*4,j%3,true)
   for(let j=0;j<7;j++)tree(sign*(.3+j*2.85),-12+r()*1.7,6+r()*5,j%3,true)
 }
 for(let j=0;j<17;j++)tree(-17+j*2.25,-35.5-r()*4,7+r()*7,j%3,true)
 for(let j=0;j<90;j++){
   const x=24*r()-12,z=40.25+11*r(),w=.43+2.8*r(),h=w*(.51+r()*.64)
   if(nearPath(x,z)<3+w*.52||!free(x,z,w*.57))continue
   outcrops.push({x,z,w,h});barrier(x,z,w*.97,w*.86,h)
 }
}
grow()
// Only the cabin walls and roof posts obstruct the stair and porch.
walls.splice(tentIndex,1)
for(const s of [-1,1])barrier(-4.63+s*1.16,26.6,.87,3.46,2.32)
barrier(-4.63,28.32,3.18,.1,2.32)
walls.splice(stepsIndex,1)
Object.assign(walls[0],{z:9.1,d:5.16})
for(const side of [-1,1]){
 barrier(6.6+side*2.88,6.03,.23,.24,3)
 barrier(-6+side*.698,46.51,.256,2.15,1.53)
}
// Leave the original random planting sequence intact.
export const burrow={x:-5.23,z:9.62}
barrier(burrow.x,burrow.z,.85,.64,.51)
barrier(-5.65,12.43,.7,.7,1.6)
barrier(-4.52,18.4,.67,.36,.95)
for(const side of [-1,1])barrier(side*1.14,21,.24,.96,1.63)

const pine=0x244d42,moss=0x71934e,oak=0x71452e,cedar=0x94552e,
 maple=0xd5954b,cream=0xf7ddb2,rust=0xbf4833,bronze=0xd69b50,slate=0x354e52

// Polygon strips and tapered branches share a buffer with the finer details.
class Stand extends Batch{
 point(p,c,f=1,n=[0,1,0]){
   const tint=new T.Color(c)
   this.v.push(...p);this.n.push(...n);this.c.push(tint.r*f,tint.g*f,tint.b*f)
 }
 sheet(c,a,b,d,e){
   const u=new T.Vector3(...a),n=new T.Vector3(...b).sub(u).cross(new T.Vector3(...d).sub(u)).normalize().toArray()
   const j=this.v.length/3
   this.point(a,c,.86,n);this.point(b,c,.96,n);this.point(d,c,1,n)
   this.i.push(j,j+1,j+2)
   if(e){this.point(e,c,.93,n);this.i.push(j,j+2,j+3)}
 }
 trunk(c,a,b,ra,rb,count=7){
   const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const side=new T.Vector3(0,0,1).cross(dir)
   if(side.lengthSq()<.01)side.set(1,0,0)
   side.normalize()
   const cross=dir.clone().cross(side)
   const j=this.v.length/3
   for(let i=0;i<count;i++){
     const angle=i*TAU/count,n=side.clone().multiplyScalar(cos(angle)).addScaledVector(cross,sin(angle)).toArray()
     const w=1+.08*sin(i*7.4)
     for(const p of [a,b]){
       const rad=(p===a?ra:rb)*w
       this.point(p.map((v,k)=>v+rad*n[k]),c,(p===a?.74:.94)+.11*cos(i*5),n)
     }
     const l=j+2*i,m=j+2*((i+1)%count)
     this.i.push(l,m,l+1,l+1,m,m+1)
   }
 }
 leaf(c,x,y,z,a,r,h,w){
   const j=this.v.length/3,u=cos(a),v=sin(a)
   this.point([x-v*w,y,z+u*w],c,.51)
   this.point([x+v*w,y,z-u*w],c,.56)
   this.point([x+r*u,y+h,z+r*v],c,1.2)
   this.i.push(j,j+1,j+2)
 }
}

// A single periodic texture supplies fine grain and soft fractal shade. Its
// mip chain keeps the grass, soil, bark, water and sky stable at a distance.
function noiseMap(){
 const n=128,r=seedRandom(814),pixels=new Uint8Array(n*n*4)
 for(let k=0;k<4;k++){
   const d=2**(k*2+1),grid=Float32Array.from({length:d*d},()=>r())
   const at=(a,b)=>grid[a%d+(b%d)*d]
   for(let v=0;v<n;v++)for(let u=0;u<n;u++){
     const x=u*d/n,z=v*d/n,a=x|0,b=z|0,fx=ease(0,1,x-a),fz=ease(0,1,z-b)
     pixels[(u+n*v)*4+k]=255*mix(mix(at(a,b),at(a+1,b),fx),mix(at(a,b+1),at(a+1,b+1),fx),fz)
   }
 }
 const map=new T.DataTexture(pixels,n,n,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
function surface(uniforms,mode){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'forest-'+mode
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   const head='uniform float seasonClock; varying vec3 grovePos;\n'
   const bend=mode==='leaf'? `
     float wind=sin(position.x*.96+seasonClock*1.45+position.z*.47);
     transformed.x+=wind*(1.+.49*sin(seasonClock*.61+position.z*.18))*min(.09,position.y*.025)*(.54+.46*sin(1.87*position.y+seasonClock));
     transformed.z+=cos(position.x*3.7+position.y*2.6+seasonClock*1.68)*min(.064,position.y*.039);`:''
   s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrovePos=position;'+bend)
   const finish=mode==='ground'?`
     vec4 groundFine=texture2D(groveMap,grovePos.xz*.52);
     vec4 dapple=texture2D(groveMap,grovePos.xz*.051+seasonClock*.0018);
     float mottled=smoothstep(.28,.76,dapple.g*.61+dapple.b*.32+groundFine.g*.19);
     diffuseColor.rgb*=mix(vec3(.58,.69,.71),vec3(1.14,1.11,1.02),mottled);
     diffuseColor.rgb*=.73+.24*groundFine.b+.25*groundFine.a+.07*groundFine.g;
   `:mode==='bark'?`
     vec2 barkUV=vec2(grovePos.x+grovePos.z*.81,grovePos.y*.24);
     vec4 bark=texture2D(groveMap,barkUV*.65);
     diffuseColor.rgb*=.55+.44*bark.g+.35*bark.b+.13*bark.a;
   `:`
     vec4 detail=texture2D(groveMap,(grovePos.xz+grovePos.yy*.78)*.144);
     diffuseColor.rgb*=.66+detail.g*.47+detail.b*.26;
   `
   s.fragmentShader=head+'uniform sampler2D groveMap;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+finish)
 }
 return mat
}

// Color is painted into a shared grid, including tree contact shade and the
// banks. The playable strip stays level so paws have a reliable contact plane.
function country(ground,r){
 const xs=[-55,-38,-28,-23,-20,-18,-17,-16]
 for(let x=-15;x<=15;x+=.5)xs.push(x)
 xs.push(16,17,18,20,23,28,38,55)
 for(const [start,end] of [[-53,32],[37,70]]){
   for(let z=start;z<=end;z+=.5){
     for(const [i,x] of xs.entries()){
       const h=forestFloor(x,z)
       const green=clamp(.42+.17*sin(.43*z+x*.3)+.17*cos(x*.54-z*.7)+r()*.28)
       const color=new T.Color(0x427044).lerp(new T.Color(0xa2bd55),green)
       const trailEdge=nearPath(x,z)+.19*sin(z*2.2+x*.4)+r()*.37
       const clearing=Math.min(hypot(x+4,z-24)-3.9,hypot(x-6,z-7)-3.6,
         hypot(x-4,z-55)-1.2,hypot(x,z-64)-1.76,abs(z-34.5)-2.49,70-z)
       const track=Math.min(trailEdge-1.65,clearing*.96+r()*.38)
       color.lerp(new T.Color(0xd9b075).lerp(new T.Color(0xffda9c),r()*.66),1-ease(-.65,.46,track))
       let shade=1-.3*ease(10,16,abs(x))-.42*ease(0,2,-z-6)*ease(0,2,z+14)
       for(const t of grove){
         if(abs(t.x-x)>3||abs(t.z-z)>3)continue
         shade*=mix(.32,1,ease(t.s*.043,t.s*.24,hypot(x-t.x,z-t.z)))
       }
       const j=ground.v.length/3
       ground.point([x,h,z],color,shade)
       if(i&&z>start)ground.i.push(j-1-xs.length,j-1,j,j,j-xs.length,j-1-xs.length)
     }
   }
 }
 for(const [z,dir] of [[32,1],[37,-1],[70,1]]){
   for(let x=-55;x<55;x++){
     const a=forestFloor(x,z),b=forestFloor(x+1,z)
     ground.sheet(0x795739,[x,a,z],[x,-.78,z+dir*.32],[x+1,-.78,z+dir*.32],[x+1,b,z])
   }
 }
}
function evergreen(f,x,y,z,s,r,far){
 const colors=[0x21584d,0x316c50,0x497b4a,0x618a49,0x779e52,0x8fb35a]
 for(let tier=0;tier<(far?4:6);tier++){
   const p=tier/(far?4:6),base=y+s*(.22+.69*p)
   const R=s*(.21-.13*p),n=far?10:20,tip=[x,base+s*.32,z]
   let first,prev
   for(let i=0;i<n;i++){
     const a=i*TAU/n+p*5,w=R*(i%2?.71:1)*(.8+r()*.29)
     const v=[x+cos(a)*w,base+(i%2?.05:.02*r())*s,z+sin(a)*w]
     if(i)f.sheet(colors[tier],v,prev,tip)
     else first=v
     prev=v
     if(!far&&i%2===0){
       for(let k=-1;k<=1;k++){
         f.leaf(colors[tier+1]||colors[5],x+.78*(v[0]-x),v[1]+.45,z+.78*(v[2]-z),a+k*.35,.67,-.51,.14)
       }
     }
   }
   f.sheet(colors[tier],first,prev,tip)
 }
}
function wood(b,f,{x,y,z,s,kind,far},r){
 const birch=kind===1,conifer=kind===2
 const R=s*(birch?.021:.037),trunk=birch?0xe5dbc4:conifer?0x543728:0x6d4432
 const bend=(r()-.5)*.11*s,bx=x+bend,bz=z+sin(x)*.26
 if(far||conifer)b.trunk(trunk,[x,y-.25,z],[x,y+s*.87,z],R,R*.22,far?5:9)
 else {
   b.trunk(trunk,[x,y-.04,z],[x,y+s*.1,z],R*1.38,R,10)
   b.trunk(trunk,[x,y+s*.1,z],[bx,y+s*.46,bz],R,R*.72,10)
   b.trunk(trunk,[bx,y+s*.46,bz],[x,y+s*.86,z],R*.73,.04,8)
 }
 if(!far){
   for(let i=0;i<7;i++)r()
   rootFlare(b,x,y,z,R,trunk)
 }
 if(conifer){evergreen(f,x,y,z,s,r,far);return}
 if(!far&&birch){
   for(let i=0;i<18;i++){
     const a=i*2.4,h=s*(.04+r()*.4),t=clamp((h/s-.1)/.36)
     b.shape('bloom',0x584238,x+t*bend+cos(a)*R*(1-.28*t),y+h,z+t*(bz-z)+sin(a)*R*(1-.28*t),R*1.29,.04+r()*.09,R*.31,0,1.57-a,0)
   }
 }
 const palette=birch?[0x6a8c3b,0x92ad43,0xbec84a,0xd3cb4c]:r()<.21?[0x9b5d2e,0xcc7433,0xe89334,0xf3b746]:[0x345e36,0x538437,0x6b993b,0x93ad40]
 for(let i=0;i<(far?5:8);i++){
   const t=i/(far?4:7),a=2.41*i+x*3,d=(1-t*t)*s*(birch?.17:.25)
   const ex=x+cos(a)*d,ez=z+sin(a)*d,ey=y+(.58+t*.38+r()*.05)*s
   const size=s*(birch?.33:.42)*(.83+r()*.33)
   if(!far){
     const root=[mix(bx,x,t),y+s*(.39+.37*t),mix(bz,z,t)]
     const fork=[mix(root[0],ex,.64),mix(root[1],ey,.42),mix(root[2],ez,.64)]
     b.trunk(trunk,root,fork,R*.58,R*.36)
     b.trunk(trunk,fork,[ex,ey,ez],R*.38,.018,5)
     b.trunk(trunk,fork,[ex+sin(a)*.6,ey-.25,ez-cos(a)*.6],R*.22,.018,5)
   }
   f.shape(far?'bloom':'leaf',palette[Math.floor(2.94*t)],ex,ey,ez,size,size*(birch?.92:.64),size,.12,a,.19)
   if(!far)for(let k=0;k<24;k++){
     const u=k*2.4,w=size*(.37+.07*r()),E=ex+cos(u)*w,Z=ez+sin(u)*w,Y=ey+size*(r()-.62)*.4
     const c=palette[Math.floor(1+2.95*t)]
     f.shape('bloom',c,E,Y,Z,size*.31,size*.26,size*.29,0,u,.23)
     f.leaf(c,E,Y,Z,u,.55,-.48,.19)
   }
 }
}
function fern(f,x,y,z,S,r){
 for(let k=0;k<6;k++){
   const a=k*2.4,S1=S*(.68+r()*.41)
   for(let t=.21;t<1;t+=.17){
     const h=(2*t-t*t*1.34)*S1
     for(const d of [-1,1])f.leaf(k%2?0x6d9f38:0x91b540,x+cos(a)*t*S1,y+h,z+sin(a)*t*S1,a+d*.78,(.38-.25*t)*S1,.12*S1*(1-t),.066*S1)
   }
   f.leaf(0x476d36,x,y,z,a,S1*.52,S1*.73,.069*S1)
 }
}
function bloom(f,x,y,z,r,c){
 const h=.13+r()*.24,d=.058+r()*.051
 const a=x*21+z*9
 stem(f,x,y,z,h,.039*cos(a),.039*sin(a),d,c,a)
}
function undergrowth(f,b,z0,z1,r){
 const home=z0< -9
 for(let i=0;i<(z1-z0)*149;i++){
   const x=33*r()-16.5,z=mix(z0,z1,r())
   if(z>31.83&&z<37.18||z>69.82||home&&abs(x)<9&&abs(z+24)<8)continue
   if(abs(x+4.63)<1.7&&abs(z-26.6)<2)continue
   if(abs(x-6.6)<2.47&&z>4.15&&z<6.45)continue
   const gap=nearPath(x,z)
   if(gap<1.47+r()*.33){
     if(r()<.16)b.shape('bloom',r()>.5?0xbd905e:0xe2c297,x,.005,z,.06+r()*.14,.018,.056+r()*.08,.08,x,.02)
     continue
   }
   if(abs(z-34.5)>3.23&&!free(x,z,.14))continue
   // Consume the same random samples in the clearing so the rest of the forest stays put.
   const patch=abs(x-3.32)<2.18&&z>47.3&&z<50.95
   const y=forestFloor(x,z),s=(.22+.48*r())*mix(.41,1,ease(1.5,3,gap))
   const green=sin(z*.8+cos(1.54*x))>.23?0xb4ca56:r()<.45?0x619143:0x8cb64a
   if(patch){
     for(let k=0;k<8;k++)r()
     if(i%53===0&&gap>2.42)for(let k=0;k<6;k++)r()
     if(i%27===0&&gap>1.79&&gap<5.5)for(let k=0;k<11;k++)r()
     continue
   }
   for(let k=0;k<4;k++)f.leaf(green,x,y-.027,z,k*2.4+x,s*(.12+r()*.4),s*(.26+r()*.54),s*.078)
   if(i%53===0&&gap>2.42)fern(f,x,y,z,s*1.27,r)
   if(i%27===0&&gap>1.79&&gap<5.5||home&&i%21===0){
     const color=[0xfffaf0,0xe693d5,0xffc324,0xa68df2,0xff7e45][Math.floor(r()*5)]
     for(let j=0;j<5;j++)bloom(f,x+cos(j*2.4)*.24,y,z+sin(j*2.4)*.27,r,color)
   }
   if(i%17===0&&gap>3.12&&abs(x)>5.7&&!home){
     const w=s*(1+r()*1.5)
     for(let j=0;j<4;j++){
       const a=2.4*j
       const height=w*(.75+r()*.38)
       if(abs(x-6.6)<2.48&&z>1&&z<5.1)continue
       if(!j)shrub(f,x,y,z,w+.76,.28+height*.62,w+.76,14)
     }
   }
 }
}

// Colors passed to shaders are in linear working space. Keep the same output
// transform as the pets, including when rendering to a picture-book target.
const finishColor=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const common=`
 uniform sampler2D groveMap;
 uniform float seasonClock, shower, twilight;
 uniform vec3 horizon, zenith, sunTint;
 varying vec3 vWorld;
`
function lake(scene,uniforms){
 const material=new T.ShaderMaterial({
   uniforms,vertexShader:`
     varying vec3 vWorld;
     void main(){
       vec4 w=modelMatrix*vec4(position,1.);
       vWorld=w.xyz;
       gl_Position=projectionMatrix*viewMatrix*w;
     }`,
   fragmentShader:common+`
     void main(){
       vec2 loc=vWorld.xz;
       float creek=1.-step(56.,loc.y);
       float edge=mix(loc.y-70.,2.5-abs(loc.y-34.5),creek);
       float t=seasonClock;
       vec2 flow=loc*vec2(.22,.52)-vec2(t*.061,t*.011);
       vec4 ripple=texture2D(groveMap,flow);
       vec4 largeWave=texture2D(groveMap,flow*.29+vec2(.05*t,-.04*t)+ripple.g*.03);
       vec3 ray=normalize(cameraPosition-vWorld);
       float bright=smoothstep(.62,.89,ripple.g*.38+ripple.b*.37+largeWave.g*.49);
       float sky=pow(1.-max(0.,ray.y),3.);
       float band=largeWave.g*.63+ripple.g*.37;
       vec3 deep=mix(vec3(.018,.176,.211),vec3(.054,.127,.195),twilight);
       vec3 shallow=mix(vec3(.143,.57,.47),vec3(.28,.35,.4),twilight);
       vec3 color=mix(shallow,deep,smoothstep(.22,2.3,edge+band-.43));
       color=mix(color,horizon,.51*sky+.19*band);
       color*=.76+.4*band;
       color*=1.-.46*creek*(1.-smoothstep(1.4,2.33,abs(loc.x+.23)));
       float sunPath=1.-smoothstep(.04,.38,abs(ray.x+.31+band*.26));
       color+=sunTint*bright*mix(.21,.89,sky)*(.43+sunPath*twilight*1.69);
       color+=vec3(.43,.62,.61)*(1.-smoothstep(.11,.34,edge-.16*band));
       color=mix(color,horizon,.65*smoothstep(16.,69.,length(vWorld-cameraPosition)));
       gl_FragColor=vec4(color,1.);
       `+finishColor+`
     }`
 })
 for(const [z,w,d] of [[34.5,111,5.12],[105,185,70.3]]){
   const water=new T.Mesh(new T.PlaneGeometry(w,d),material)
   water.name='Ripples'
   water.position.set(0,-.29,z);water.rotation.x=-Math.PI*.5
   scene.add(water)
 }
}
function panorama(scene,uniforms){
 // Layered foothills use the view ray. They remain beyond the playable
 // valley even when seen from high on Kiki's lookout or on a rotated camera.
 const sky=new T.Mesh(new T.SphereGeometry(1,36,20),new T.ShaderMaterial({
   uniforms,side:T.BackSide,depthWrite:false,vertexShader:`
     varying vec3 vWorld;
     void main(){
       vWorld=position;
       vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
       gl_Position=p.xyww;
     }`,
   fragmentShader:common+`
     float crest(vec2 q){
       return .047+.065*abs(sin(q.x*3.3+q.y*2.31))+
         .131*abs(sin(q.x*7.4+q.y*4.4))+.017*sin(34.*q.x-26.*q.y)+.01*cos(77.*q.x);
     }
     void main(){
       vec3 v=normalize(vWorld);
       vec3 sky=mix(horizon,zenith,smoothstep(.036,.64,v.y));
       vec2 w=v.xz/max(.19,v.y+.11)*.22;
       vec4 cloud=texture2D(groveMap,w+vec2(.0031,.0014)*seasonClock);
       float highCloud=texture2D(groveMap,w*1.65-vec2(.001,.002)*seasonClock).r;
       float haze=smoothstep(.44,.79,highCloud*.14+cloud.r*.28+cloud.g*.44+cloud.b*.13+cloud.a*.083);
       sky=mix(sky,mix(horizon,vec3(1.),.42),haze*.74);
       vec3 sun=normalize(vec3(.31,.58-.374*twilight,1.));
       float r=length(sun-v);
       float glow=exp(-3.9*r)*.87+exp(-13.*r)*.84;
       sky+=sunTint*(1.-shower)*(glow+1.-smoothstep(.049,.053,r));
       vec2 q=normalize(v.xz+vec2(.0001));
       float c=crest(q),fog=smoothstep(-.02,.21,v.y);
       vec3 cliff=mix(vec3(.17,.338,.404),vec3(.29,.16,.233),twilight);
       float slope=smoothstep(-.01,.01,crest(q+.004)-c);
       vec3 peak=mix(cliff,horizon,.36+.18*slope);
       peak=mix(peak,horizon,.49*smoothstep(.173,.224,v.y+.39*(v.y-c)));
       sky=mix(sky,peak,1.-smoothstep(c-.002,c,v.y));
       c=.43*crest(q+vec2(.52,.75))+.018;
       sky=mix(sky,mix(cliff,horizon,.19),1.-smoothstep(c-.002,c,v.y));
       float ridge=.27*crest(q+vec2(2.,.2))+.011*sin(q.x*515.+q.y*923.);
       sky=mix(sky,cliff*(.77+.17*fog),1.-smoothstep(ridge-.004,ridge,v.y));
       gl_FragColor=vec4(mix(horizon,sky,smoothstep(-.04,.034,v.y)),1.);
       `+finishColor+`
     }`
 }))
 sky.name='Smoky mountains'
 sky.frustumCulled=false;sky.renderOrder=3
 scene.add(sky)
}
import {passingCloud} from './ramble.js'
function weather(scene,uniforms,r){
 // World-space points drift slowly. They become golden fireflies at sundown.
 const positions=[]
 for(let k=0;k<612;k++)positions.push(26*r()-13,.21+r()*2.7,-5+76*r())
 const dustGeometry=new T.BufferGeometry()
 dustGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const dust=new T.Points(dustGeometry,new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     uniform float seasonClock,twilight;
     varying float flicker;
     void main(){
       float t=seasonClock,x=position.x;
       vec3 p=position+.29*vec3(cos(t*.73+position.z),.57*sin(t+x),sin(.54*t+x));
       vec4 pos=modelViewMatrix*vec4(p,1.);
       flicker=(.43+.44*sin(t*1.7+x*7.))*(1.-smoothstep(6.,17.,-pos.z))*smoothstep(.1,1.,-pos.z);
       gl_PointSize=clamp((20.+108.*twilight)/max(1.,-pos.z),1.,38.);
       gl_Position=projectionMatrix*pos;
     }`,
   fragmentShader:`
     varying float flicker;
     uniform float twilight;
     void main(){
       float r=2.*length(gl_PointCoord-.5);
       float aura=exp(-r*3.1)+.84*(1.-smoothstep(.11,.28,r));
       gl_FragColor=vec4(1.,.79,.154,flicker*aura*(.49+.51*twilight));
       `+finishColor+`
     }`
 }))
 dust.name='Fireflies'
 scene.add(dust)
 const drops=[],delta=[]
 for(let i=0;i<980;i++){
   const x=23*(r()-.5),z=23*(r()-.5),y=r()*10
   drops.push(x,y,z,x,y,z)
   delta.push(0,.079+r()*.19)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 geo.setAttribute('delta',new T.Float32BufferAttribute(delta,1))
 const rain=new T.LineSegments(geo,new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,
   vertexShader:`
     attribute float delta;
     uniform float seasonClock;
     varying float alpha;
     void main(){
       float y=mod(position.y-seasonClock*7.,10.)+delta;
       vec2 xz=mod(position.xz-cameraPosition.xz+11.5,23.)-11.5;
       vec3 p=vec3(xz.x+y*.15,y,xz.y);
       alpha=.32*smoothstep(.75,3.,length(p-cameraPosition+vec3(cameraPosition.x,0.,cameraPosition.z)))*(1.-smoothstep(8.,11.,length(xz)));
       p.xz+=cameraPosition.xz;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying float alpha;
     uniform float shower;
     void main(){gl_FragColor=vec4(.71,.85,1.,alpha*shower);}`
 }))
 rain.frustumCulled=false;rain.name='Rain'
 scene.add(rain)
 // Sunbeams fade before reaching the camera. Ribbons grouped in small pairs
 // leave gaps in the canopy light, including on a stationary view.
 const beamGeometry=new Stand()
 for(const [x,z] of [[-2,6],[-6,14],[.2,18],[6,24],[1,42],[5,56],[-2,63]]){
   for(let j=0;j<3;j++){
     const u=x+j*1.12,d=j===0?.79:.29
     beamGeometry.sheet(cream,[u-d,0,z],[u+d,0,z],[u+5+d*.6,11,z+4],[u+5-d*.6,11,z+4])
   }
 }
 const beams=beamGeometry.mesh(new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec2 span;
     varying float dist;
     void main(){
       int v=gl_VertexID%4;
       span=vec2(v==1||v==2?1.:-1.,position.y);
       dist=distance(position,cameraPosition);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform float shower,seasonClock,twilight;
     varying vec2 span;
     varying float dist;
     void main(){
       float glow=(1.-smoothstep(.02,1.,abs(span.x)))*smoothstep(.05,3.,span.y);
       glow*=smoothstep(1.,4.,dist)*(1.-smoothstep(14.,26.,dist));
       gl_FragColor=vec4(1.,.865-.31*twilight,.474,glow*(.072+.013*cos(seasonClock*.61))*(1.-shower));
     }`
 }))
 beams.name='Window light'
 beams.castShadow=beams.receiveShadow=false
 scene.add(beams)
 return {dust,rain,beams}
}

export function forest(scene){
 const r=seedRandom(52464),regions=[]
 const day=[0xffeec7,0x5aa7df,0xffe2ab,0xfff2de,0xc8b891]
 const rain=[0xc6d9dd,0x5684ab,0xe5f6ff,0xeaf4ff,0xb1ab98]
 const dusk=[0xffbb85,0x6863a1,0xffa450,0xf4dafa,0xe29f76]
 const palettes=[day,rain,dusk].map(a=>a.map(c=>new T.Color(c)))
 const uniforms={
   seasonClock:{value:0},shower:{value:0},twilight:{value:0},groveMap:{value:noiseMap()},
   horizon:{value:new T.Color()},zenith:{value:new T.Color()},sunTint:{value:new T.Color()}
 }
 const ground=new Stand(),lights=new Stand()
 const bark=surface(uniforms,'bark'),leaf=surface(uniforms,'leaf')
 scene.fog=new T.FogExp2(day[0],.033)
 scene.background=uniforms.horizon.value
 country(ground,r)
 const land=ground.mesh(surface(uniforms,'ground'))
 land.name='Meadows and trail'
 land.castShadow=false
 scene.add(land)
 // The mesh bounds of each strip remain static. Switching weather or
 // returning to the yard does not instantiate any geometry or new materials.
 for(let z0=-45;z0<70;z0+=9){
   const z1=z0+9,b=new Stand(),f=new Stand(),g=new Stand()
   for(const tree of grove)if(tree.z>=z0&&tree.z<z1)wood(b,f,tree,r)
   hillside(b,f,r,z0,z1)
   undergrowth(g,g,z0,z1,r)
   if(z0===0)station(b,f,lights,r)
   if(z0===18)camp(b,f,lights,r)
   if(z0===27)river(b,f,lights,r)
   if(z0===-27)garden(b,f,r)
   const group=new T.Group()
   group.name='Woodland '+z0
   group.add(b.mesh(bark),f.mesh(leaf))
   const grass=g.mesh(leaf)
   grass.name='Wildflowers '+z0;grass.castShadow=false
   scene.add(group,grass)
   regions.push({group,grass,z:z0+4.5})
 }
 const lanterns=lights.mesh(new T.MeshBasicMaterial({vertexColors:true}))
 lanterns.name='Lantern glass';lanterns.castShadow=lanterns.receiveShadow=false
 scene.add(lanterns)
 lake(scene,uniforms);panorama(scene,uniforms)
 const fx=weather(scene,uniforms,r)
 const fill=new T.HemisphereLight(day[3],day[4],1.9)
 const sun=new T.DirectionalLight(day[2],2.14)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:65})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.038;sun.shadow.bias=-.00019;sun.shadow.radius=2
 scene.add(fill,sun,sun.target)
 const paletteTargets=[uniforms.horizon.value,uniforms.zenith.value,sun.color,fill.color,fill.groundColor]
 let last,elapsed=0
 function update({t=0,stage=0,low=false,less=false,home=false,x=0,z=home?-24:1}={}){
   const dt=last===undefined||last>t||t-last>2?0:Math.min(.25,t-last)
   const blend=dt&&!less?1-Math.exp(-dt*1.39):1
   if(!less)elapsed+=dt
   last=t
   uniforms.seasonClock.value=elapsed
   const wet=uniforms.shower.value=mix(uniforms.shower.value,home?0:stage>=4&&stage<6?1:stage<4&&!less?passingCloud(t):0,blend)
   const evening=uniforms.twilight.value=mix(uniforms.twilight.value,!home&&stage>=6?1:0,blend)
   for(let j=0;j<paletteTargets.length;j++){
     paletteTargets[j].copy(palettes[0][j]).lerp(palettes[1][j],wet).lerp(palettes[2][j],evening)
   }
   uniforms.sunTint.value.copy(sun.color)
   scene.fog.color.copy(uniforms.horizon.value)
   scene.fog.density=(low?.043:.035)+wet*.012+evening*.004
   sun.intensity=2.14-wet*1.39+evening*.19
   fill.intensity=1.94+wet*.42-evening*.09
   // Snap the shadow camera to a texel grid to avoid crawling highlights.
   const tx=Math.round(x*48)/48,tz=Math.round(z*48)/48
   sun.position.set(tx+11,22-7*evening,tz+9)
   sun.target.position.set(tx,0,tz)
   sun.castShadow=!low
   for(const region of regions){
     const distance=abs(region.z-z)
     region.group.visible=distance<(low?36:45)
     region.grass.visible=distance<(low?15:23)
   }
   fx.rain.visible=wet>.02&&!less
   fx.rain.geometry.setDrawRange(0,Math.ceil((low?425:980)*wet)*2)
   fx.dust.visible=wet<.6&&!home
   fx.beams.visible=!low&&wet<.95&&!home
 }
 update()
 return {walls,update}
}

// A log ranger station with an inset covered porch, gabled roof, exposed
// joinery and flower boxes. The crossed oars reappear on the shore.
function station(b,f,lights,r){
 const x=6.6,z=8.7
 const box=(c,dx,y,dz,...rest)=>b.box(c,x+dx,y,z+dz,...rest)
 box(0x634231,0,1.79,.4,6.12,2.98,4.76)
 box(0x615d50,0,.18,0,6.36,.37,5.47)
 for(let i=0;i<13;i++){
   const y=.43+i*.221,tone=i%3===1?0x935635:0xa5693e
   box(tone,0,y,.4,6.22,.204,4.85)
   for(const j of [-1,1]){
     box(tone,.02,y,2.49*j+.4,6.36,.198,.149)
     box(tone,3.108*j,y,.38,.088,.201,5.26)
   }
 }
 for(let k=0;k<12;k++){
   const w=6.26-.51*k
   box(k%2===0?cedar:0x885131,0,3.25+k*.15,.41,w,.137,4.88)
 }
 for(const side of [-1,1]){
   box(0x284b47,1.73*side,4.04,0,4.12,.17,6.57,0,0,-side*.548)
   box(cream,1.73*side,4.04,-3.32,4.14,.166,.104,0,0,-side*.548)
   box(pine,side*3.44,2.99,0,.16,.22,6.64)
   box(oak,side*2.88,1.73,-2.67,.23,2.94,.24)
   b.bar(maple,[x+side*2.88,2.46,z-2.67],[x+side*2.26,3.11,z-2.67],.145)
   for(let k=0;k<22;k++)box(0x3c6153,1.73*side,4.127,-3.17+k*.3,4.08,.041,.04,0,0,-side*.548)
 }
 box(0x497568,0,5.123,0,.28,.138,6.63)
 box(cedar,0,3.15,-2.68,6.53,.19,.26)
 for(const k of [-2,-1,0,1,2])box(maple,k,3.977-.298*abs(k),-2.68,.138,1.59-.595*abs(k),.14)
 // Handlaid stone chimney and rain cap.
 for(let k=0;k<11;k++)for(let j=0;j<2;j++)box([0x87503a,0x91452c,0xad7351][Math.floor(r()*3)],-1.88+(j-.5)*.472,3.81+k*.18,1.15,.458,.169,.92)
 box(0x533f3b,-1.88,5.74,1.15,1.13,.16,1.13)
 box(slate,-1.88,5.82,1.15,.74,.06,.69)
 for(let k=0;k<19;k++)box(k%2?cedar:maple,0,.38,-2.73+k*.054,6.42,.097,.052)
 for(let k=0;k<3;k++)box(0xb77747,0,.066+.117*k,-3.49+.313*k,3.47,.13,.335)
 box(cream,0,1.51,-2.126,1.36,2.24,.15)
 box(pine,0,1.462,-2.21,1.133,2.09,.13)
 for(let k=0;k<5;k++)box(0x376454,(k-2)*.215,.985,-2.294,.19,1.04,.06)
 box(maple,0,1.954,-2.3,.881,.854,.091)
 box(0xffcf72,0,1.954,-2.357,.74,.718,.028)
 box(cedar,0,1.954,-2.39,.041,.794,.04)
 box(cedar,0,1.954,-2.393,.818,.049,.04)
 b.orb(bronze,x+.423,1.441,z-2.385,.135)
 function windowAt(X,Z,side){
   const win=(c,u,y,d,w,h,a)=>side?box(c,X-d,y,Z+u,a,h,w):box(c,X+u,y,Z-d,w,h,a)
   win(cream,0,1.824,0,1.51,1.49,.137)
   win(0xffcb73,0,1.824,.074,1.312,1.26,.029)
   win(cedar,0,1.824,.109,.068,1.32,.043)
   win(cedar,0,1.824,.112,1.32,.059,.042)
   win(maple,0,1.079,.169,1.64,.126,.48)
   win(pine,0,1.226,.29,1.37,.21,.33)
   for(let i=-3;i<=3;i++){
     const u=.17*i
     f.shape('bloom',moss,x+X+(side?-.31:u),1.35,z+Z+(side?u:-.31),.34,.24,.32)
     bloom(f,x+X+(side?-.37:u),1.36,z+Z+(side?u:-.37),r,i%2?0xffb437:0xee695a)
   }
 }
 for(const side of [-1,1]){
   windowAt(1.79*side,-2.131,false)
   windowAt(-3.2,.4+side*1.26,true)
   lantern(b,lights,x+side*2.88,2.122,z-2.954)
 }
 // Crossed paddles beneath the rafters.
 for(const side of [-1,1]){
   b.bar(cream,[x-side*.8,4.39,z-2.86],[x+side*.85,3.33,z-2.86],.061)
   box(cream,side*.758,3.389,-2.861,.573,.175,.054,0,0,-side*.56)
 }
 b.pole(0x3c4140,x,5.58,z-2.76,.059,1.12)
 b.sheet(rust,[x,6.11,z-2.76],[x,5.68,z-2.76],[x+.99,5.716,z-2.661],[x+.7,5.957,z-2.618])
}
function lantern(b,lights,x,y,z){
 b.pole(slate,x,y-.178,z,.28,.047)
 b.shape('cone',slate,x,y+.212,z,.41,.147,.41)
 b.pole(slate,x,y+.299,z,.083,.147)
 for(const i of [-1,1])for(const j of [-1,1])b.pole(slate,x+i*.088,y,z+j*.088,.021,.38)
 lights.pole(0xffcf76,x,y,z,.217,.314)
}
function camp(b,f,lights,r){
 function canvas(x,z,side,w,d,c,trim){
   const p=(u,v,a)=>side?[x-a,v,z+u]:[x+u,v,z+a]
   const peak=2.28
   b.sheet(trim,p(-w,.018,-d),p(w,.018,-d),p(w,.018,d),p(-w,.018,d))
   b.sheet(c,p(-w,0,d),p(w,0,d),p(0,peak,d))
   if(side)b.sheet(0x3e342c,p(-w,0,-d+.07),p(w,0,-d+.07),p(0,peak,-d+.07))
   for(const s of [-1,1]){
     for(let j=0;j<4;j++){
       const a=-d+j*d*.5
       b.sheet(j%2?c:trim,p(0,peak,a),p(s*w,.04,a),p(s*w,.04,a+d*.5),p(0,peak,a+d*.5))
     }
     b.sheet(c,p(0,peak,-d),p(w*s,0,-d),p(s*w*.56,0,-d-.18),p(0,peak*.78,-d-.02))
     b.trunk(cream,p(0,peak,-d),p(w*s,0,-d),.039,.039,5)
     b.trunk(cream,p(0,peak,-d),p(0,peak,d),.04,.04,5)
     b.trunk(cream,p(0,peak*.78,-d-.02),p(s*w*.56,0,-d-.18),.026,.026,5)
     for(let i=0;i<3;i++){
       const off=d*(i-1)
       b.trunk(cream,p(s*w*.53,peak*.47,off),p(s*w*1.23,0,off),.012,.012,4)
       b.trunk(oak,p(s*w*1.23,0,off),p(s*w*1.24,.17,off),.045,.038,5)
     }
   }
   b.pole(oak,...p(side?0:-.94,1.21,-d-.137),.079,2.46)
   lantern(b,lights,...p(side?.57:1.11,.264,-d-.382))
 }
 canvas(-8.52,22.4,true,1.72,1.76,0xda642b,0xfe9546)
 canvas(-4.63,26.6,false,1.59,1.73,0x25887d,0x41a39a)
 for(let k=-1;k<=1;k++)b.box(k===0?maple:cedar,-7.95,.46,25.46+.161*k,2.39,.098,.15)
 for(const k of [-1,1])b.pole(oak,-7.95+k*.9,.205,25.46,.39,.41)
 // Quilted sleeping bag and rolled pillow inside the open teal tent.
 b.box(0x9c4335,-4.63,.049,26.54,1.29,.105,2.64)
 for(let i=0;i<11;i++)b.box(i%3?0xda693a:0xffbc53,-4.63,.113,25.35+i*.234,1.22,.054,.224)
 b.orb(cream,-4.65,.17,26.01,.99,.148,.49)
 // Banked campfire with warm coals and split firewood.
 const x=-3.72,z=23.48
 b.pole(0x54483b,x,.023,z,1.11,.07)
 for(let i=0;i<13;i++){
   const a=i*TAU/13
   b.shape('leaf',i%2?0x817766:0xa2927d,x+.567*cos(a),.091,z+.567*sin(a),.31,.22+.057*r(),.37,.1,a,.12)
   lights.shape('bloom',i%2?0xff762c:0xe04428,x+.23*cos(a),.077,z+.23*sin(a),.18,.063,.14)
   if(i%2===0)b.bar(0x613f2a,[x+.421*cos(a),.103,z+.421*sin(a)],[x-.159*cos(a),.453,z-.159*sin(a)],.131)
 }
 const a=[-7.15,2.23,22.4],c=[-4.63,2.32,24.72]
 const cord=u=>a.map((v,j)=>mix(v,c[j],u)-(j===1?.31*sin(u*Math.PI):0))
 for(let i=0;i<14;i++){
   const p=cord(i/14),q=cord((i+1)/14),m=cord((i+.5)/14)
   b.trunk(oak,p,q,.012,.012,4)
   m[1]-=.286
   f.sheet([cream,0xffb34c,rust,0x55c9c6][i%4],p,q,m)
 }
}

function river(b,f,lights,r){
 // Keep the deck flush with both paths and the renderable water continuous
 // underneath. Rope lashings wrap the cedar posts.
 for(const side of [-1,1]){
   b.box(oak,side*1.46,-.18,34.5,.21,.19,5.7)
   const x=side*1.76
   for(let i=0;i<=4;i++){
     const z=31.75+i*1.375
     b.pole(cedar,x,.21,z,.18,1.63)
     b.pole(maple,x,1.041,z,.163,.041)
     for(let j=0;j<3;j++)b.pole(cream,x,.652+j*.044,z,.201,.037)
     if(i<4)for(const h of [.42,.84]){
       let prev=[x,h,z]
       for(let k=1;k<=6;k++){
         const end=[x,h-.094*sin(Math.PI*k/6),z+1.375*k/6]
         b.trunk(0xe8bf83,prev,end,.034,.034,6)
         prev=end
       }
     }
     if(i===0||i===4)lantern(b,lights,x,1.267,z)
   }
 }
 for(let i=0;i<21;i++){
   const z=31.7+(i+.5)*5.6/21
   const tone=[0xb16f3f,0xc78349,0xd49858,0xba7644][Math.floor(r()*4)],width=3.62+r()*.09
   if(i===2||i===3)continue // The player fits a replacement plank here.
   b.box(tone,0,-.061,z,width,.122,.258)
   for(const sign of [-1,1])b.pole(slate,sign*1.45,.001,z,.044,.009)
 }
 // River boulders, iris, rushes and cattails.
 for(const side of [-1,1])for(let i=-54;i<=54;i++){
   const x=.29*i+.07*r()
   if(abs(x)<1.84||side===1&&x>2.63&&x<7.36)continue
   const h=.24+.44*r(),z=34.5+side*(2.13+.31*r()),y=forestFloor(x,z)
   b.shape('bloom',i%2?0x746d5b:0x9e9381,x,y-.174,z,h*1.44,h,.53+r()*.42,.18,r(),.36)
   if(i%5)continue
   for(let k=0;k<11;k++)f.leaf(0x6a963a,x,y-.31,z,k*2.4,.51*r(),.73+r()*.41,.048)
   for(let k=0;k<3;k++){
     const h=y+.68+r()*.46
     f.trunk(0x8d9e42,[x+k*.09,y-.35,z],[x+k*.09,h,z],.017,.014,4)
     f.trunk(0x783d27,[x+k*.09,h-.18,z],[x+k*.09,h,z],.041,.036,5)
   }
 }
 cedarCanoe(b)
}
export function racingCanoe(){
 const b=new Stand()
 cedarCanoe(b,true)
 const m=b.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 m.geometry.translate(-5,-.12,-37.9)
 m.rotation.y=-Math.PI/2
 m.scale.z=1.28
 return m
}
function cedarCanoe(b,racing=false){
 // A hollow cedar canoe. Curved strakes, rolled gunwales, two thwarts
 // and a beavertail paddle across the seats.
 const pt=(u,side,v)=>{
   const a=2*u-1
   return [5+2.08*a,.038+.39*v+(.08+v*.16)*a**4,37.9+side*(.31+.141*v)*(1-a*a)]
 }
 for(let i=0;i<18;i++){
   const u=i/18,v=(i+1)/18
   if(racing){
     const h=i%2?.29:.3
     b.sheet(i%2?cedar:oak,pt(u,-1,h),pt(u,1,h),pt(v,1,h),pt(v,-1,h))
   }
   b.sheet(0x9f532d,pt(u,-1,0),pt(u,1,0),pt(v,1,0),pt(v,-1,0))
   for(const side of [-1,1]){
     for(const [lo,hi,c] of [[0,.71,0xc33221],[.71,.77,cream],[.77,1,0xe8452c]])
       b.sheet(c,pt(u,side,lo),pt(u,side,hi),pt(v,side,hi),pt(v,side,lo))
     b.trunk(cedar,pt(u,side,1),pt(v,side,1),.037,.037,6)
   }
 }
 for(const dx of [-.87,0,.87])b.box(maple,5+dx,.331,37.9,.196,.063,dx===0?.84:.697)
 if(racing)return
 b.bar(cream,[4.13,.493,37.56],[5.71,.493,38.21],.048)
 b.shape('leaf',maple,5.82,.493,38.26,.68,.057,.24,0,-.392)
}
function hillside(b,f,r,z0,z1){
 for(const {x,z,w,h} of outcrops){
   if(z<z0||z>=z1)continue
   const tint=z%2>1?0x847c69:0x777874
   b.shape('leaf',tint,x,h*.34,z,w,h*1.26,w*.91,r()*.28,r(),.2)
   b.shape('bloom',0x708140,x,h*.819,z,w*.81,h*.36,w*.71,.14,r(),.14)
   for(let j=0;j<3;j++){
     const a=j*2.4
     b.shape('bloom',0xa19280,x+w*.487*cos(a),.12,z+w*.47*sin(a),.54,.34,.52,.1,a,.12)
   }
 }
}
function garden(b,f,r){
 for(const side of [-1,1]){
   for(let i=-6;i<=6;i++){
     const X=i*1.572,Z=i*1.393-24
     for(const [x,z,angle] of [[X,-24+side*8.36,0],[side*9.45,Z,Math.PI/2]]){
       if(i<6){
         const width=angle?1.394:1.572
         for(const y of [.43,.92])b.box(0xe1cb98,x+(!angle?width/2:0),y,z+(angle?width/2:0),width,.108,.086,0,angle)
         for(let k=0;k<6;k++){
           const u=(k+.5)/6*width,px=x+(angle?0:u),pz=z+(angle?u:0)
           b.box(cream,px, .537,pz,.159,1.057,.051,0,angle)
           b.box(cream,px,1.066,pz,.113,.113,.05,0,angle,.785)
         }
       }
       b.box(cream,x,.59,z,.14,1.18,.14)
       b.box(0xffdf99,x,1.22,z,.198,.099,.198)
       const w=.54+r()*.9
       shrub(f,x+(angle?side*.58:0),0,z+(angle?0:side*.59),w*1.64,.35+w*.59,w)
     }
   }
 }
}
