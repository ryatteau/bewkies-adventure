import * as T from './vendor/three.module.min.js'
import {at,shade,ivory} from './scenery.js'
import {build} from './yards.js'
import {ease} from './roster.js'
import {wagon,vacuum} from './solids.js'

const rubber=0x1a2027,black=0x242828,steel=0xb4bec3,bright=0xee2637,dark=0x992324,oak=0xeab676
const round=(parent,geo,color,x,y,z,metal=0,rough=.52)=>{
 const m=at(new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:metal,roughness:rough})),x,y,z,parent)
 m.castShadow=m.receiveShadow=true
 return m
}
// The box sits on a real axle at each end. The handle pivots on the front truck.
export function redWagon(sc){
 const frame=at(new T.Group(),wagon.x,0,wagon.z,sc),wheels=[],r=wagon.radius
 frame.name='Red wagon'
 const bed=build(frame,0,0,0,b=>{
   for(let j=-2;j<=2;j++)b.box(j%2?oak:0xe7ac6c,j*.127,.392,0,.125,.05,wagon.length)
   for(let k of [-1,1]){
     b.box(oak,k*.312,.399,0,.045,.09,1.213)
     b.box(0xc78d51,0,.397,k*.592,.662,.09,.039)
     for(let j=0;j<3;j++){
       const y=.49+j*.115
       b.box(j===1?0xdb172b:bright,k*.301,y,0,.035,.098,1.16)
       b.box(j===1?0xd81b28:bright,0,y,k*.565,.565,.098,.04)
       b.box(0xff5555,k*.32,y+.042,0,.004,.007,1.14)
     }
     for(const z of [-.51,0,.51]){
       b.box(0xc91b29,.338*k,.579,z,.042,.419,.056)
       b.box(steel,.339*k,.427,z,.051,.082,.07)
       for(const y of [.421,.718])b.orb(y>.5?dark:ivory,.366*k,y,z,.01,.021,.021)
     }
     for(const x of [-.21,.21]){
       b.box(0xc91b29,x,.57,k*.594,.05,.412,.038)
       b.box(steel,x,.429,k*.613,.059,.076,.016)
       b.orb(0xf5f8ed,x,.42,k*.622,.021,.021,.008)
     }
     // Small gilt paw medallions on the red side rails.
     b.box(0xffd173,.322*k,.72,-.246,.01,.094,.222)
     b.box(0x872322,.329*k,.72,-.246,.006,.083,.207)
     b.orb(ivory,.334*k,.706,-.246,.008,.034,.054)
     for(let u=-1.5;u<=1.5;u++)b.orb(ivory,.334*k,.738-.004*u*u,-.246+.021*u,.009,.018,.015)
     b.bar(black,[-.37,r,.417*k],[.37,r,.417*k],.038)
     for(let side of [-1,1])b.bar(black,[.24*side,r,.417*k],[.144*side,.352,.394*k],.04)
     b.box(black,0,.341,k*.417,.423,.036,.145)
   }
   b.bar(black,[0,r,.418],[0,.207,.675],.059)
   b.bar(black,[-.074,.205,.675],[.074,.205,.675],.066)
   // Two toys inside the slats, with an inset stripe on the ball.
   b.orb(0x2aa8b3,0,.586,-.265,.333)
   b.orb(0xffbe2d,.044,.618,.144,.397)
   b.shape('ring',ivory,.044,.618,.144,.395,.395,.591,1.07)
 })
 bed.name='Red slats and oak floor'
 const handle=build(frame,0,.206,.675,b=>{
   b.bar(black,[0,0,0],[0,.9,0],.042)
   for(const k of [-1,1]){
     b.bar(black,[0,.898,0],[k*.105,.947,0],.03)
     b.bar(black,[k*.105,.947,0],[k*.108,1.077,0],.029)
     b.orb(black,k*.107,1.077,0,.04)
     b.orb(steel,k*.071,0,0,.019,.037,.037)
   }
   b.bar(rubber,[-.11,1.077,0],[.11,1.077,0],.047)
 })
 for(const sign of [-1,1]){
   const set=at(new T.Group(),0,r,.417*sign,frame)
   for(const side of [-1,1]){
     const x=.368*side
     const rubberBody=round(set,new T.TorusGeometry(.143,r-.143,12,40),rubber,x,0,0)
     rubberBody.rotation.y=Math.PI/2;rubberBody.scale.z=1.21
     const disc=round(set,new T.CylinderGeometry(.136,.136,.042,36),ivory,x,0,0,.18,.29)
     disc.rotation.z=Math.PI/2
     const ring=round(set,new T.TorusGeometry(.113,.009,6,32),0xe1e2da,x+.021*side,0,0,.23)
     ring.rotation.y=Math.PI/2
     build(set,x,0,0,b=>{
       b.orb(bright,.03*side,0,0,.07,.092,.092)
       b.orb(steel,.064*side,0,0,.011,.019,.019)
       for(let j=0;j<5;j++)b.orb(0xb9b5ae,.022*side,.072*Math.cos(j*1.257),.072*Math.sin(j*1.257),.008,.016,.016)
     })
   }
   wheels.push(set)
 }
 const pool=shade(sc,wagon.x,wagon.z,1.37,1.87,.72)
 return (f,id,q)=>{
   const u=id==='cart'?ease(.46,1.69,q):Number(!!f.cart)
   const z=frame.position.z=wagon.z+wagon.travel*u
   const height=v=>.022+.034*ease(28.91,29.23,v)
   const rear=height(z-.417),front=height(z+.417)
   frame.position.y=(rear+front)*.5;frame.rotation.x=-Math.atan2(front-rear,.834)
   for(const w of wheels)w.rotation.x=u*wagon.travel/r
   handle.rotation.x=.201+.087*Math.sin(Math.PI*u)
   pool.position.set(wagon.x,height(z)+.006,z)
 }
}

export function roundVacuum(sc){
 const unit=at(new T.Group(),vacuum.x,vacuum.base,vacuum.z,sc)
 unit.name='Round vacuum'
 const drum=(c,y,r,h,metal=0)=>round(unit,new T.CylinderGeometry(r,r,h,64),c,0,y,0,metal)
 drum(rubber,.049,.471,.071)
 drum(0x173440,.121,vacuum.r,.123,.19)
 drum(0x71d3cb,.182,vacuum.r-.006,.014,.15)
 drum(0xfff5d9,.202,.507,.032,.2)
 drum(0xe9dfcb,.231,.476,.026,.13)
 const ring=round(unit,new T.TorusGeometry(.443,.005,5,64),steel,0,vacuum.deck,0,.24)
 ring.rotation.x=Math.PI/2
 build(unit,0,0,0,b=>{
   for(let i=-3;i<=3;i++)b.box(0x63eced,.031*i,.134,.516-.001*i*i,.018,.021,.011)
   b.pole(0x1f6666,0,vacuum.deck,.38,.087,.003)
   b.pole(0x69e0d6,0,vacuum.deck+.002,.38,.065,.004)
   b.shape('ring',ivory,0,.249,.38,.036,.036,.032,1.571)
 })
 const brush=build(unit,-.339,.026,.312,b=>{
   for(let i=0;i<3;i++){
     const a=i*2.094
     for(const d of [-.1,0,.1])b.bar(rubber,[0,0,0],[.163*Math.sin(a+d),-.009,.163*Math.cos(a+d)],.013)
   }
 })
 shade(unit,0,0,1.62,1.62,.85,-.011)
 return (rider,t)=>{
   unit.position.set(rider?.x??vacuum.x,vacuum.base,rider?.z??vacuum.z)
   unit.rotation.y=rider?.yaw??.64
   brush.rotation.y=rider?t*5:0
 }
}
