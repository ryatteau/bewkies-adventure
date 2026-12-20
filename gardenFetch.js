import {clamp,mix,ease} from './roster.js'

const {sin,cos,atan2,hypot,PI}=Math
const angle=a=>atan2(sin(a),cos(a))
const hand={x:-.56,y:1.03,z:-27.65}
const wait={x:.8,z:-25.27}

// All positions are in garden metres. Facing the cottage, screen right is -X.
export class GardenFetch{
 constructor(g){
   this.id='fetch'
   this.previous={...g.p}
   this.phase='ready'
   this.t=this.age=this.rounds=this.speed=0
   this.holder=null
   this.target={x:0,z:-21.9}
   this.toy={...hand}
   this.cat=g.pet===1||g.pet===2
   this.reach=[.72,.68,.7,1][g.pet]
   this.feint=.83
   this.call=0
   this.nextCall=.64
   this.nextLap=1.6
   Object.assign(g.p,wait,{yaw:PI+.31,gait:0,y:0})
 }
 hold(source){
   if(this.phase==='ready'&&!this.holder)this.holder=source
 }
 aim(dx,dz){
   if(!this.holder)return
   this.target.x=clamp(this.target.x-dx,-3.8,3.8)
   this.target.z=clamp(this.target.z+dz,-23.95,-21.55)
 }
 tease(){
   if(this.phase!=='ready')return
   this.feint=.83
   this.nextCall=this.age+.22
   this.nextLap=this.age+.84
 }
 // The guide and the airborne toy sample the same ballistic trajectory.
 point(u){
   const a=this.launch||this.toy,b=this.target
   const seconds=this.flight||this.durationFrom(a)
   return {x:mix(a.x,b.x,u),y:a.y*(1-u)+4.905*seconds*seconds*u*(1-u),z:mix(a.z,b.z,u)}
 }
 durationFrom(a){return .74+.046*hypot(this.target.x-a.x,this.target.z-a.z)}
 release(source,g){
   if(!this.holder||source!==this.holder||g.panel)return
   this.holder=null
   this.launch={...this.toy}
   this.flight=this.durationFrom(this.launch)
   this.phase='chase';this.t=0;this.lap=0;this.feint=0
   this.speed=0;this.rejoin=false
   g.sound('toss')
 }
 run(p,to,stop,dt){
   const dx=to.x-p.x,dz=to.z-p.z,d=hypot(dx,dz),left=Math.max(0,d-stop)
   const turn=angle(atan2(dx,dz)-p.yaw)
   p.yaw+=clamp(turn,-9*dt,9*dt)
   const want=Math.min(4.5,Math.sqrt(19*left))*Math.max(0,cos(turn))
   this.speed+=clamp(want-this.speed,-18*dt,13*dt)
   const step=Math.min(left,this.speed*dt)
   p.x+=sin(p.yaw)*step;p.z+=cos(p.yaw)*step
   return left<.018&&Math.abs(turn)<.1
 }
 tick(g,dt,side,forward){
   const p=g.p,x=p.x,z=p.z,less=g.s.less
   this.t+=dt;this.age+=dt
   const t=this.t
   this.call=Math.max(0,this.call-dt)
   this.action='wag';this.u=.5;this.nod=this.tilt=this.grip=0
   if(this.phase==='ready'){
     this.bow=0
     this.aim(side*4.3*dt,forward*2.7*dt)
     this.feint=Math.max(0,this.feint-dt)
     const fake=sin(PI*this.feint/.83)**2
     const wind=this.holder?1:0
     const s=1-Math.exp(-dt*13)
     const sway=less?0:.13*sin(3*t)
     this.toy.x=mix(this.toy.x,wind?-.86+.39*this.target.x:hand.x+sway+.42*fake,s)
     this.toy.y=mix(this.toy.y,hand.y+.06*sin(5*t)+.63*fake+.16*wind,s)
     this.toy.z=mix(this.toy.z,hand.z+.59*fake+.16*wind,s)
     if(this.age>=this.nextCall){
       this.call=.32;this.nextCall=this.age+4.8+sin(this.age)
       g.sound(this.cat?'mew':'woof')
     }
     if(!less&&!this.lap&&!this.rejoin&&this.age>=this.nextLap){
       this.lap=t;this.nextLap=this.age+5.5
     }
     if(this.rejoin){
       this.action='run'
       if(this.run(p,wait,.045,dt))this.rejoin=false
     }else if(this.lap){
       p.y=0
       const u=clamp((t-this.lap)/1.93),a=2*PI*ease(0,1,u)
       p.x=wait.x-.7*sin(a);p.z=wait.z+.7*(1-cos(a))
       p.yaw+=clamp(angle(a-PI/2-p.yaw),-dt*9,dt*9)
       if(u===1)this.lap=0
     }else{
       const eager=less?0:sin(this.call/.32*PI)
       p.x=wait.x+sway;p.z=wait.z+.27*fake
       p.y=.083*eager
       p.yaw+=clamp(angle(atan2(this.toy.x-p.x,this.toy.z-p.z)-p.yaw),-dt*9,dt*9)
       this.nod=-.16-.18*eager-.15*fake
       this.tilt=.16*sin(t*3.5)
       this.bow=less?0:.5+.5*sin(5.2*t)
     }
   }else if(this.phase==='chase'){
     p.y=Math.max(0,p.y-dt)
     this.bow=0
     this.toy=this.point(clamp(t/this.flight))
     const after=t-this.flight
     if(after>=0){
       if(after<dt)g.sound('land')
       this.toy.y=(g.base.toy==='ball'?.21:.055)*Math.abs(sin(12*after))*Math.exp(-5*after)
     }
     this.action='run'
     if(t>.14&&this.run(p,this.target,this.reach,dt)&&after>.12){
       this.phase='pickup';this.t=0
     }
   }else if(this.phase==='pickup'){
     this.action='sniff';this.u=clamp(t/.68)
     this.grip=ease(.22,.39,t)
     if(t>=.68){this.phase='return';this.t=0;this.speed=0}
   }else if(this.phase==='return'){
     this.action='run';this.grip=1
     if(this.run(p,hand,1.46,dt)){
       this.phase='give';this.t=0
     }
   }else{
     this.toy={...hand};this.grip=1-ease(.22,.61,t)
     if(t>.62){
       this.rounds++;g.sound('happy')
       this.phase='ready';this.t=0;this.launch=null;this.flight=0
       this.nextLap=this.age+2;this.nextCall=this.age+1.4
       this.rejoin=true;this.speed=0
     }
   }
   const ds=hypot(p.x-x,p.z-z)
   p.distance+=ds;p.gait=clamp(ds/(dt*3))
 }
}
