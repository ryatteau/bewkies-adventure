import * as T from './vendor/three.module.min.js'
import {animal,person} from './wild.js'
import {Batch,at,shade,navy,ivory,gold,pine,berry} from './scenery.js'
import {build,ball,wood,tan,red,pink,aqua,leaf,blue,road} from './yards.js'
import {prop} from './actors.js'
import {by,range,bearing,wrap,places} from './trail.js'
import {clamp,mix,ease,bump} from './roster.js'
import {seedRandom} from './sound.js'
const milk=0xffecb7,bronze=0xc18445,river=0x5daab9,indigo=0x354375
function spin(b,n,col,r=.39){
 for(let j=0;j<n;j++){
  let a=j*6.283/n
  b.orb(col,Math.sin(a)*r,Math.cos(a)*r,0,r*.75,r*1.44,.118,0,0,-a)
 }
 b.orb(gold,0,0,.069,.224)
}
function bell(b,x,y,z){
 b.pole(bronze,x,y,z,.33,.434).pole(gold,x,y-.2,z,.49,.077).orb(gold,x,y+.18,z,.343,.264,.343).orb(navy,x,y-.25,z,.12)
}
function sock(b,x,y,z,color){
 b.box(color,x,y,z,.21,.62,.101).orb(color,x+.063,y-.264,z,.364,.192,.126)
 for(let j=0;j<3;j++)b.box(milk,x,y+.196-j*.133,z,.218,.055,.111)
}
export function district(sc){
 let r=seedRandom(251),b=new Batch(),stages=[]
 const m=(x,y,z,f,s=1,a=0)=>build(sc,x,y,z,f,s,a)
 const light=new T.MeshBasicMaterial({color:0xffe185})
 // Water meanders beneath wide shallow stepping stones.
 b.orb(river,-6,.018,35.71,7.3,.044,4.5)
 b.orb(river,3.1,.021,35.5,21.352,.044,2.65)
 for(let i=0;i<32;i++){
  let a=i*2.4
  b.orb(i%2?0xa69e8d:0xc5ba99,-6+3.5*Math.sin(a),.1,35.71+2.16*Math.cos(a),.38+r()*.47,.244,.561)
  if(i<9)b.orb(0xb7ced0,8+i*.621,.041+Math.sin(i*.4)*.06,34.68,.96,.145,1.15)
 }
 for(let i=0;i<22;i++){
  let x=-5+r()*15,z=36.2+r()*.6
  b.pole(leaf,x,.299,z,.031,.599).orb(wood,x,.602,z,.082,.32,.082)
 }
 const rings=Array.from({length:3},(_,i)=>m(-5.8,.052,35.2,o=>o.shape('ring',milk,0,0,0,1,1,.06,1.57)))
 let boats=Array.from({length:4},(_,i)=>m(9,.119,34.9,o=>{
    o.orb([leaf,0x94c64c,0xcf8528,berry][i],0,0,0,.854,.152,.384)
    o.pole(wood,0,.24,0,.023,.51).box(milk,.13,.343,0,.245,.273,.024)
    if(i===2){o.orb(0x5da644,.214,.166,0,.24);for(let k of [-1,1])o.orb(leaf,.114,.269,k*.064,.076).orb(navy,.084,.277,k*.065,.041)}
 }))
 const marks=m(-3,.051,35.4,b=>{for(let i=0;i<12;i++)b.orb(0x75a636,i*.733,0,Math.sin(i)*.27,.498,.043,.314)})
 // Bread patio, wheel, return cart, rolling trough, trade stool.
 b.box(0xac654f,18,.023,31,6.25,.037,3.9)
 for(let i=0;i<13;i++)b.box(0xda986d,15.06+i*.49,.044,31,.461,.009,3.72)
 b.box(0xe8b763,18.4,.055,29.44,1.98,.04,1.46)
 for(let i of [-1,1])b.box(wood,16,.58,30.86+.21*i,2.25,.24,.073,0,0,-.27)
 b.box(tan,16,.51,30.86,2.25,.113,.478,0,0,-.27)
 b.box(wood,16,.25,30.86,1.63,.5,.277)
 for(let j=0;j<5;j++)b.orb(tan,20+j*.23,.89,32.36,.205,.223,.629,.6)
 b.box(wood,20.42,.392,32.36,1.37,.76,.75)
 for(let j=0;j<5;j++)b.orb(0x765343,19.7+Math.sin(j*3)*.14,.071,29.77+j*.4,.24,.028,.184)
 b.pole(wood,14.9,1,31,.084,2.1);sock(b,15,1.72,31,berry)
 for(let i=0;i<7;i++)b.box(i%2?ivory:red,15+.8*i,.052,30.21-i*.636,.299,.064,.121)
 b.pole(wood,21,.25,26,.66,.5).pole(tan,21,.507,26,.94,.089)
 const card=m(21,.95,26,b=>{b.box(milk,0,0,0,.734,.779,.065).box(wood,0,-.117,-.049,.171,.48,.04)
  for(let a of [.785,-.785])b.box(berry,0,.072,-.093,.689,.114,.026,0,0,a)})
 const cart=m(18.42,0,28.6,b=>{
  b.box(berry,0,.457,0,1.2,.356,.72)
  for(let i of [-1,1])for(let j of [-1,1])b.shape('ring',navy,i*.4,.21,j*.379,.46,.46,1.8)
  ball(b,-.24,.703,.044,.86);b.orb(gold,.141,.799,0,.31)
  b.bar(wood,[.56,.38,0],[1.33,.88,0],.052)
 })
 const cup=m(21,.336,29,b=>b.shape('ring',aqua,0,0,0,.535,.535,2.25))
 const chute=m(15.24,.899,30.9,b=>b.orb(milk,0,0,0,.309))
 const shelf=m(34,.061,30,b=>{b.box(wood,0,.58,.35,2,.135,.527);for(let i of [-1,1])b.pole(tan,.74*i,.29,.35,.122,.573)})
 const acorn=prop('acorn');sc.add(acorn)
 const ramp=m(32,1.32,27.53,b=>{b.box(aqua,0,0,0,1.61,.16,4.56,-.628);for(let i=-3;i<=3;i++)b.box(milk,0,.329*i+.091,.45*i,1.58,.056,.1,-.63)})
 const cover=m(33,2.09,15.33,b=>{for(let j=-6;j<=6;j++)b.box(j%2?milk:blue,j*.532,0,-j*.532, .752,.124,3.18,0,.785)})
 for(let i=0;i<4;i++)for(let j of [-1,1])b.pole(wood,30+i*2+j*1.17,1,18-i*2+j*1.17,.12,2.14)
 for(let x of [30.6,33,35.7])b.box(wood,x,2.15,15.5-(x-33),2.53,.159,.15,0,.785)
 b.pole(wood,35.8,1,11.4,.147,2).box(tan,35.96,1.95,11.4,.701,.16,.154)
 bell(b,36.13,1.476,11.41);bell(b,14.1,1.74,21.57)
 for(let i=0;i<9;i++)b.orb(red,37.68+.97*Math.sin(i*3),.116,16.68+.83*Math.cos(i),.213)
 // A model town sits over a timber tunnel. The flower outlines show their final rotation.
 const gears=[]
 for(let i=0;i<11;i++){
   let z=17.48+i*.716
   b.box(wood,25,2.56,z,5.27,.196,.719)
   for(let k of [-1,1]){
     let x=25+k*2.36
     b.box(tan,x,1.23,z,.134,2.46,.221)
     b.pole(milk,x-k*.26,.21,z,.118,.402).orb(i%2?0xf48858:0x67c4d2,x-k*.26,.427,z,.517,.312,.54)
     b.orb(milk,x-k*.34,.54,z-.12,.076)
     if(i%2===0){
       b.box([berry,aqua,blue][i%3],x-.31*k,3.01,z,.97,.794,.938)
       b.shape('cone',indigo,x-.31*k,3.71,z,1.53,.829,1.48)
       b.box(milk,x-.31*k,3.02,z+.48,.33,.442,.074)
     }
   }
 }
 for(let i=0;i<3;i++){
  let o=by['flower'+i],x=o.x+(i===0?-.38:.42)
  b.pole(leaf,x,.47,o.z,.069,.946)
  b.shape('ring',milk,x,1.1,o.z,1.31,1.31,.43)
  for(let j=0;j<i+2;j++)b.orb(milk,x+(j-(i+1)/2)*.19,.338,o.z+.092,.144)
  b.shape('cone',navy,x,1.82,o.z,.21,.27,.154,0,0,3.141)
  gears.push(m(x,1.1,o.z+.09,b=>{spin(b,i+4,[pink,gold,ivory][i]);b.orb(berry,0,.49,.102,.12)}))
 }
 // Garden shelter, stream, miniature sluice and windmill.
 b.box(wood,20.6,.7,6.27,3.08,1.43,1.64).box(0x433533,20.6,.515,7.109,1.61,1.3,.083)
 b.orb(0x433533,20.6,1.11,7.123,1.61,.653,.079)
 for(let i of [-1,1])b.box(leaf,20.6+.87*i,1.66,6.29,2.12,.177,2.16,0,0,-i*.382)
 b.shape('cone',milk,27,2.21,7,2.67,7.531,2.71)
 b.shape('cone',berry,27,4.08,7,1.99,1.75,1.97)
 const mill=m(27,2.96,8.05,b=>{
  b.orb(wood,0,0,0,.386)
  for(let i of [-1,1])for(let j of [0,1]){
   b.box(tan,j*i*.86,(1-j)*i*.86,0,j?1.78:.087,j?.087:1.78,.094)
   if(i===1&&j===1)continue
   b.box(milk,j*i*1.26,(1-j)*i*1.26,0,j?.87:.35,j?.35:.87,.08)
  }
 })
 let missing=m(27,2.96,8.052,b=>b.box(gold,1.26,0,0,.87,.35,.08))
 b.pole(0x91897b,23,.199,8,1.942,.386).pole(0xb6ac8e,23,.536,8,.331,.951)
 const water=m(23,.407,8,b=>{b.pole(river,0,0,0,1.77,.063);for(let i=0;i<12;i++){
  let a=i*.524;for(let j=0;j<7;j++)b.orb(0x97ede6,.11*j*Math.cos(a),.61+.41*Math.sin(.62*j),.11*j*Math.sin(a),.083)
 }})
 let brook=m(24.55,.025,10.97,b=>b.orb(river,0,0,0,1,.066,4.78,0,.4))
 const leaves=m(24.53,.093,10.92,b=>{for(let i=0;i<18;i++)b.shape('leaf',i%2?gold:wood,r()-.5,r()*.26,r()-.5,.33,.12,.54,.16,r()*3)})
 const wheel=m(23,.68,9,b=>{b.shape('ring',wood,0,0,0,1,1,2);for(let j=0;j<6;j++)b.box(tan,0,0,0,.96,.073,.079,0,0,j*.524)})
 const basket=m(20.92,.023,7.86,b=>b.orb(tan,0,.178,0,2.42,.38,1.33).orb(pink,0,.287,0,2.261,.371,1.28).orb(milk,0,.39,0,2.151,.221,1.17))
 const picnic=m(4.71,.076,32,b=>{for(let j=0;j<9;j++)b.box(j%2?berry:milk,0,0,j*.178-.71,1.94,.051,.181)})
 let tint=b.mesh();sc.add(tint)
 const old=animal(sc,'old',1.13),puppies=[0,1,2].map((_,i)=>animal(sc,'puppy',.39+.05*i))
 const parade=[]
 for(let i=0;i<2;i++){
  let a=animal(sc,'coon',.77);parade.push(a)
  a.sock=build(a,.11,.741,.509,b=>sock(b,0,0,0,i?berry:blue),.51)
 }
 const visits=[
 ['goose',.83,[-5.3,35.4],[-4,34],[-6,35],[-6.72,36],'geese'],
 ['hen',.53,[36.1,9.5],[37.1,11.1],[34,11.6],[35,8.7],'hens'],
 ['hen',.61,[37.1,9.3],[36,10.83],[37.5,12],[36.4,8.7],'hens'],
 ['possum',.66,[37.2,16],[36,18],[38.8,14.6],[37.1,16.2],'possum'],
 ['cat',.6,[28.8,31],[28,28],[31,29],[32,29],'ramp'],
 ['cat',.75,[-6,27],[-4,27.4],[1.4,27],[-4,29.2],'nest']]
 const local=visits.map(([type,s])=>animal(sc,type,s))
 const bike=prop('bike');sc.add(bike)
 let kids=[person(sc,3,31,.59),person(sc,5,31,.63,true)]
 let laundry=m(34,1.95,26,b=>{for(let j=0;j<5;j++)b.box([pink,blue,ivory,gold,aqua][j],j*.678,0,0,.544,.892,.02)})
 for(let x of [33.46,37.18])m(x,0,26,b=>b.pole(wood,0,1.24,0,.09,2.48))
 const fire=m(0,0,0,b=>{
  for(let x of [-3,0,3,6,9,12,15,18,21,24,27,30,33,36]){
   for(let j=0;j<17;j++)b.shape('bloom',gold,x+3*r(),.39+r()*1.69,x>18?5+r()*23:10+r()*20,.031,.031,.031)
  }
 })
 fire.material=light
 const lamps=m(0,0,0,b=>{
   for(let [x,z] of [[.93,.2],[-1,.2],[-7.83,17],[-7.8,31],[18,33.21],[35,7.26],[31,32.53],[21.74,7.12],[19.47,7.12],[10,22],[12,22]])b.orb(milk,x,1.94,z,.183,.319,.183)
   for(let j=0;j<11;j++)for(let i of [-1,1])b.orb(gold,25+i*2.12,.54,17.49+j*.72,.18,.13,.18)
 })
 lamps.material=light
 const butterfly=m(6,.8,18,b=>{for(let i of [-1,1])b.orb(gold,.111*i,0,0,.237,.061,.219,0,0,.44*i).orb(berry,.073*i,0,-.104,.117,.063,.19)})
 const cloud=new T.BufferGeometry(),rain=new Float32Array(1800)
 cloud.setAttribute('position',new T.BufferAttribute(rain,3))
 const rainMesh=new T.LineSegments(cloud,new T.LineBasicMaterial({color:0xe3ffff,transparent:true,opacity:.54}))
 rainMesh.frustumCulled=false;sc.add(rainMesh)
 let print=m(0,0,0,b=>{
   b.orb(wood,0,0,0,.197,.012,.146)
   for(let i of [-1,0,1])b.orb(wood,i*.092,0,.124,.071,.011,.087)
 })
 print.visible=false
 let prints=Array.from({length:38},()=>{let a=print.clone();sc.add(a);return a})
 const dew=m(0,0,0,b=>{for(let j=0;j<23;j++)b.orb(0xbdf8eb,r()*.381,.09+r()*.112,j*.21,.106,.088,.165)})
 const chime=m(36.35,1.32,11.15,b=>bell(b,0,0,0))
 let sprayer=m(-4,.04,11,b=>{for(let j=0;j<21;j++)b.orb(0xbfe6f9,j*.054,Math.sin(.145*j),0,.056)})
 // Soft pools around flower lamps, lit porch and reflecting water.
 const halos=[]
 const tile=document.createElement('canvas');tile.width=tile.height=96
 let brush=tile.getContext('2d'),glow=brush.createRadialGradient(48,48,0,48,48,48)
 for(let [x,c] of [[0,'#fffaaf'],[.155,'#ffcb71a6'],[.42,'#ffab4448'],[1,'#eba72300']])glow.addColorStop(x,c)
 brush.fillStyle=glow;brush.fillRect(0,0,96,96)
 const glowMap=new T.CanvasTexture(tile)
 for(let [x,y,z] of [[-1,1.93,.29],[1,1.93,.29],[19.47,1.9,7.23],[21.74,1.9,7.23],[10,2,22],[12,2,22],[18,2,33.11],[35,2,7.32],[27,2.96,8.32],[14,.72,24.86],[23,1,8]]){
    let h=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
    at(h,x,y,z,sc);halos.push(h)
 }
 // A picnic supper and a trail of returned toys.
 let dinner=m(34.3,0,25,b=>{
   b.box(tan,0,.7,0,1.82,.094,.76)
   for(let x of [-.69,.69])b.box(wood,x,.342,0,.13,.671,.52)
   for(let x of [-.61,.61])b.pole(ivory,x,.773,0,.4,.04)
   b.pole(milk,0,.912,0,.094,.43).orb(gold,0,1.18,0,.091,.16,.09)
 })
 let gifts=m(20.13,.128,8.64,b=>{ball(b,0,.034,0,.55);b.orb(blue,.41,0,-.09,.23);b.orb(gold,.87,.043,0,.18)})
 const flags=m(0,0,0,b=>{
   for(let j=0;j<14;j++){
     let x=19.59+j*.57,z=10.15-.37*Math.sin(j*1.76)
     b.pole(leaf,x,.27,z,.03,.53)
     for(let k=0;k<5;k++)b.orb([pink,ivory,gold][j%3],x+.091*Math.sin(k*1.257),.54+.09*Math.cos(k*1.257),z,.104)
     b.orb(gold,x,.54,z+.049,.081)
   }
 })
 return (g,t,id,q,cast)=>{
  let {s,lead:p}=g,f=s.flags,day=s.time
  const active=day>=2
  dinner.visible=active;gifts.visible=!!f.trust;flags.visible=!!f.turn
  for(let [i,h] of halos.entries()){
   h.visible=(i===9?!!f.pickle:i>7?!!f.turn:active)&&!g.pref.low
   h.scale.setScalar((i===9?.72:1.47)+.097*Math.sin(t*2+i));h.material.opacity=.53
  }
  for(let [i,a] of local.entries()){
   let [type,size,home,afternoon,evening,night,done]=visits[i],now=type==='possum'&&id==='possum'?home:[home,afternoon,evening,night][day]
   let D=f[done],x=now[0],z=now[1],y=.033
   if(type==='hen'&&D){x=35.73+i*.71;z=9.4}
   if(type==='cat'&&day===3)y=i===4?2.67:2.44
   if(type==='goose'&&D)x+=.46
   if(!a.started){a.position.set(x,y,z);a.started=true}
   let freeze=id==='possum'&&type==='possum'&&q<2.88
   let a1=t*(D?.92:.6)+i*2.33
   let speed=freeze?0:Math.sin(a1)*.53
   let reach=type==='cat'&&day===3?.161:1
   let x1=x+speed*reach,z1=z+.29*Math.cos(a1)*reach
   a.position.lerp(new T.Vector3(x1,y,z1),.084)
   a.visible=range(p,{x,z})<21||id==='possum'
   if(!a.visible)continue
   let close=range(p,{x,z})<3.21
   a.rotation.y=close?bearing({x,z},p):a1+1.57
   a.rotation.z=freeze?1.17*ease(0,.61,q):0
   a.act(freeze?0:t,close||freeze?0:.46,close?[.29,-.52,.48,-.18][p.i]:0,freeze?-.82*ease(1.72,2.17,q):D?.19:0)
  }
  for(let [i,a] of parade.entries()){
   let dance=id==='socks'||f.socks&&active
   a.visible=day>=2||id==='socks'||f.trade
   a.sock.visible=dance
   a.position.set(20.22+1.65*i+(dance?.56*Math.sin(t*3):0),.038+(dance?.097*Math.abs(Math.sin(6*t)):0),26.16+i*.364)
   a.rotation.y=Math.PI+(dance?.52*Math.sin(t*3):0);a.act(t,dance?.56:0,Math.sin(t),.125)
  }
  card.visible=(f.lid||f.trade)&&id!=='socks';card.rotation.y=.21*Math.sin(t)
  old.visible=f.turn||id==='mud';old.act(t,id==='mud'?.74:0,.22*Math.sin(t),.11)
  old.position.set(id==='mud'?18.9+q*.7:19.61,.039,id==='mud'?30.9:7.71);old.rotation.y=id==='mud'?1.54:.82
  for(let [i,a] of puppies.entries()){
    a.visible=f.trust&&(!id||id!=='trust'||q>1.33+i*.45);a.act(t,.21,.26*Math.sin(t*3+i),.21)
    const h=id==='trust'?ease(1.33+i*.45,2.87+i*.45,q):1
    a.position.set(20.28+.57*i,f.basket?.5:.04,7.22+.67*h+.09*Math.sin(t+i));a.rotation.y=.32
  }
  bike.visible=day===1;bike.position.set(-2+6*Math.sin(t*.31),.038,12.2);bike.rotation.y=Math.cos(t*.31)<0?Math.PI:0;bike.spin(bike.position.x,t)
  kids.forEach((k,i)=>{k.visible=day===1;k.arm.rotation.z=.45*Math.sin(t*4+i);k.rotation.y=i?-1.39:1.39})
  laundry.rotation.x=.18*Math.sin(t*2.3);sprayer.visible=day===0;sprayer.rotation.y=t
  for(let [i,o] of rings.entries()){o.scale.setScalar(.54+((t*.6+i*.63)%1.9))}
  marks.visible=!!f.geese
  for(let [i,a] of boats.entries()){
    let regatta=id==='race',u=regatta?ease(0,4.95,q):id==='boat'?ease(.26,3.99,q):f.boat?1:0
    a.visible=i===0||regatta||!!f.race
    a.position.set(i===0?9+4.82*u:7.3-(11+i*.35)*u,.144+.044*Math.sin(t*3+i),35.32+.294*i);a.rotation.z=.072*Math.sin(t*2)
  }
  cup.visible=!f.wheel||id==='wheel';if(id==='wheel')cup.position.set(mix(21,18.78,ease(.34,1.79,q)),.32,mix(29,28.16,ease(.34,1.79,q)))
  chute.visible=!f.chute||id==='chute'
  if(id==='chute'){
   let u=ease(.52,1.87,q);chute.position.set(15.24+1.78*u,.957-.46*u,30.9)
  }
  cart.position.z=f.cart?28.6+(id==='cart'?ease(.32,1.53,q):1)*.92:28.6
  acorn.position.set(33.56+(id==='shelf'?ease(.38,2,q)*1.87:0),.91-(id==='shelf'?ease(.73,1.8,q)*.68:0),30.34);acorn.rotation.z=t
  ramp.visible=f.ramp;ramp.scale.z=id==='ramp'?ease(.4,1.71,q):1
  cover.visible=f.canopy;cover.scale.x=f.peg?1:.62
  for(let i=0;i<3;i++)gears[i].rotation.z=mix(gears[i].rotation.z,(s.parts[i]-i-2)*.86,.24)
  if(f.petal)mill.rotation.z=-t*.72
  missing.visible=!!f.petal;missing.rotation.z=mill.rotation.z
  water.visible=f.turn;water.rotation.y=t*.84;brook.visible=f.leaves;leaves.visible=!f.leaves||id==='leaves';leaves.scale.setScalar(id==='leaves'?1-ease(.47,1.93,q):1);wheel.rotation.z=f.turn?t:0
  basket.visible=f.basket;picnic.position.y=id==='picnic'?.089+.394*Math.sin(q*.783):.078
  fire.visible=active;fire.position.y=.26*Math.sin(t*1.8);fire.position.x=.31*Math.sin(t*.93)
  lamps.visible=active||g.weather>.21
  butterfly.position.set(6+.64*Math.sin(t),.76+.21*Math.sin(2*t),18+.36*Math.sin(t*2.1));butterfly.scale.x=.69+.283*Math.cos(14*t)
  dew.visible=g.lead.act==='sniff'&&p.age<6||g.goal?.id==='scent'||g.goal?.id==='dry'
  dew.position.set(p.x,.015,p.z);dew.rotation.y=g.goal?bearing(p,g.goal):p.yaw
  for(let i=0;i<prints.length;i++){
    let a=prints[i],w=g.tracks[i]
    a.visible=!!w&&t-w.t<30
    if(a.visible){let x=w.x+.14*(w.side?1:-1);a.position.set(x,.062,w.z);a.rotation.y=w.a}
  }
  rainMesh.visible=g.weather>.035
  if(rainMesh.visible){
    let n=Math.floor(300*g.weather*(g.pref.low?.41:1));cloud.setDrawRange(0,n*2)
    for(let j=0;j<n;j++){
     let x=p.x+Math.sin(j*7)*5,z=p.z+Math.cos(j*103)*5,y=4.9-((t*4.3+j*.7341)%4.9)
     if(x>8&&x<15&&z>22&&z<26.3||x>22&&x<28&&z>17&&z<25||f.canopy&&Math.abs(x+z-48)<1.77)y+=3
     rain.set([x,y,z,x+.021,y+.19,z],6*j)
    }
    cloud.attributes.position.needsUpdate=true
  }
 }
}
