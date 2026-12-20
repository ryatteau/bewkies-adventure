import {range,bearing,wrap,raining,by} from './trail.js'
import {stable,route,walkRamp,advance,ground,point,fly,hop,high,clear,nearest,bodyHit} from './routes.js'
import {clamp,mix} from './roster.js'
export function group(s){
 let start=stable(s,s,s.pet),j=0
 return Array.from({length:4},(_,i)=>{
  let offset=i===s.pet?[0,0]:[[-1.55,.8],[1.5,1],[-2.8,-.8]][j++]
  let p=stable(point(start.x+offset[0],start.z+offset[1]),s,i)
  return {...p,i,y:ground(p.x,p.z),yaw:0,walk:0,idle:0,gait:0,speed:0,wait:0,act:'',age:9,land:0}
 })
}
export function act(p,id,age=0){p.act=id;p.age=age}
export function follow(g,p,target,dt,stop=.5){
 let d=range(p,target)
 if(p.flight){fly(p,dt,g.s);return}
 if(p.onRamp){walkRamp(p,Math.PI,1,dt);return}
 if(p.high!=null){
  if(d>4)hop(p,stable(point(p.x+1.1,p.z+.5),g.s,p.i))
  return
 }
 if(d<stop){p.speed=0;advance(p,p.yaw,0,dt,g.s);return}
 if((p.wait-=dt)<=0||!p.path?.length){
  p.path=route(p,target,g.s,p.i);p.wait=.5+p.i*.055
 }
 while(p.path.length>1&&range(p.path[0],p)<.114)p.path.shift()
 let a=p.path[0]||p,blocked=range(a,p)<.067
 let speed=blocked?0:Math.min(5.6,1.25+d*.62,range(a,p)*5.86)
 let moved=advance(p,bearing(p,a),speed,dt,g.s)
 p.stuck=moved<.004?(p.stuck||0)+dt:0
 if(p.stuck>1){p.wait=0;p.path=[];p.stuck=0}
}
export function friends(g,dt){
 let {s,pack,lead:p}=g,l=0,reserved=[p]
 for(let f of pack){
  f.age+=dt;f.land=Math.max(0,f.land-dt)
  if(f===p)continue
  const a=p.yaw+[-1.88,1.88,Math.PI][l++],d=(s.flags.carry&&!s.flags.basket&&f.i===0)?1.2:2.08
  let b=point(p.x+Math.sin(a)*d,p.z+Math.cos(a)*d)
  let wait=(g.collect>0||g.rest)?1.6:3.9
  if(raining(s)&&!s.flags[['bell','canopy','peg','dry'][f.i]]&&g.collect<=0){b=[point(36,11),point(30,18),point(32.6,16),point(34,13.8)][f.i];wait=.35}
  else if(f.job&&f.age<2.3){b=f.job;wait=.6}
  else if(range(f,p)<wait&&reserved.every(a=>range(f,a)>1.25)&&!f.flight)b=f
  else if(reserved.some(a=>range(a,b)<1))b=point(b.x+.9,b.z-.85)
  if(g.rest&&range(p,f)<2.6)b=f
  if(b!==f){
    for(let a of reserved){
      let gap=range(b,a)
      if(gap<1.21){let angle=bearing(a,b)+.21;b=point(a.x+1.36*Math.sin(angle),a.z+1.36*Math.cos(angle))}
    }
  }
  follow(g,f,b,dt,b===f?1:.44)
  if(f.idle>.48&&range(f,p)>1.2){
    let yaw=f.yaw+wrap(bearing(f,p)-f.yaw)*dt*1.38
    if(!bodyHit(f,s,yaw))f.yaw=yaw
  }
  reserved.push(f)
 }
 g.collect-=dt
}
export function skill(g){
 let p=g.lead,s=g.s
 if(p.flight||p.onRamp)return
 let up=nearest(high,p)
 if(p.high!=null){
  let dest=high[p.high+1]
  if(dest)hop(p,dest);else hop(p,stable(point(p.x,p.z-1.4),s,p.i))
  return
 }
 if(p.i===1&&range(p,up)<3){hop(p,up);g.fx('climb');return}
 let a=['zoom','look','bat','sniff'][p.i];act(p,a);g.fx(['pant','climb','tap','snort'][p.i])
 if(p.i===0){
  const cat=g.pack[1]
  if(range(cat,up)<3&&!cat.flight&&cat.high==null&&!cat.onRamp)hop(cat,up)
  if(range(g.pack[2],p)<2.6){act(g.pack[2],'bat');act(p,'feint')}
  g.zoom=2.5
 }else{g.trail=12;g.face()}
}
