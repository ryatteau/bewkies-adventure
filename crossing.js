// Optional doghouse quest. Times, hazards and landings all use the same clock.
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
 constructor(){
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
   this.hop=this.buffer=null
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
     const toy=toys[this.count]
     if(toy&&this.row===toy.row&&this.x===toy.x){
       this.count++;this.safe=[this.x,this.row];g.fx('squeak')
     }
     if(this.row===8){
       this.phase='won';g.s.goldenPaw=true;g.save();g.fx('win');g.page('crossing');return
     }
   }
   const lane=lanes.find(l=>l.row===this.row)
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
export function leaveCrossing(g){
 g.crossing=null;g.page('play');g.resetCamera=true;g.save()
}
export function crossingInput(g,a){
 const c=g.crossing
 if(c.phase==='won'){
   if(['ok','back','pause','exit'].includes(a))leaveCrossing(g)
   return
 }
 if(c.phase==='pause'){
   if(Object.hasOwn(steps,a)){g.focus=1-g.focus;g.fx('next');return}
   if(a==='back'||a==='exit'||(a==='ok'&&g.focus===1))leaveCrossing(g)
   else if(a==='ok'||a==='resume'||a==='pause'){c.phase='run';g.page('crossing')}
   return
 }
 if(a==='pause'||a==='back')g.pause()
 else c.step(a)
}
