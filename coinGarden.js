import {shrub} from './wildflowers.js'
import * as T from './vendor/three.module.min.js'
import {Batch,at,ivory,gold,navy,berry,turf} from './scenery.js'
import {beds,boosts,height} from './coinRun.js'
import {paw} from './roadster.js'
const wood=0x97502c,sage=0x428256,cream=0xffe2a4
export function token(){
 const b=new Batch().shape('rod',0xffad15,0,0,0,.82,.143,.82,Math.PI/2)
 for(const s of [-1,1]){
  b.shape('ring',0xffeb77,0,0,.069*s,.817,.817,.76)
  paw(b,0,0,.089*s,.89,0xffed88)
 }
 return b.mesh()
}
export function garden(sc){
 const b=new Batch(),detail=new Batch()
 sc.add(new Batch().box(0x92bc55,0,-.14,0,82,.24,70).mesh(turf))
 // Worn sand loops with grassy shoulders and paved run through the sprinkler.
 for(const z of [-14.3,14.3,0])b.box(z?0xe7ba79:0xe2aa6c,0,.001,z,36,.012,6.48)
 for(const x of [-17.8,0,17.8])b.box(x?0xe7ba79:0xe2aa6c,x,.012,0,6.16,.009,29)
 for(const x of [-17.8,17.8])for(const z of [-14,14])b.pole(0xe7ba79,x,.01,z,6.51,.015)
 for(let i=0;i<8;i++)for(let j=0;j<6;j++)b.box((i+j)%3?0x81adad:0x93beb9,12+i*1.15,.021,-16+j*1.26,1.126,.02,1.24)
 for(let j=0;j<170;j++){
   const x=20*Math.sin(j*46.73),z=16*Math.sin(j*33.2)
   if(Math.abs(x)<3||Math.abs(x)>15||Math.abs(z)<3||Math.abs(z)>12)detail.orb(0xd99655,x,.02,z,.26,.014,.092)
 }
 for(const [x,z] of beds){
   b.pole(wood,x,.127,z,8.83,.25)
   b.pole(0x509348,x,.294,z,8.65,.29)
   for(let i=0;i<27;i++){
    const u=x+3.76*Math.cos(i*.233),v=z+3.76*Math.sin(i*.233)
    shrub(b,u,0,v,1.21,.94,1.23)
    detail.orb([0xf97158,ivory,gold][i%3],u,.902,v,.338)
    detail.orb(0xffc029,u,1.033,v,.133)
   }
   if(x>0&&z>0){
    for(let i=0;i<8;i++)for(let j=0;j<6;j++)b.box((i+j)%2?berry:ivory,x-2.45+i*.7,.48,z-1.75+j*.7,.707,.08,.706)
    b.box(wood,x,1,z,2,.96,1.25).shape('ring',wood,x,1.55,z,1.74,1.7,2.1)
    for(let k=0;k<4;k++)b.box(cream,x,.63+k*.234,z,2.03,.061,1.27)
    b.orb(berry,x+1.66,.824,z,.64)
   }else{
    b.pole(wood,x,2.2,z,.63,4.3)
    for(let i=0;i<5;i++)b.shape('leaf',i%2?0x498952:0x70a744,x+1.43*Math.sin(i*2.4),4.18+.41*i,z+1.43*Math.cos(i*2.4),3.6,3.33,3.7)
    for(let i=0;i<18;i++)detail.orb(0xf46a3e,x+2.41*Math.sin(i),4+.91*Math.cos(i*3),z+2.4*Math.cos(i),.36)
   }
 }
 for(const d of [-1,1]){
  for(let i=-22;i<=22;i+=2)b.box(ivory,i,.76,d*18.7,.21,1.52,.21)
  for(let i=-18;i<=18;i+=2)b.box(ivory,d*22.7,.76,i,.21,1.52,.21)
  for(const y of [.48,1.13]){
   b.box(cream,0,y,d*18.7,45,.22,.1);b.box(cream,d*22.7,y,0,.11,.22,38)
  }
  for(let i=-26;i<=26;i+=3)for(const [x,z] of [[i,24*d],[27*d,i]]){
   b.shape('leaf',i%2?0x639e48:sage,x,1,z,5,3.9,5)
   detail.shape('leaf',0x679262,x,3,z,6,6+3*Math.cos(i),6)
   detail.orb(ivory,x*1.5,11+2*Math.sin(i),z*1.5,9,2,6)
  }
  // Workshop roof and open timber arch
  b.box(wood,-6.6,2.27,d*5.08,.38,4.54,.42).box(cream,-6.6,1,d*5.08,.41,.31,.45)
  b.bar(wood,[-6.6,3.51,d*5.08],[-6.6,4.64,d*3.62],.22)
  b.box(0xb9422d,-6.6,5.29,d*2.77,2.8,.24,5.88,d*.295)
 }
 b.box(wood,-6.6,4.5,0,.42,.34,11.2)
 for(let i=0;i<11;i++)b.shape('cone',[gold,berry,0x27a593][i%3],-6.6,4.14,-2.7+.54*i,.48,.51,.14,0,Math.PI/2,Math.PI)
 for(let j=0;j<24;j++){
  const x=-7.833+j/3
  b.box(j%2?0xc6844e:0xdb9852,x,height(x,0),0,.331,.093,5.63,0,0,x<-4?.201:-.201)
  for(const d of [-1,1])b.box(ivory,x,height(x,0)+.049,d*2.57,.33,.018,.11,0,0,x<-4?.201:-.201)
 }
 const pads=boosts.map(()=>{
  const b=new Batch(),x=0,z=0
  b.box(0x208a79,x,.03,z,2.89,.024,2.17)
  for(const d of [-1,1]){
   b.orb(gold,x+d*.57,.051,z+.11,.71,.03,.58)
   for(let i=-1;i<=1;i++)b.orb(ivory,x+d*.57+i*.3,.053,z-.41+.13*Math.abs(i),.24,.03,.27)
  }
  const mesh=b.mesh();sc.add(mesh);return mesh
 })
 b.box(0xac4831,-18,2.6,22.5,8,5.2,5).box(0x643f31,-18,5.23,22.5,9,.43,6)
 for(let i=-3;i<=3;i++)b.box(0xffe6b4,-18+i*.84,2.13,19.95,.803,4.32,.18)
 for(let j=0;j<13;j++)b.shape('cone',[0xfa6742,0x279e93,gold][j%3],-21+j*.5,3.74+.047*(j-6)**2,18,.51,.69,.1,0,0,Math.PI)
 b.pole(0x22765e,14.4,.94,-10,.14,1.88).orb(gold,14.4,1.88,-10,.36)
 const spray=new Batch()
 for(let i=0;i<46;i++){
  const u=i/46
  spray.orb(0x9beaf5,u*6,1.89+5*u-6.8*u*u,Math.sin(i*2)*.13,.072,.105,.086)
 }
 const water=at(spray.mesh(),14.4,0,-10,sc)
 const extras=detail.mesh()
 sc.add(b.mesh(),extras)
 return (t,low,places)=>{
  pads.forEach((p,i)=>p.position.set(places[i][0],0,places[i][1]))
  water.rotation.y=.51+.45*Math.sin(t*2);extras.visible=!low}
}
