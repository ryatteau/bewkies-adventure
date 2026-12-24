import {by} from './trail.js'
// Dimensions are in scene metres. X and Z locate the centre of each contact surface.
// The trough runs from the fountain rim to the pile of leaves.
export const rill={x:24.31,z:10.01,width:.696,length:2.93,yaw:.422}
export const sill={x:-1.817,y:.846,z:.355,w:1.68,d:.656}
export const creek={left:-9.66,right:14.22,bank:34.61,far:37.42,surface:.043}
export const chimes=[[-4,29.58,2.229],[18,31.6,2.71],[32,29.72,2.475]]
export const jukebox={x:-12.88,z:-6.88}
export const edgeTreeX=i=>i%2?(i<=5?-16.85:-13.65):39.22
export const ropePost={x:7,z:15,r:.151,h:1.2,base:0,type:'scratch',action:'scratch'}
// Clear width, hinge axis, outside latch and the landing on the far side.
export const littleDoor={x:-.99,z:22.5,width:1.96,latch:.465,face:22.222,exit:23.49}
// The moving props, the pets and the ground-level interaction points share dimensions.
export const wagon={x:18.42,z:28.68,travel:.85,length:1.21,width:.847,radius:.181}
export const vacuum={x:9.4,z:24,r:.517,base:.05,deck:.244}
export const quilt={x:4.7,z:32,w:2.26,d:1.85}
export const bakerSpot={x:20.63,z:31.11,y:.049,scale:.80}
export const picnicKids=[[3.03,32.81,.59],[6.32,32.87,.63]]
export const swing={x:-.19,z:17,y:3.003,arm:1.87,r:.832,inner:.674,wait:{x:0,z:15.76}}
export function angleAt(t,release,less){
 // Under-damped small-angle solution, frequency set by axle-to-centre distance.
 const t0=release??0,q=Math.max(0,t-t0),omega=Math.sqrt(9.81/swing.arm),a=less?.024:.142
 if(release==null)return a*Math.sin(omega*t)*(.88+.12*Math.exp(-.3*t))
 const start=angleAt(t0,null,less),drag=.84,f=Math.sqrt(omega*omega-drag*drag)
 const speed=a*omega*Math.cos(omega*t0)*(.88+.12*Math.exp(-.3*t0))
 return Math.exp(-drag*q)*(start*Math.cos(f*q)+(speed+drag*start)/f*Math.sin(f*q))
}
const arc=new WeakMap()
export const tireZ=s=>arc.get(s)??swing.z
export function tireAngle(g){
 if(g.ride)return g.ride.angle
 const t=g.swingTime||0
 if(g.coast&&!g.show?.replay&&g.scene!=='swing'){
   const u=t-g.coast.time
   if(u>=0&&u<7)return g.coast.speed*Math.exp(-u)*Math.sin(2.06*u)/2.06
 }
 const release=g.s.flags.swing?(g.scene==='swing'?t-g.show.t+.56:g.release??t-20):null
 return angleAt(t,release>t?null:release,g.pref.motion)
}
export function stepSwing(g){
 const t=g.swingTime
 if(!g.s.flags.swing)g.release=null
 else if(g.scene==='swing')g.release??=t-g.show.t+.56
 const a=tireAngle(g)
 arc.set(g.s,swing.z-(swing.arm+swing.inner)*Math.sin(a))
}
export const grillSpot={x:bakerSpot.x+.19*bakerSpot.scale,z:bakerSpot.z-.841*bakerSpot.scale,width:1.36,depth:.78,wing:.48}
export const tunnels=[[2.1,12.9],[2.1,14.25],[6.45,20.12],[19.24,23.89]]
export const pots=[[8.45,25.81,.025],[14.57,25.81,.025],[9.5,22.5],[-6.62,-3.06],[-3.09,.47,.12]]
// Location and orientation of each low front porch, shared by posts and footing.
export const porches=[[-7.257,31,true],[-7.257,17,true],[35,7.743,false]]
export const support=[],planks=[]
export function boardwalk(high){
 for(let i=1;i<high.length;i++){
   const a=high[i-1],b=high[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),n=Math.ceil(d/.42),yaw=Math.atan2(dx,dz)
   for(let j=0;j<n;j++){
     let t=(j+.5)/n,x=a.x+t*dx,z=a.z+t*dz,y=a.y+t*(b.y-a.y)
     planks.push({x,z,y,w:1.58,d:d/n-.013,yaw,j})
     // Span the blanket and the bakery forecourt. Do not run a column through
     // the play area, the return chute or the trail of muddy prints.
     const posts={4:[3,8,15],5:[6,12],6:[3],7:[11]}[i]
     if(posts?posts.includes(j):j%8===3)for(let sign of [-1,1])support.push([x+sign*.692*Math.cos(yaw),z-sign*.692*Math.sin(yaw),y])
   }
 }
}
export function fixtures(walls,trees,high){
 boardwalk(high)
 const box=(x,z,w,d,h,action='',base=0,type='fixture',extra={})=>walls.push({x,z,w,d,h,base,type,action,...extra})
 const pole=(x,z,r,h,action='',base=0,type='support')=>walls.push({x,z,r,h,base,type,action})
 walls.push(ropePost)
 const door=littleDoor
 for(let x of [-1.095,1.095])box(x,door.z,.21,.61,1.79)
 box(0,door.z,2.4,.61,1.84,'',1.635,'lintel')
 // The panel rests along the side of the path when the opening is clear.
 box(door.x,door.z+door.width/2,.202,door.width,1.6,'',0,'openFlap')
 for(let [x,z,s] of trees)pole(x,z,.082*s,1.44*s,'',0,'wood')
 for(let i=0;i<25;i++)pole(edgeTreeX(i),-7+i*1.86,.24,3.9,'',0,'wood')
 for(let [x,z] of pots)pole(x,z,.225,.45)
 for(let [x,z] of [[1.98,8],[-6.3,20]]){box(x,z,.098,.096,.728);box(x,z,.41,.472,1.02,'',.64)}
 for(let x of [8,10,12,15])for(let z of [22,26.17])box(x,z,.18,.18,2.52,'',0,'post')
 for(let k of [-1,1]){
   box(17,17+1.52*k,.31,.114,1.21)
   for(let j of [-1,1])pole(10+1.22*k,14+j,.07,1.6)
   box(10+1.21*k,15,.14,.14,3.13,'',1.59)
   box(10+.84*k,14.2,2.08,3.3,4,'',3.04,'roof')
 }
 box(10,14,3,2.6,1.7,'nest',1.5,'deck')
 for(let p of planks)box(p.x,p.z,p.w,p.d,p.y,'',p.y-.145,'deck',{yaw:p.yaw})
 for(let [x,z,h] of support)pole(x,z,.054,h)
 box(11.5,24,7.3,4.57,3.3,'',2.24,'roof')
 box(-6.17,-1.7,1.9,4,2.68,'',2.49,'roof')
 box(-1.58,1.41,7.56,1.62,3.2,'',2.74,'roof')
 pole(-.66-.302*1.74,17,.086*1.74,4.18)
 box(-.55,17,1.64,.23,3.21,'',2.68,'branch')
 // A fixed waiting envelope for the path planner. The tire itself is checked separately.
 for(let [x,z] of tunnels){
   for(let k of [-1,1])box(x+k*.785,z+.56,.22,1.34,1.31,'',0,'tube')
   box(x,z+.56,1.62,1.34,1.55,'',1.27,'deck')
 }
 box(10,15,.34,.35,2.34)
 box(14.75,23,.225,1.8,2.4,'mirror')
 box(12.5,25.56,2.4,.9,.72,'cushion')
 pole(vacuum.x,vacuum.z,vacuum.r,vacuum.base+vacuum.deck,'robot')
 pole(bakerSpot.x,bakerSpot.z,.291,2.3,'',0,'baker')
 const {x:gx,z:gz,width,depth,wing}=grillSpot,k=bakerSpot.scale
 box(gx,gz,width*k,depth*k,1.15*k+bakerSpot.y,'',0,'grill')
 for(const side of [-1,1])box(gx+side*(width+wing)*k/2,gz,wing*k,.69*k,bakerSpot.y+.95*k,'',bakerSpot.y+.82*k,'grill')
 pole(.8,25.7,.398,.602,'tiny')
 for(let [x,z,id] of [[-3,32.2,'round'],[3.6,29.7,'star']])pole(x,z,.402,.44,id)
 box(16.05,30.86,2.10,.54,.88,'chute')
 pole(17.43,30.86,.38,.34,'chute')
 box((creek.left+creek.right)/2,(creek.bank+creek.far)/2,creek.right-creek.left,creek.far-creek.bank,.172,'',0,'water')
 for(const [x,z,top] of chimes)box(x,z,.74,.22,top,'',top-.477,'chimes')
 box(35.32,26.01,3.85,.15,2.45,'',1.73,'line')
 box(14.418,30.86,.94,.715,.334,'chute')
 pole(by.trade.x,by.trade.z,.47,.55,'trade')
 for(let n of [0,1]){
  const z=wagon.z+wagon.travel*n
  box(wagon.x,z,wagon.width,wagon.length,.83,'cart',0,'cart',{state:n})
  box(wagon.x,z+.753,.14,.33,1.24,'cart',.22,'cart',{state:n})
 }
 box(34.158,30.35,1.72,.59,.41,'shelf')
 box(32.781,30.35,1.023,.712,.211,'shelf')
 pole(35.58,30.35,.382,.3,'shelf')
 box(34.3,25,1.82,.76,.78,'',0,'supper')
 for(let x of [33.46,37.18])pole(x,26,.045,2.48)
 for(let i=0;i<4;i++)for(let k of [-1,1])pole(30+i*2+k*1.17,18-i*2+k*1.17,.06,2.14)
 // The planks are walkable. Only the front posts block movement.
 for(const [x,z,side] of porches){
   for(const k of [-1,1])box(x+(side?.37:k*2.11),z+(side?k*2.11:.37),.17,.17,2.6)
 }
 box(33,15.33,10,3.19,2.21,'',1.96,'canopy',{yaw:Math.PI/4})
 for(let j=0;j<12;j++)box(32,25.74+j*.31,1.61,.335,.2+j*.22,'ramp',Math.max(0,j*.22-.11),'ramp')
 pole(35.8,11.4,.0735,2.09,'bell')
 box(25,21.06,5.27,7.9,2.66,'',2.46,'deck')
 for(let k of [-1,1])for(let j=0;j<11;j++){
   let z=17.48+j*.716
   box(25+2.36*k,z,.134,.221,2.46)
   pole(25+2.1*k,z,.25,.58)
 }
 for(let j=0;j<3;j++){
   const x=[23.62,25.42,26.42][j],z=23-1.65*j
   pole(x,z,.049,.95,'flower'+j)
   box(x,z,1.17,.14,1.75,'flower'+j,.49)
 }
 box(20.6,6.27,3.08,1.68,2.18,'trust')
 pole(27,7,.99,5.07,'petal')
 pole(23,8,.97,.463,'turn')
 box(rill.x,rill.z,rill.width,rill.length,.145,'leaves',0,'rill',{yaw:rill.yaw})
 box(23,9,1,.186,1.2,'turn')
 box(20.92,7.86,2.41,1.33,.5,'basket',0,'basket')
 for(let w of walls){
   if(w.gate)w.action=w.gate
   if(w.r)w.w=w.d=w.r*2
   w.base??=0
   w.c=Math.cos(w.yaw||0);w.s=Math.sin(w.yaw||0)
   w.hx=(w.w*Math.abs(w.c)+w.d*Math.abs(w.s))/2
   w.hz=(w.d*Math.abs(w.c)+w.w*Math.abs(w.s))/2
 }
}
