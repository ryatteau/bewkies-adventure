// Each adventure owns four bits in its normal checkpoint.
export const yards=[[-2,6,'Front lawn'],[-2,15,'Tire swing'],[-3,27,'Blue cottage'],[12,31,'Creek bend']]
export const hollow=[[2,3,'Collar path'],[2,12,'Lookout trail'],[2,39,'Far bank'],[3,53,'Puppy trail']]
export function clue(s,spots){
 const left=spots.filter((_,i)=>!(s.stars & 1<<i))
 return left.length?'Stars '+(4-left.length)+'/4 · '+left[0][2]:'4/4 · Bluebird friend!'
}
export function discover(s,p,spots){
 const i=spots.findIndex(([x,z],i)=>!(s.stars & 1<<i)&&Math.hypot(x-p.x,z-p.z)<1.02)
 if(i<0)return
 s.stars|=1<<i
 return s.stars===15?'Four stars! A bluebird follows you.':spots[i][2]+' star! '+spots.filter((_,j)=>s.stars & 1<<j).length+' of 4'
}

// Sample sustained load, excluding pauses. Recovery needs more headroom than a downshift.
export function resolution(){
 let frames=0,total=0,level=0
 return (dt,mobile)=>{
   if(!mobile){frames=total=level=0;return 1}
   if(dt>0&&dt<=.25){
     total+=dt;frames++
     if(total>=2){
       const ms=1000*total/frames
       if(ms>35)level=Math.min(3,level+1)
       else if(ms<23)level=Math.max(0,level-1)
       total=frames=0
     }
   }
   return [1,.88,.77,.68][level]
 }
}
export function spring(dt,current,wanted){
 const delta=wanted-current
 const rate=13-Math.tanh(delta*4)*(delta<0?12:7)
 return 1-Math.exp(-dt*rate)
}
export function passingCloud(t){
 const front=Math.max(0,Math.sin(t*.062-.9))
 return front**4*(.29+.09*Math.cos(t*.22))
}

// Glance toward a nearby friend or a glint, then relax and blink.
export function notice(a,others,spots,mask,t,i){
 if(a.gait>.12||a.sploot||a.tumble||a.jump||a.bow||a.hide)return
 let best=4.6,angle=0
 function consider(x,z){
   const d=Math.hypot(x-a.x,z-a.z),q=Math.atan2(x-a.x,z-a.z)-(a.yaw||0)
   if(d>.15&&d<best&&Math.cos(q)>-.22){best=d;angle=Math.atan2(Math.sin(q),Math.cos(q))}
 }
 for(const b of others)if(b&&b!==a&&!b.hide)consider(b.x,b.z)
 spots.forEach(([x,z],j)=>{if(!(mask & 1<<j))consider(x,z)})
 if(best===4.6)return
 const u=(t+i*.45)%5.3,k=Math.max(0,Math.min(1,u*3,(2.5-u)*2))
 if(!k)return
 const weight=k*k*(3-2*k)
 a.turn=(a.turn||0)*(1-weight)+Math.max(-.7,Math.min(.7,angle))*weight
 a.tilt=(a.tilt||0)+Math.sign(angle)*.17*weight
 a.nod=(a.nod||0)-.09*weight
 a.ear=(a.ear||0)+.12*weight
 a.perk=(a.perk||0)+.14*weight
 a.tail=(a.tail||0)+.24*weight
 if(Math.abs(u-1.85)<.15)a.blink=Math.max(a.blink||0,1-Math.abs(u-1.85)/.15)
}
