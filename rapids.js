import {clamp,ease} from './roster.js'

export const finish=420
export const bend=z=>3.7*Math.sin(z*.046)+1.1*Math.sin(z*.091)
export const falls=[96,207,323,385]
export const level=z=>-.043*z-falls.reduce((v,d)=>v+3.1*ease(d-6,d+4,z),0)
export const gates=[0,2.7,-1.7,-3,1,3,-2,1.8,3,-.7,-3,.8,2.9,-2.3,-.4,2].map((x,i)=>({x,z:22+i*25}))
export const rocks=gates.flatMap(({x,z},i)=>{
 const side=x>0?-1:1
 const row=[{x:side*(i%3===0?3.8:1.25),z:z-3,r:1.1}]
 if(i%3===1)row.push({x:side*4.4,z:z+3,r:1.32})
 if(i>4&&Math.abs(x)<1.5)row.push({x:-side*4.25,z:z-1,r:1.2})
 return row
})

export class Rapids{
 constructor(){
   this.id='rapids'
   this.t=this.x=this.z=this.vx=this.speed=this.stroke=this.surge=this.hit=0
   this.passed=this.score=this.hits=this.chain=this.best=0
   this.side=1;this.message=''
 }
 paddle(sound){
   if(this.stroke>.12||this.t<2)return
   this.side=Math.abs(this.vx)>1?Math.sign(this.vx):-this.side
   this.stroke=.51;this.speed=Math.min(16,this.speed+1.65)
   sound('paddle')
 }
 tick(g,dt,side,forward){
   this.t+=dt
   if(this.t<2)return
   const old=this.z
   this.surge=Math.max(0,this.surge-dt)
   this.stroke=Math.max(0,this.stroke-dt)
   this.hit=Math.max(0,this.hit-dt)
   this.notice=Math.max(0,(this.notice||0)-dt)
   const drop=falls.some(d=>Math.abs(d-this.z)<6)
   const current=8.3+this.z*.009+(drop?6:0)+(this.surge?3.2:0)
   this.speed+=(current+clamp(forward,-1,1)*2-this.speed)*dt*1.65
   this.z=Math.min(finish,this.z+this.speed*dt)
   const flow=.72*Math.sin(this.z*.18)+.39*Math.sin(this.z*.37)
   this.vx+=(-clamp(side,-1,1)*7.8+flow-this.vx)*dt*6
   this.x+=this.vx*dt
   const bump=direction=>{
     if(this.hit)return
     this.hit=.92;this.vx=direction*6;this.speed*=.46;this.chain=this.surge=0
     this.hits++;this.message='Rocky water!';this.notice=.78;g.sound('crash')
   }
   if(Math.abs(this.x)>5.52){bump(-Math.sign(this.x));this.x=clamp(this.x,-5.5,5.5)}
   for(const rock of rocks){
     if(Math.abs(rock.z-this.z)>2)continue
     const dx=this.x-rock.x
     if(Math.hypot(dx,(this.z-rock.z)*.74)<rock.r+.37)bump(Math.sign(dx)||1)
   }
   const gate=gates[this.passed]
   if(gate&&this.z>=gate.z){
     this.passed++;this.notice=.95
     if(Math.abs(gate.x-this.x)<1.68){
       this.score++;this.chain++;this.best=Math.max(this.best,this.chain)
       this.surge=1.17;this.message=this.chain>1?this.chain+' in a row!':'Speed boost!'
       g.sound('gate')
     }else{this.chain=0;this.message='Missed the gate'}
   }
   if(falls.some(d=>old<d+4&&this.z>=d+4))g.sound('splash')
   if(this.z>=finish){g.sound('gift');g.menu('riverFinish')}
 }
}
