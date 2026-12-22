// The rally has its own coordinates and clock. No walking state lives here.
export const toyCar={id:'roadster',x:-6.55,z:.07,pet:-1,text:'Drive the car?',icon:'🚗'}
export const tricks=['Zoomies','Cat’s Corner','Acorn Rattle','Sniff It Out']
export const beds=[[-10,-8],[10,-8],[-10,8],[10,8]]
export const boosts=[[-18,-7],[18,8]]
export const height=(x,z)=>Math.abs(z)<2.82?Math.max(0,1-Math.abs(x+4)/4)*.82:0
export const wet=(x,z)=>Math.hypot(x-17,z+13)<4
const clip=(x,m=1)=>Math.min(m,Math.max(-m,x))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const pt=(x,z)=>({x,z})
const facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const polar=(a,r,t)=>pt(a.x+r*Math.sin(t),a.z+r*Math.cos(t))
export function swept(a,b,c){
 const x=b.x-a.x,z=b.z-a.z
 const f=Math.max(0,Math.min(1,((c.x-a.x)*x+(c.z-a.z)*z)/(x*x+z*z||1)))
 return Math.hypot(a.x+x*f-c.x,a.z+z*f-c.z)
}
export function clearLine(a,b,r=5.18){return beds.every(([x,z])=>swept(a,b,pt(x,z))>r)}
function open(p){return Math.abs(p.x)<21&&Math.abs(p.z)<17&&clearLine(p,p)}
const circuit=[[-18,13],[-18,0],[-17,-13],[0,-15],[17,-13],[18,0],[17,13],[0,15]].map(a=>pt(...a))
const junctions=[...circuit,pt(0,0)]
function seed(level,tier){
 const coins=[]
 for(const [x,z,dx,dz,n] of [[-18,10,0,-2.3,5],[-18,-5,.35,-3,4],[-13,-15,4.8,0,6],[18,-12,0,4.7,6],[14,15,-5,0,6],[-12,0,3.1,0,9],[0,-11,0,4.5,6]]){
   for(let i=0;i<n;i++){
    const bend=(.68+tier*.22)*Math.sin(i*1.24+(level-1)*2.4+x*tier)
    coins.push(pt(x+i*dx+(dz?bend:0),z+i*dz+(dx?bend:0)))
   }
 }
 if(tier)for(const p of coins){
   if(level%2===0)p.x*=-1
   if(level%4<2)p.z*=-1
 }
 return coins
}
export function start(pet,solo=false,random=Math.random,level=1){
 const tier=Math.min(5,level-1)
 const pads=[boosts,[[0,-8],[-18,6]],[[18,4],[0,9]],[[9,0],[-18,-9]],[[0,-5],[12,15]],[[18,-4],[-11,-15]]][(level-1)%6]
 const ids=[pet,...[0,1,2,3].filter(i=>i!==pet)]
 const cars=ids.slice(0,solo?1:4).map((id,i)=>({
  id,x:[-18,-15.4,-20.5,-18][i],z:[13,14.6,14.6,16][i],yaw:Math.PI,
  speed:0,travel:0,turn:0,score:0,boost:0,guard:0,skill:0,cool:0,stall:0,drift:0,
  plan:i,think:random()*.22,bias:random(),target:circuit[1],reverse:0,pad:0
 }))
 return {cars,level,tier,pads,coins:seed(level,tier),solo,elapsed:0,clock:90,fx:[],contacts:new Set(),dash:0}
}
function hunt(q,c){
 let best=-Infinity,goal
 for(const a of q.coins){
  if(a.wait||!clearLine(c,a)||dist(c,a)<1)continue
  let value=-dist(c,a)-5*Math.abs(wrap(facing(c,a)-c.yaw))
  for(const b of q.coins)if(!b.wait&&dist(a,b)<5)value+=2.6
  if(c.plan===2&&Math.abs(a.z)<2)value+=3
  if(value>best){best=value;goal=a}
 }
 return goal
}
export function useTrick(q,c){
 if(c.cool>0)return
 c.cool=10;c.skill=[1.5,3,2,3][c.id]
 if(c.id===3)c.trail=hunt(q,c)
}
export function recover(q,c,flip=false){
 for(let i=0;i<60;i++){
  const p=polar(c,1.8+i*.14,c.yaw+(flip?Math.PI:0)+i*2.4)
  if(!open(p)||q.cars.some(o=>o!==c&&dist(p,o)<2.1))continue
  Object.assign(c,p,{yaw:flip?c.yaw+Math.PI:facing(p,pt(0,0)),speed:0,stall:0,turn:0,drift:0,think:0})
  return
 }
}
function rival(q,c,dt){
 c.think-=dt
 if(c.think<=0){
  c.think=.27-.026*q.tier+c.bias*.16
  let a=hunt(q,c)
  const options=(c.plan===1?circuit:junctions).filter(v=>dist(c,v)>3&&clearLine(c,v))
  const cost=v=>Math.abs(wrap(facing(c,v)-c.yaw))*7+dist(c,v)*.22
  options.sort((a,b)=>cost(a)-cost(b))
  if(!a||c.plan===1&&Math.min(Math.abs(a.x),Math.abs(a.z))<3&&Math.max(Math.abs(a.x),Math.abs(a.z))<14)a=options[0]
  c.target=a||pt(0,0)
  if(q.elapsed>2+c.bias*3&&Math.abs(wrap(facing(c,c.target)-c.yaw))<.7)useTrick(q,c)
 }
 const turn=wrap(facing(c,c.target)-c.yaw)
 return [clip(-turn*1.75),Math.abs(turn)>1?.16:.57+.044*q.tier+.20*c.bias]
}
function drive(q,c,dt,x,y,manual){
 for(const k of ['skill','cool','guard','boost','pad','happy'])c[k]=Math.max(0,(c[k]||0)-dt)
 const active=i=>c.skill>0&&c.id===i
 c.turn+=(x-c.turn)*Math.min(1,12*dt)
 if(y<-.12&&c.speed<.2)c.reverse+=dt
 else c.reverse=0
 const gas=y<-.12?(c.reverse>.36?y*.42:0):manual?Math.max(0,y):.76+.24*Math.max(0,y)
 const speed=gas*10*(c.boost?1.37:1)*(active(0)?1.36:active(3)?1.18:1)*(active(1)?1:1-.19*Math.abs(c.turn))
 c.speed+=clip(speed-c.speed,dt*(y<0?17:8))
 const sign=c.speed<0?-1:1
 c.yaw-=c.turn*dt*(active(1)?2.84:2.04)*Math.min(1,Math.abs(c.speed)*.66)*sign
 c.drift+=((active(1)?0:c.turn*Math.max(0,c.speed-6)*.061)-c.drift)*dt*7
 const prev=pt(c.x,c.z)
 Object.assign(c,polar(c,c.speed*dt,c.yaw+c.drift))
 let hit=false
 function push(nx,nz,amount){
  c.x+=nx*amount;c.z+=nz*amount;hit=true
  const d=wrap(Math.atan2(nx,nz)-c.yaw-(sign<0?Math.PI:0))
  if(Math.abs(d)<Math.PI*.5)c.yaw+=clip(d,dt*(Math.abs(x)>.3?.6:2.8))
 }
 if(Math.abs(c.x)>21)push(-Math.sign(c.x),0,Math.abs(c.x)-21)
 if(Math.abs(c.z)>17)push(0,-Math.sign(c.z),Math.abs(c.z)-17)
 for(const [x,z] of beds){
  const r=Math.hypot(c.x-x,c.z-z)
  if(r<5.15)push((c.x-x)/r,(c.z-z)/r,5.15-r)
 }
 c.travel+=dist(c,prev)*sign
 if(hit&&dist(c,prev)<dt*1.25&&Math.abs(c.speed)>2)c.stall+=dt
 else c.stall=0
 if(c.stall>.96){recover(q,c);return}
 if(!c.pad&&q.pads.some(([x,z])=>Math.hypot(c.x-x,c.z-z)<1.48)){
  c.pad=2;c.boost=1.2;if(!c.plan)q.sound('zoom')
 }
 if(active(3)&&(!c.trail||c.trail.wait||!clearLine(c,c.trail)))c.trail=hunt(q,c)
 const splash=wet(c.x,c.z)
 if(!c.plan&&splash&&!c.wet)q.sound('splash')
 c.wet=splash
 c.prev=prev
}
function contact(q){
 const now=new Set()
 q.cars.forEach((a,i)=>q.cars.slice(i+1).forEach(b=>{
  const d=dist(a,b)
  if(d>=1.64)return
  const key=a.id*4+b.id
  now.add(key)
  for(const [c,o] of [[a,b],[b,a]]){
   const p=polar(c,(1.65-d)*.5,facing(o,c))
   if(open(p))Object.assign(c,p)
   if(q.contacts.has(key)||!c.boost||o.guard||!o.score)continue
   for(let j=0;j<12;j++){
    const drop=polar(o,2.35,o.yaw+Math.PI+2.4*j)
    if(!open(drop)||!clearLine(o,drop,5.1))continue
    q.coins.push({...drop,loose:true,life:5,lock:.45})
    o.score--;o.guard=3;q.sound('tap');break
   }
  }
 }))
 q.contacts=now
}
export function step(q,dt,x=0,y=0,manual=false,sound=()=>{}){
 if(q.done)return
 q.sound=sound;q.elapsed+=dt
 if(!q.solo){
  q.clock=Math.max(0,90-q.elapsed)
  if(q.clock<=15){
   if(!q.dash)sound('bell')
   if(q.dash<8&&15-q.clock>=q.dash*.28){
    q.coins.push({...pt(-13+q.dash*3.65,1.62*Math.cos(q.dash*.81)),bonus:true});q.dash++
   }
  }
 }
 for(const c of q.cars){
  c.prev=null
  if(c.plan)drive(q,c,dt,...rival(q,c,dt),true)
  else drive(q,c,dt,clip(x),clip(y),manual)
 }
 contact(q)
 for(const a of q.coins){
  if(a.life){a.life-=dt;if(a.life<=0){a.gone=true;continue}}
  if(a.lock>0){a.lock-=dt;continue}
  if(a.wait){
   a.wait=Math.max(.001,a.wait-dt)
   if(a.wait<=.001&&q.cars.every(c=>dist(c,a)>2.6))a.wait=0
   continue
  }
  let winner,best=Infinity
  for(const c of q.cars){
    if(!c.prev||dist(c,c.prev)<.0001)continue
    const d=swept(c.prev,c,a)
    const reach=c.skill&&c.id===2?3.4:c.skill&&c.id===0?1.92:1.36
    if(d<reach&&d<best&&clearLine(c,a,4.35)){winner=c;best=d}
  }
  if(winner){
    const c=winner
    c.score++;c.happy=.45
    if(!c.plan){sound('coin'+(c.score%6));q.fx.push({...a,t:0,to:c.id===2&&c.skill?c:null})}
    if(a.loose||a.bonus)a.gone=true
    else a.wait=5
  }
 }
 q.coins=q.coins.filter(a=>!a.gone)
 q.fx=q.fx.filter(a=>(a.t+=dt)<.42)
 if(!q.solo&&q.clock<1e-7){q.clock=0;q.done=true}
}
export const winners=q=>q.cars.filter(c=>c.score===Math.max(...q.cars.map(o=>o.score)))
