import * as T from './vendor/three.module.min.js';

import {shadow} from './pets.js';
import {neighbor,tire,table} from './homes.js';

export const lawn=0x78aa4a, ivory=0xfff5d8, navy=0x163949, pine=0x165646, gold=0xffbd34, berry=0xcd4530;
const shapes={
 block:new T.BoxGeometry(1,1,1),
 ball:new T.SphereGeometry(.5,12,8),
 leaf:new T.IcosahedronGeometry(.5,1),
 bloom:new T.IcosahedronGeometry(.5,0),
 rod:new T.CylinderGeometry(.5,.5,1,12),
 twig:new T.CylinderGeometry(.5,.5,1,5,1,true),
 cone:new T.CylinderGeometry(.01,.5,1,10),
 ring:new T.TorusGeometry(.46,.044,6,24)
};
const plain=new T.MeshLambertMaterial({vertexColors:true});
export const turf=new T.MeshLambertMaterial({vertexColors:true});
turf.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 spot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n spot=position;');
 s.fragmentShader='varying vec3 spot;\n'+
 'float flowerNoise(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} \n'+
 'float dapple(vec2 st){vec2 i=floor(st); vec2 f=fract(st);f=f*f*(3.-2.*f);return mix(mix(flowerNoise(i),flowerNoise(i+vec2(1,0)),f.x),mix(flowerNoise(i+vec2(0,1)),flowerNoise(i+vec2(1)),f.x),f.y);}\n'+
 s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
 'vec2 q=spot.xz;float grass=step(diffuseColor.r*1.22,diffuseColor.g);float shade=smoothstep(.37,.63,dapple(q*.83)+.21*dapple(q*4.81));'+
 'float fine=dapple(vec2(q.x*81.,q.y*42.));float blades=dapple(q*17.);'+
 'diffuseColor.rgb*=mix(.82,1.02,shade)+(.12+.22*grass)*(fine-.5)+(.04+.158*grass)*(blades-.5);'+
 '');
};
// Static pieces are packed by material into one draw call to limit mobile draw overhead.
export class Batch{
 constructor(){this.v=[];this.n=[];this.c=[];this.i=[]}
 shape(type,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const g=shapes[type],base=this.v.length/3;
   const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
   const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
   const norm=new T.Matrix3().getNormalMatrix(mat),p=new T.Vector3(),col=new T.Color(color);
   for(let j=0;j<g.attributes.position.count;j++){
     p.fromBufferAttribute(g.attributes.position,j).applyMatrix4(mat);
     this.v.push(p.x,p.y,p.z);
     p.fromBufferAttribute(g.attributes.normal,j).applyMatrix3(norm).normalize();
     this.n.push(p.x,p.y,p.z);this.c.push(col.r,col.g,col.b);
   }
   if(g.index)for(let index of g.index.array)this.i.push(base+index);
   else for(let u=base;u<this.v.length/3;u++)this.i.push(u);
   return this;
 }
 box(...v){return this.shape('block',...v)}
 orb(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){return this.shape('ball',c,x,y,z,w,h,d,rx,ry,rz)}
 pole(c,x,y,z,d,h){return this.shape('rod',c,x,y,z,d,h,d)}
 bar(c,a,b,r){
   const mid=a.map((v,j)=>(v+b[j])/2);
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));
   let len=v.length();
   const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
   return this.shape(r<.064?'twig':'rod',c,...mid,r,len,r,e.x,e.y,e.z);
 }
 mesh(mat=plain){
   let g=new T.BufferGeometry();
   for(const [name,data] of [['position',this.v],['normal',this.n],['color',this.c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
   g.setIndex(this.i);
   const obj=new T.Mesh(g,mat);obj.castShadow=obj.receiveShadow=true;return obj;
 }
}
export function at(obj,x,y,z,parent){
 obj.position.set(x,y,z);
 if(parent)parent.add(obj);
 return obj;
}
export function shade(parent,x,z,w,d,a=.48,y=.018){return at(shadow(w,d,a),x,y,z,parent)}
export function clearGroup(group){
 group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==plain&&o.material!==turf)o.material.dispose()});
 group.removeFromParent()
}
const flowers=[0xffbd52,0xff9889,0xffe5c6,0xf79cb2];
export function bush(b,x,y,z,size,r,blossoms=true){
 for(let i=0;i<9;i++){
  const a=2.4*i,d=.28*r()**.5,h=.16+.35*r();
  b.shape('leaf',[0x38613c,0x588047,0x688f3a,0x749b41][i%4],x+Math.cos(a)*d*size,y+h*.6*size,z+Math.sin(a)*d*size,.576*size,h*size,.514*size,0,a,.15);
 }
 if(blossoms)for(let i=0;i<25;i++){
  const a=r()*6.28,d=r()*.43;
  b.shape('bloom',flowers[i%4],x+Math.cos(a)*d*size,y+(.45+.15*r()-.21*d)*size,z+Math.sin(a)*d*size,.081*size,.082*size,.09*size);
 }
}
export function tree(b,x,z,s,r,blossom){
 let bark=0x775541;
 b.pole(bark,x,s*.72,z,.164*s,1.44*s);
 // Flared root buttresses, grooves and short twigs along the walking route.
 for(let j=0;j<5;j++){
   const a=j*2.399,dx=Math.sin(a)*s,dz=Math.cos(a)*s
   b.bar(j%2?0x664531:0x835e48,[x+dx*.061,.35*s,z+dz*.061],[x+dx*.185,.012,z+dz*.185],.047*s)
   b.bar(j%2?0x6a4b38:0x866349,[x+dx*.082,.14*s,z+dz*.082],[x+dx*.074,.87*s,z+dz*.074],.012*s)
 }
 for(let i=0;i<6;i++){
   let a=i*2.4,dx=Math.cos(a)*s,dz=Math.sin(a)*s,h=(1.33+.57*r())*s;
   b.bar(bark,[x,.78*s,z],[x+dx*.55,h,z+dz*.55],.076*s);
   for(let j=0;j<4;j++){
    const pink=[0xdc8a89,0xeeb4a1,0xfbd4c7,0xffe6c9],green=[0x366442,0x46793b,0x78a53b,0xa0bb49];
    b.shape('leaf',(blossom?pink:green)[j],x+dx*(.32+r()*.59),h+s*(r()*.38+j*.13),z+dz*(.29+r()*.54),
     s*(.64+r()*.46),s*(.49+r()*.28),s*.94,r()*.2,a,r()*.51);
   }
 }
}
export function fence(b,x,z,width,along=false){
 const beam=(u,y,w,h,d,c=ivory)=>along?b.box(c,x,y,z+u,d,h,w):b.box(c,x+u,y,z,w,h,d);
 for(let y of [.18,.426])beam(0,y,width,.064,.068,0xcac3a0);
 let n=Math.ceil(width/.232);
 for(let i=0;i<n;i++){
   let u=(i+.5)*width/n-width/2;beam(u,.303,.124,.613,.081);
   beam(u,.61,.091,.082,.08);
 }
}
export function mailbox(b,x,z){
 b.box(0x774936,x,.364,z,.098,.728,.096);
 b.box(0x397797,x,.769,z,.395,.247,.471);b.orb(0x397797,x,.878,z,.402,.243,.47);
 b.box(0x19475c,x,.765,z+.244,.324,.201,.018);
 b.box(0xf9edc7,x,.797,z+.26,.174,.044,.012);
 b.box(berry,x+.207,.93,z,.034,.341,.039);b.box(berry,x+.261,1.06,z,.15,.11,.034);
}
