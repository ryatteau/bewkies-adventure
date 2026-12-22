// Optional doghouse quest. Times, hazards and landings all use the same clock.
import {seedRandom} from './sound.js'
import {pages} from './doghouse.js'
export const doorstep={id:'crossing',x:20.6,z:7.19,text:'Enter doghouse',pet:-1}
const gardenDoor={...doorstep,z:5.36}
export const lanes=[
 {row:1,speed:1.55,offset:1.2},{row:2,speed:-1.92,offset:2.7},
 {row:4,speed:1.01,offset:.6,log:true},{row:5,speed:-1.18,offset:2.95,log:true},
 {row:7,speed:2.24,offset:-.7}
]
export const toys=[{x:-2,row:3,name:'red ball'},{x:2,row:6,name:'bone'}]
export const laneX=(lane,t,i)=>((lane.offset+lane.speed*t+i*5+7.5)%15+15)%15-7.5
const steps={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]}
export function atDoor(p){
 if(p.high!=null||p.flight||Math.abs(p.x-doorstep.x)>=.88)return
 if(p.z>=7.1&&p.z<8.88)return doorstep
 if(p.z<=5.43&&p.z>3.67)return gardenDoor
}
export class Crossing{
 constructor(level=1){
   this.level=level;this.bumps=0
   const tier=Math.min(5,level-1),rng=seedRandom(Math.imul(level,2654435761))
   const side=level%2?1:-1
   this.toys=toys.map(o=>({...o,x:level===1?o.x:Math.sign(o.x)*side*(1+Math.floor(rng()*Math.min(3,tier+1)))}))
   this.lanes=lanes.map(l=>({...l,offset:tier?rng()*5:l.offset,
    speed:l.speed*(1+tier*(l.log?.066:.079))*(l.log?(level%3===0?-1:1):side)}))
   this.t=this.x=this.row=this.count=0;this.yaw=Math.PI
   this.safe=[0,0];this.phase='enter';this.notice='';this.until=0
 }
 get goal(){
   if(this.phase==='won')return 'Golden Paw earned!'
   if(this.phase==='pause')return 'Crossing paused'
   if(this.t<this.until)return this.notice
   if(this.count===0)return 'Dodge the cars and fetch the red ball'
   if(this.count===1)return 'Ride the logs to the bone'
   return 'Bring both toys to the doghouse'
 }
 say(text){this.notice=text;this.until=this.t+1.35}
 step(dir){
   if(this.phase!=='run'||!Object.hasOwn(steps,dir)||this.reset>this.t)return
   if(this.hop){this.buffer=dir;return}
   const [dx,dy]=steps[dir],to=this.row+dy
   const x=Math.round(this.x+dx)
   if(to<0||to>8||Math.abs(x)>3)return
   if(to===8&&(this.count<2||x!==0)){
     this.say(this.count<2?'Find both toys first':'Aim for the door in the middle')
     return
   }
   this.yaw=Math.atan2(dx,-dy)
   this.hop={start:this.t,x:this.x,row:this.row,to,end:x}
 }
 retry(g,why){
   this.bumps++;this.hop=this.buffer=null
   this.x=this.safe[0];this.row=this.safe[1]
   this.reset=this.t+.28;this.say(why);g.fx('tap')
 }
 tick(g,dt){
   if(this.phase==='enter'){
     if(g.age>=.64-1e-8||g.pref.motion)this.phase='run'
     return
   }
   if(this.phase!=='run')return
   this.t+=dt
   const h=this.hop
   if(h){
     const u=Math.min(1,(this.t-h.start+1e-9)/.22)
     this.x=h.x+(h.end-h.x)*u;this.row=h.row+(h.to-h.row)*u
     if(u<1)return
     this.x=h.end;this.row=h.to;this.hop=null
     const toy=this.toys[this.count]
     if(toy&&this.row===toy.row&&this.x===toy.x){
       this.count++;this.safe=[this.x,this.row];g.fx('squeak')
     }
     if(this.row===8){
       this.points=Math.max(10,1000+this.level*50-Math.round(this.t*5)-this.bumps*50)
       g.arcade.record('post',this.level,this.points,true,this.t,this.bumps)
       this.phase='won';g.s.goldenPaw=true;g.save();g.fx('win');g.page('crossing');return
     }
   }
   const lane=this.lanes.find(l=>l.row===this.row)
   if(lane){
     const distance=Math.min(...[0,1,2].map(i=>Math.abs(laneX(lane,this.t,i)-this.x)))
     if(lane.log){
       if(distance>1.18)return this.retry(g,'Jump onto a log')
       if(!h)this.x+=lane.speed*dt
       if(Math.abs(this.x)>3.55)return this.retry(g,'Hop off before the bank')
     }else if(distance<1.09)return this.retry(g,'Wait for a gap')
   }
   if(this.buffer){const dir=this.buffer;this.buffer=null;this.step(dir)}
 }
}
export function postMenu(c,records){
 const scores=['scores','My scores'],exit=['exit','Doghouse games']
 if(c.phase==='records')return [['again','Play this level'],...pages(c.page,records),['return','Back']]
 if(c.phase==='won')return [['advance','Next level · '+(c.level+1)],['again','Try again'],scores,exit]
 return [['resume','Keep playing'],exit,...(records.length?[scores]:[])]
}
export function crossingInput(g,a){
 const c=g.crossing
 if(['won','pause','records'].includes(c.phase)){
   const list=postMenu(c,g.arcade.post)
   if(Object.hasOwn(steps,a)){g.focus=(g.focus+list.length+(['left','up'].includes(a)?-1:1))%list.length;g.fx('next');return}
   if(a==='ok')a=list[g.focus][0]
   if(a==='back'||a==='pause')a=c.phase==='records'?'return':a==='pause'&&c.phase==='pause'?'resume':'exit'
   if(!list.some(([id])=>id===a))return
   if(a==='exit'){g.crossing=null;g.page('doghouse');g.resetCamera=true;return}
   if(a==='resume')c.phase='run'
   if(a==='scores'){c.page=Math.min(c.level,g.arcade.post.length);c.from=c.phase;c.phase='records'}
   if(a==='earlier'||a==='later')c.page+=a==='earlier'?-1:1
   if(a==='return')c.phase=c.from
   if(a==='advance'||a==='again')g.crossing=new Crossing(c.phase==='records'?c.page:c.level+Number(a==='advance'))
   g.page('crossing');return
 }
 if(a==='pause'||a==='back')g.pause()
 else c.step(a)
}
