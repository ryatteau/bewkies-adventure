import {clamp,ease} from './roster.js'
import {seedRandom} from './sound.js'

const finish=420
const bend=z=>3.7*Math.sin(z*.046)+1.1*Math.sin(z*.091)
const falls=[96,207,323,385]
const level=z=>-.043*z-falls.reduce((v,d)=>v+3.1*ease(d-6,d+4,z),0)
const gates=[0,2.7,-1.7,-3,1,3,-2,1.8,3,-.7,-3,.8,2.9,-2.3,-.4,2].map((x,i)=>({x,z:22+i*25}))
const rocks=gates.flatMap(({x,z},i)=>{
 const side=x>0?-1:1
 const row=[{x:side*(i%3===0?3.8:1.25),z:z-3,r:1.1}]
 if(i%3===1)row.push({x:side*4.4,z:z+3,r:1.32})
 if(i>4&&Math.abs(x)<1.5)row.push({x:-side*4.25,z:z-1,r:1.2})
 return row
})

// Each number is a repeatable course. Keep the original route for beginners.
const rivers=[
 ['Pine Creek',0xb8e6ed,[0x184b42,0x206451,0x388157]],
 ['Maple Bend',0xffdfab,[0xa54529,0xd4752c,0xe7a139]],
 ['Blue Canyon',0xb6d2fa,[0x193d50,0x25636c,0x449792]],
 ['Sunset Gorge',0xffbe99,[0x67374a,0xa74636,0xe77431]],
 ['Misty Falls',0xc6d8f7,[0x304763,0x426987,0x8bb2b8]],
 ['Thunder Run',0xd2c3f4,[0x353452,0x484877,0x8060a1]]
]
export function course(number){
 const difficulty=Math.min(5,number-1)
 const [name,sky,trees]=rivers[(number-1)%rivers.length]
 const seed=892+Math.imul(number-1,2654435761)
 const info={number,difficulty,name,sky,trees,seed,width:1.68-.065*difficulty}
 if(number===1)return {...info,bend,level,finish,gates,rocks,falls}
 const rand=seedRandom(seed),phase=rand()*Math.PI*2
 const curve=z=>(3.6+.24*difficulty)*Math.sin(z*(.044+.002*difficulty)+phase)
    +1.16*Math.sin(z*.098-phase)
 const end=420+15*difficulty,count=16+2*difficulty,spacing=(end-45)/(count-1)
 const flags=[],stones=[],drops=[]
 let x=0,dir=rand()<.5?-1:1
 for(let i=0;i<count;i++){
   const z=22+i*spacing
   // Limit lateral travel, including on the fastest boosted descents.
   if(i){
     if((Math.abs(x)>1.65&&Math.sign(x)===dir)||rand()<.35)dir=-dir
     if(Math.abs(x+dir*1.65)>3.25)dir=-Math.sign(x)
     x=clamp(x+dir*(1.65+rand()*(1.25+.32*difficulty)),-3.25,3.25)
   }
   flags.push({x,z})
   const side=x>0?-1:1
   // Keep a clear lane through each gate, with rocks guarding its flanks.
   stones.push({x:side*(Math.max(1.15,2.65-Math.abs(x))+rand()*1.3),z:z-2,r:.86+rand()*.33})
   if(Math.abs(x)<1.75&&rand()<.42+.1*difficulty)
     stones.push({x:-side*4.58,z:z+.5,r:1.04})
 }
 const n=4+Math.floor(difficulty/2)
 for(let i=0;i<n;i++){
   const index=Math.floor((i+.6+rand()*.24)*(count-1)/n)
   drops.push(flags[index].z+spacing*.5)
 }
 const height=z=>-.043*z-drops.reduce((v,d)=>v+(3.1+.18*difficulty)*ease(d-6,d+4,z),0)
 return {...info,bend:curve,level:height,finish:end,gates:flags,rocks:stones,falls:drops}
}

export class Rapids{
 constructor(route=course(1)){
   this.route=route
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
   const {gates,rocks,falls,finish,width,difficulty}=this.route
   this.t+=dt
   if(this.t<2)return
   const old=this.z
   this.surge=Math.max(0,this.surge-dt)
   this.stroke=Math.max(0,this.stroke-dt)
   this.hit=Math.max(0,this.hit-dt)
   this.notice=Math.max(0,(this.notice||0)-dt)
   const drop=falls.some(d=>Math.abs(d-this.z)<6)
   const current=8.3+.43*difficulty+this.z*.009+(drop?6:0)+(this.surge?3.2:0)
   this.speed+=(current+clamp(forward,-1,1)*2-this.speed)*dt*1.65
   this.z=Math.min(finish,this.z+this.speed*dt)
   const flow=(1+.11*difficulty)*(.72*Math.sin(this.z*.18)+.39*Math.sin(this.z*.37))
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
     if(Math.abs(gate.x-this.x)<width){
       this.score++;this.chain++;this.best=Math.max(this.best,this.chain)
       this.surge=1.17;this.message=this.chain>1?this.chain+' in a row!':'Speed boost!'
       g.sound('gate')
     }else{this.chain=0;this.message='Missed the gate'}
   }
   if(falls.some(d=>old<d+4&&this.z>=d+4))g.sound('splash')
   if(this.z>=finish){g.finishCanoe()}
 }
}
