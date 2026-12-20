import * as T from './vendor/three.module.min.js'
import {animal,person} from './neighbors.js'
import {Batch,at,shade,navy,ivory,gold,pine,berry} from './scenery.js'
import {build,ball,wood,tan,red,pink,aqua,leaf,blue,road} from './yards.js'
import {prop} from './actors.js'
import {by,range,bearing,wrap,places} from './trail.js'
import {clamp,mix,ease,bump} from './roster.js'
import {seedRandom} from './sound.js'
import {waterside} from './creek.js'
import {playTables,flowerLights} from './games.js'
import {redWagon} from './props.js'
import {picnic} from './picnic.js'
import {picnicKids,rill} from './solids.js'
import {puppy,cradle} from './puppy.js'
import {gardenBeat,henStep} from './moments.js'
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
 const creek=waterside(sc,b),tables=playTables(sc,b)
 // Bread patio, wheel, return cart, rolling trough, trade stool.
 b.box(0xac654f,18,.023,31,6.25,.037,3.9)
 for(let i=0;i<13;i++)b.box(0xda986d,15.06+i*.49,.044,31,.461,.009,3.72)
 b.box(0xe8b763,18.4,.051,29.55,1.55,.014,1.47)
 for(let j=0;j<5;j++)b.orb(tan,20+j*.23,.89,32.36,.205,.223,.629,.6)
 b.box(wood,20.42,.392,32.36,1.37,.76,.75)
 for(let j=0;j<5;j++){
   const x=19.7+(j%2?.085:-.085),z=29.77+j*.4
   b.orb(0x765343,x,.054,z,.158,.013,.116)
   for(let i=-1.5;i<=1.5;i++)b.orb(0x765343,x+i*.051,.054,z-.086+.012*i*i,.044,.014,.052)
 }
 b.pole(wood,14.04,1,31.56,.084,2.1);sock(b,14.12,1.72,31.56,berry)
 for(let i=0;i<7;i++)b.box(i%2?ivory:red,15+.49*i,.046,30.21-i*.636,.241,.042,.106)
 b.pole(wood,21,.25,26,.66,.5).pole(tan,21,.507,26,.94,.089)
 const card=m(21,.95,26,b=>{b.box(milk,0,0,0,.734,.779,.065).box(wood,0,-.117,-.049,.171,.48,.04)
  for(let a of [.785,-.785])b.box(berry,0,.072,-.093,.689,.114,.026,0,0,a)})
 const lid=m(21,.68,25.51,b=>b.pole(0xaabbcc,0,0,0,.36,.054).pole(gold,0,.031,0,.249,.025))
 const cart=redWagon(sc)
 const cup=m(21,.336,29,b=>b.shape('ring',aqua,0,0,0,.535,.535,2.25))
 const trail=Array.from({length:7},(_,i)=>m(18.02+i*.21,.055,31.45+(i%2?.099:-.066),b=>{
    b.orb(ivory,0,0,0,.122,.016,.101)
    for(let j=-1;j<=1;j++)b.orb(ivory,.077,0,j*.042,.035,.017,.035)
 }))
 const chimeBow=m(-4,1.98,29.47,b=>{
   b.pole(wood,0,.202,0,.017,.425)
   for(let k of [-1,1])b.orb(blue,k*.122,0,0,.25,.16,.096,0,0,k*.38).bar(aqua,[0,0,0],[k*.1,-.18,0],.055)
   b.orb(aqua,0,0,0,.102)
 })
 const ramp=m(32,2.621,29.43,b=>{
   b.box(aqua,0,0,-2.212,1.61,.14,4.43)
   for(let i=0;i<11;i++)b.box(milk,0,.087,-.21-i*.393,1.585,.056,.106)
 })
 ramp.rotation.x=-.629
 const pull=m(31.96,2.74,29.08,b=>b.shape('ring',gold,0,0,0,.25,.25,.62))
 const loop=m(32.62,1.98,16.01,b=>{
   b.bar(wood,[0,0,0],[0,-1.16,0],.037);b.shape('ring',gold,0,-1.28,0,.289,.295,.68)
 })
 b.bar(wood,[32.62,.053,16.04],[32.62,.418,16.04],.069).orb(berry,32.62,.414,16.04,.11)
 const cord=m(30.27,2.08,18.11,b=>b.bar(blue,[0,0,0],[0,-.71,0],.052).shape('ring',gold,0,-.86,0,.303,.303,.74))
 const bone=m(-4,.11,18,q=>{
   q.box(ivory,0,0,0,.419,.077,.109)
   for(const sign of [-1,1])for(const side of [-1,1])q.orb(ivory,.19*sign,0,.061*side,.144)
 })
 const notes=Array.from({length:3},(_,i)=>m(by.juke.x,.8,by.juke.z,q=>{
   q.orb([gold,blue,pink][i],0,0,0,.154,.105,.071)
   q.box([gold,blue,pink][i],.056,.109,0,.026,.215,.03)
   q.box([gold,blue,pink][i],.103,.217,0,.123,.053,.034)
 }))
 const cover=m(33,2.09,15.33,b=>{for(let j=-6;j<=6;j++)b.box(j%2?milk:blue,j*.532,0,-j*.532, .752,.124,3.18,0,.785)})
 for(let i=0;i<4;i++)for(let j of [-1,1])b.pole(wood,30+i*2+j*1.17,1,18-i*2+j*1.17,.12,2.14)
 for(let x of [30.6,33,35.7])b.box(wood,x,2.15,15.5-(x-33),2.53,.159,.15,0,.785)
 b.pole(wood,35.8,1,11.4,.147,2).box(tan,35.96,1.95,11.4,.701,.16,.154)
 bell(b,36.13,1.476,11.41)
 const porchBell=m(14.1,1.93,21.57,q=>bell(q,0,-.19,0))
 // Keep the fallen fruit clear of the visitor's feet and resting place.
 for(let i=0;i<9;i++){
   const x=i===3?37.81:37.68+.97*Math.sin(i*3),z=i===4?16.84:i===3?16:16.68+.83*Math.cos(i)
   b.orb(red,x,.108,z,.213,.209,.218)
   b.bar(wood,[x,.196,z],[x+.022,.254,z],.016)
   b.orb(leaf,x+.053,.228,z,.102,.026,.046,0,0,.32)
 }
 // A model town sits over a timber tunnel. The flower outlines show their final rotation.
 const gears=[],lights=[]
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
  gears.push(m(x,1.1,o.z+.09,b=>{spin(b,i+4,[pink,gold,ivory][i]);for(let side of [-1,1])b.orb(berry,0,.49,.102*side,.135)}))
  lights.push(flowerLights(sc,x,o.z,i))
 }
 // Garden shelter, stream, miniature sluice and windmill.
 b.box(0x382b24,20.6,.704,6.27,2.84,1.43,.14)
 for(const side of [-1,1])b.box(wood,20.6+side*1.19,.7,6.27,.7,1.43,1.64)
 b.box(wood,20.6,1.279,6.27,1.68,.274,1.64)
 b.box(0x493325,20.6,1.144,7.082,1.71,.075,.123)
 for(let i of [-1,1])b.box(leaf,20.6+.87*i,1.66,6.29,2.12,.177,2.16,0,0,-i*.382)
 const medal=m(20.6,1.31,7.111,b=>{
   b.orb(0xfec443,0,0,0,.304,.304,.052)
   b.orb(wood,0,-.033,.032,.115,.089,.021)
   for(let j=-1;j<=1;j++)b.orb(wood,.06*j,.058-.026*Math.abs(j),.032,.041,.053,.021)
 })
 const backMedal=medal.clone();backMedal.position.z=5.425;backMedal.rotation.y=Math.PI;sc.add(backMedal)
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
 // The same trough footprint is used by physics, the paw trail and the water.
 const gutter=m(rill.x,0,rill.z,q=>{
   q.box(0xb3a089,0,.017,0,rill.width,.023,rill.length)
   for(const side of [-1,1])for(let j=0;j<10;j++)
     q.orb(j%2?0xc7b288:0xaaa18d,side*.326,.062,-1.329+.295*j,.123,.137,.333)
 },1,rill.yaw)
 gutter.name='Garden stream banks'
 const surface=m(23,.406,8,q=>q.pole(river,0,0,0,1.76,.042))
 const spray=m(23,.44,8,q=>{
   for(let i=0;i<9;i++){
     const a=2*Math.PI*i/9
     for(let j=0;j<=16;j++){
       const f=j/16,r=.104+.65*f
       q.orb(j%3?0x87dfed:0xc5fafa,r*Math.cos(a),.578*(1-f)+2.39*f*(1-f),r*Math.sin(a),.049,.069+.041*f,.049)
     }
   }
 })
 const brook=m(rill.x,.044,rill.z,q=>q.box(river,0,0,0,.61,.03,rill.length-.04),1,rill.yaw)
 const leaves=m(24.7,.108,10.92,b=>{for(let i=0;i<18;i++)b.shape('leaf',i%2?gold:wood,(r()-.5)*.76,r()*.21,r()-.5,.296,.103,.385,.16,r()*3)})
 const wheel=m(23,.68,9,q=>{
   q.shape('ring',wood,0,0,0,1,1,2)
   for(let j=0;j<6;j++)q.box(tan,0,0,0,.96,.073,.079,0,0,j*.524)
   q.orb(bronze,0,0,.066,.218,.218,.157)
   q.bar(bronze,[0,0,0],[0,0,-.67],.096)
   const {handle}=gardenBeat(0)
   q.orb(gold,.352*Math.cos(handle),.352*Math.sin(handle),.116,.161,.161,.156)
 })
 wheel.name='Garden handwheel'
 const basket=m(20.92,.023,7.86,cradle)
 const blanket=picnic(sc)
 let tint=b.mesh();sc.add(tint)
 const old=animal(sc,'old',1.13),puppies=[0,1,2].map(i=>puppy(sc,i))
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
 const kids=picnicKids.map(([x,z,s],i)=>person(sc,x,z,s,i===1))
 let laundry=m(34,2.087,26,b=>{for(let j=0;j<5;j++)b.box([pink,blue,ivory,gold,aqua][j],j*.678,0,0,.544,.66,.02)})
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
 let gifts=m(20.19,.102,8.55,b=>{b.orb(aqua,0,0,0,.19);b.orb(blue,.324,0,-.03,.196);b.orb(gold,.755,-.01,0,.17)})
 const flags=m(0,0,0,b=>{
   for(let j=0;j<14;j++){
     let x=j<3?18.34+j*.278:j<7?22.32+(j-3)*.267:25.23+(j-7)*.51,z=j<7?6.38+.086*j:9.59-.327*Math.sin(j*1.76)
     b.pole(leaf,x,.27,z,.03,.53)
     for(let k=0;k<5;k++)b.orb([pink,ivory,gold][j%3],x+.091*Math.sin(k*1.257),.54+.09*Math.cos(k*1.257),z,.104)
     b.orb(gold,x,.54,z+.049,.081)
   }
 })
 return (g,t,id,q,cast)=>{
  let {s,lead:p}=g,f=s.flags,day=s.time
  const active=day>=2
  const garden=gardenBeat(id==='turn'?q:f.turn?7:0)
  backMedal.visible=medal.visible=!!s.goldenPaw
  dinner.visible=active;gifts.visible=!!f.trust&&!f.basket;flags.visible=!!f.turn&&garden.flowers>0
  flags.scale.y=.01+.99*garden.flowers
  for(let [i,h] of halos.entries()){
   h.visible=(i===9?!!f.pickle:i>7?!!f.turn:active)&&!g.pref.low
   h.scale.setScalar((i===9?.72:1.47)+.097*Math.sin(t*2+i));h.material.opacity=.53
  }
  creek(g,t,id,q,local[0]);tables(id,q,f)
  trail.forEach((a,i)=>a.visible=id==='nest'?q>5.1+i*.37:!!f.nest&&!f.mud)
  chimeBow.visible=id==='chimes'&&q>1.84||!!f.chimes&&id!=='chimes'
  chimeBow.position.y=id==='chimes'?2.03-.329*ease(1.84,2.75,q):1.701
  chimeBow.rotation.z=g.pref.motion?0:.23*Math.sin(t*4)
  for(let [i,a] of local.entries()){
   if(i===0)continue
   let [type,size,home,afternoon,evening,night,done]=visits[i],now=type==='possum'&&id==='possum'?home:[home,afternoon,evening,night][day]
   let D=f[done],x=now[0],z=now[1],y=.033
   if(type==='hen'||type==='possum')y=.008
   if(type==='hen'&&id==='hens'){
     const jump=henStep(q,i-1)
     a.visible=true;a.started=false
     a.position.set(36.24+(i-1)*1.08,jump.y-.023,9.038+jump.step)
     a.rotation.set(0,i===1?.73:-.72,0)
     const pace=bump(q,.09,.25,.64,.8)+bump(q-(i-1)*1.51,1.93,2.08,2.2,2.39)
     a.act(q,.52*pace,.142*Math.sin(q*3),-.22,jump)
     continue
   }
   if(type==='possum'&&id==='possum'){
     a.visible=true;a.started=false
     const getUp=ease(2.3,3.19,q),step=ease(3.21,4.99,q)
     a.position.set(36.93+.34*step,.009+.049*(1-getUp),16.02+.078*step)
     a.rotation.set(0,2.12-.28*getUp,1.15*(1-getUp))
     a.act(q,.61*bump(q,3.32,3.74,4.52,5.01),-.21,.082)
     continue
   }
   if(id&&type!=='goose'){a.visible=false;a.started=false;continue}
   if(type==='hen'&&D){x=35.73+i*.71;z=9.4}
   if(type==='cat'&&day===3)y=i===4?2.67:2.44
   if(!a.started||a.day!==day){a.position.set(x,y,z);a.started=true;a.day=day}
   const close=range(p,{x,z})<3.21
   let a1=t*(D?.92:.6)+i*2.33
   let speed=Math.sin(a1)*.53
   let reach=type==='cat'&&day===3?.161:1
   let x1=x+speed*reach,z1=z+.29*Math.cos(a1)*reach
   const dt=clamp(t-(a.last??t),0,.09)
   a.last=t
   const dist=Math.hypot(x1-a.position.x,z1-a.position.z)
   if(!close&&dist>.001){
     const f=Math.min(1,dt*.57/dist)
     a.position.lerp(new T.Vector3(x1,y,z1),f)
     a.rotation.y+=wrap(Math.atan2(x1-a.position.x,z1-a.position.z)-a.rotation.y)*Math.min(1,dt*7)
   }else if(close)a.rotation.y+=wrap(bearing(a.position,p)-a.rotation.y)*Math.min(1,dt*6)
   a.visible=range(p,{x,z})<13
   if(!a.visible)continue
   a.rotation.z=0
   a.act(t,close?0:Math.min(.56,dist*6),close?[.29,-.52,.48,-.18][p.i]:0,D?.19:0)
  }
  for(let [i,a] of parade.entries()){
   let dance=id==='socks'||!!f.socks&&active&&id!=='trade'
   const pairing=!!f.stripe&&!f.socks
   a.visible=((day>=2||f.trade||pairing)&&range(p,{x:21,z:26})<14)||id==='socks'||id==='trade'
   a.sock.visible=dance||pairing
   a.position.set(20.22+1.65*i+(dance?.56*Math.sin(t*3):0),.038+(dance?.097*Math.abs(Math.sin(6*t)):0),26.16+i*.364)
   const exchange=id==='trade'?ease(.1,.8,q)*(1-ease(1.86,2.64,q)):0
   a.rotation.y=Math.PI+(dance?.52*Math.sin(t*3):0)
   a.act(t,dance?.56:0,Math.sin(t)*.26,.125,dance?.78:i?0:exchange)
   if(a.visible&&a.sock.visible){
    a.sock.position.copy(a.worldToLocal(a.grip.getWorldPosition(new T.Vector3())))
    a.sock.position.y-=.09
   }
   if(!i){
    lid.visible=id==='trade'
    if(lid.visible){
     const hold=a.grip.getWorldPosition(new T.Vector3())
     lid.position.set(21,.62,25.62).lerp(hold,ease(.19,.86,q))
     lid.scale.setScalar(1-ease(2.45,2.99,q))
     lid.rotation.x=-.28*exchange
    }
   }
  }
  card.visible=!!f.trade&&id!=='socks'&&(id!=='trade'||q>1.64);card.rotation.y=.21*Math.sin(t)
  const sniff=ease(.05,1.49,q)
  old.visible=!!f.turn&&range(p,{x:20,z:8})<14||id==='mud'
  old.act(t,id==='mud'?.66*(1-ease(.95,1.49,q)):0,.18*Math.sin(t),id==='mud'?.11-.32*sniff:.11)
  old.position.set(id==='mud'?18.91+.59*sniff:19.61,id==='mud'?.061:.039,id==='mud'?31.21:7.71);old.rotation.y=id==='mud'?1.63:.82
  const litter=!!f.trust&&old.visible&&id!=='mud'
  for(const pup of puppies)pup(t,id,q,!!f.basket,litter,g.pref.low)
  bike.visible=day===1
  if(bike.visible){
    const phase=t*.31,lap=Math.floor((phase+Math.PI/2)/Math.PI)
    const dir=lap%2?-1:1,dx=6*Math.sin(phase)
    // Ride clear of the play tunnel entrance and the tree beside it.
    bike.position.set(-2+dx,.038,10.55);bike.rotation.y=dir<0?Math.PI:0
    const glance=(1-ease(1,3.4,range(p,bike.position)))*Math.tanh((bike.position.z-p.z)*dir*2)
    bike.spin(lap*12+dir*dx,t,.65*glance)
  }
  kids.forEach((k,i)=>{k.visible=day===1&&id!=='race'&&id!=='boat'&&range(p,{x:4,z:31})<12;k.rotation.y=i?-2.08:2.08;k.act(t+i*.36,null,id==='picnic'?.33:0,range(p,{x:4,z:31})<5)})
  porchBell.rotation.x=id==='porch'?.773*Math.sin(14*(q-1.31))*bump(q,1.29,1.4,1.51,2.43):0
  laundry.rotation.x=.18*Math.sin(t*2.3);sprayer.visible=day===0;sprayer.rotation.y=t
  const roll=id==='wheel'?ease(.99,3.34,q):0
  cup.visible=!f.wheel||id==='wheel'
  cup.position.set(mix(21,18.96,roll),.297-.069*roll,mix(29,28.289,roll))
  cup.rotation.set(0,1.56*ease(2.83,3.4,q),7.511*roll)
  cart(f,id,q)
  ramp.visible=true
  ramp.scale.z=id==='ramp'?.034+.966*ease(1.06,2.98,q):f.ramp?1:.034
  pull.visible=!f.ramp||id==='ramp';pull.rotation.x=id==='ramp'?1.39*ease(.94,1.54,q):0
  cover.visible=true
  const stretch=id==='canopy'?ease(1.31,3.75,q):Number(!!f.canopy)
  cover.scale.x=cover.scale.z=.13+.87*stretch
  cover.position.set(30.1+2.9*stretch,2.09,18.23-2.9*stretch)
  cord.visible=!f.canopy||id==='canopy';cord.scale.y=id==='canopy'?1+.312*bump(q,1.24,1.66,1.8,2.23):1
  loop.visible=!!f.canopy
  loop.scale.y=1+.238*(id==='peg'?ease(.89,1.69,q):Number(!!f.peg))
  bone.visible=id==='dig';bone.scale.setScalar(ease(1.06,2.06,q))
  notes.forEach((note,i)=>{
    note.visible=id==='juke'
    const u=(q*.75+i/3)%1
    note.position.set(by.juke.x+(i===1?-1:1)*(.77+.25*Math.sin(i*3+u*4)),.89+1.1*u,by.juke.z+.06)
    note.scale.setScalar(Math.sin(Math.PI*u))
  })
  for(let i=0;i<3;i++){
   const n=g.wheelTurns[i]
   const angle=(n-i-2)*.86
   gears[i].rotation.z=g.pref.motion?angle:mix(gears[i].rotation.z,angle,.24)
   lights[i](n)
  }
  const fit=id==='petal'?ease(1.42,2.33,q):Number(!!f.petal)
  mill.rotation.z=id==='petal'?-Math.PI/2-.72*Math.max(0,q-2.36):f.petal?-t*.72:-Math.PI/2
  missing.visible=true;missing.rotation.z=mill.rotation.z
  missing.position.set(27-(1-fit)*.054,2.96,8.052+.278*(1-fit))
  if(!f.petal||id==='petal')missing.position.y=2.43+.53*fit
  surface.visible=spray.visible=garden.stream>0
  spray.scale.y=.01+.99*garden.stream;spray.rotation.y=.064*Math.sin(t*2)
  brook.visible=!!f.leaves
  const flow=id==='leaves'?ease(.98,2.17,q):1
  brook.scale.z=.001+.999*flow
  const end=(1-flow)*(rill.length-.04)*.5
  brook.position.set(rill.x+Math.sin(rill.yaw)*end,.044,rill.z+Math.cos(rill.yaw)*end)
  leaves.visible=!f.leaves||id==='leaves'
  leaves.scale.setScalar(id==='leaves'?Math.max(.001,1-ease(.47,2.24,q)):1)
  wheel.rotation.z=f.turn?garden.angle:0
  basket.visible=!!f.basket;blanket(g,id,q)
  fire.visible=active;fire.position.y=.26*Math.sin(t*1.8);fire.position.x=.31*Math.sin(t*.93)
  lamps.visible=active||g.weather>.21
  const tracking=id==='scent'||id==='dry'
  dew.visible=id?tracking:g.lead.act==='sniff'&&p.age<6||g.goal?.id==='scent'||g.goal?.id==='dry'
  if(tracking){
    const at=by[id]
    dew.position.set(at.x-.13,.016,at.z)
    dew.rotation.y=id==='scent'?.66:2.28
    dew.scale.z=.025+.975*ease(.33,2.14,q)
  }else{
    dew.scale.z=1;dew.position.set(p.x,.015,p.z);dew.rotation.y=g.goal?bearing(p,g.goal):p.yaw
  }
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
