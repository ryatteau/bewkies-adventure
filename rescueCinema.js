import {clamp,ease,jumpHeight,airborne,mix} from './roster.js'
import {loadDur} from './rescueTrail.js'

export const dialogue=[
 ['Jingle, jingle! What’s the squirrel carrying?',2.33,'A tiny collar! Who lost it?'],
 ['Sniff, sniff… a puppy!',2.3,'Her tracks lead up the hill.'],
 ['From up here I can see…',2.43,'Tents! Let’s check the camp.'],
 ['Is that a puppy in my sock?',2.22,'Oh, squirrel! That’s a silly sleeping bag.'],
 ['Made it! Everyone dry?',2.56,'Well… almost everyone.'],
 ['Tip-tap. Tip-tap. Just raindrops?',2.8,'Shhh! I hear a little whimper.'],
 ['Whew! I just fit.',2.56,'Follow those little lights!'],
 ['It’s okay, little one. Here’s your bunny.',3.45,'A kiss! Let’s go find your family.'],
 ['A voice she knows!',2.15,'Mama!',4.65,'Home is a warm, furry hug.']
]
export function caption({id,t}){
 const [first,a,second,b,third]=dialogue[id]
 return t>=b?third:t>=a?second:first
}
export const still=(x,z,yaw=0,action='idle',u=1,y=0)=>({x,z,yaw,action,u,y,distance:0,gait:0})
export const noseDistance=[.96,.84,.87,1.12]
const pi=Math.PI
// The lead takes the choreographed starring role. In ensemble shots the
// displaced friend takes the lead’s old place, so nobody appears twice.
const starringRole=[0,0,1,2,3,0,2,0,0]
export function sequence({id,t,pet=0}){
 const lead=starringRole[id]
 const cast=i=>i===lead?pet:i===pet?lead:i
 const actors=[],u=t/loadDur[id],beat=(a,b)=>ease(a,b,t),time=(a,b)=>clamp((t-a)/(b-a))
 const put=(i,...args)=>actors[cast(i)]=still(...args)
 function run(i,x,z,X,Z,a,b,after='wag'){
   const q=beat(a,b),d=Math.hypot(X-x,Z-z)
   const p=put(i,mix(x,X,q),mix(z,Z,q),Math.atan2(X-x,Z-z),t<a?'idle':t<b?'run':after,time(b,b+1))
   p.gait=Math.min(1,Math.sin(q*pi)*2.4);p.distance=d*q
   return p
 }
 let eye,aim
 switch(id){
  case 0:{
   eye=[3.45-u*.74,1.08,3.18+u*.35];aim=[.02,.46,4.6]
   put(0,0,3.84,0,t>2.25?'sniff':'idle',time(2.25,4.24)).tilt=.18*beat(4,4.4)
   const q=time(.21,1.83),s=airborne(q)
   put(5,-1.48+1.38*s,5.76-.39*s,2.03+beat(1.72,2.15),t>1.91?'paw':'jump',t>1.91?time(1.91,2.66):q,.62*jumpHeight(q)).collar=t<2.22
   break
  }
  case 1:{
   eye=[-1+u*.27,1.35-u*.34,8.1];aim=[-4,.49,9.08]
   const p=run(0,-4,7.86,-4,8.73,.1,1.24,'sniff')
   p.u=time(1.24,3.14);if(t>3.12){p.action='wag';p.tilt=.19*beat(3.1,3.5)}
   put(1,-4.48,9.79,.67*pi,'sit').turn=.44*beat(3.2,4)
   break
  }
  case 2:{
   eye=[-3.16,2.24+u*.37,14.08+u*.84];aim=[-6,1.44+beat(.84,1.8)*.28,15.6]
   const q=time(.18,1.81),s=airborne(q)
   put(1,-6,15+s,1.32*beat(2.1,3.6),q<1?'jump':'sit',q<1?q:time(2,3.2),.63+.63*s+.52*jumpHeight(q)).turn=-.52*beat(3.12,4)
   break
  }
  case 3:{
   eye=[4.69-u*.53,1.02,21.53+u*.22];aim=[2,.43,22.77+.53*beat(0,1.8)]
   const scout=run(2,1.53,21.92,1.55,pet===3?22.89:23.11,0,1.42,'sit')
   scout.turn=.78*beat(1.31,2.2)
   scout.tilt=.24*beat(2.46,3)
   const q=time(2,3.21)
   const s=put(5,2.44,23.71-.37*airborne(q),pi+.5,t<2?'sleep':q<1?'jump':'wag',t<2?1:q,.35*jumpHeight(q))
   s.tilt=.24*beat(3.2,3.67)-.41*beat(4,4.43)
   s.turn=.79*beat(3.4,4.22)
   break
  }
  case 4:{
   eye=[3.34,4.16-u*.5,39.29-u*.7];aim=[0,.5,34.12+beat(.35,4.25)*3.49]
   for(let i=0;i<4;i++){
     const q=run(i,i%2?.61:-.61,32.65+i*.74,i%2?.61:-.61,36.43+i*.74,.13+(3-i)*.21,3.44+(3-i)*.33)
     if(i===3){
       q.shake=Math.sin((t-2.56)*23)*beat(2.56,2.73)*(1-beat(3.14,3.58))
       q.tilt=.23*beat(3.58,4.16)
       q.turn=.49*beat(3.46,4.03)
     }else q.turn=(i%2?-.33:.55)*beat(2.62+i*.14,3.32+i*.14)
   }
   break
  }
  case 5:{
   eye=[2.06+u*.23,1.24,41.49-u*.41];aim=[4.45,.51,39.3]
   const p=put(0,4.54,39.52,pi+beat(2.72,3.8)*1.65,t<2.58?'sniff':'idle',time(.34,2.54))
   p.tilt=.24*beat(3,3.53)
   break
  }
  case 6:{
   eye=[-3.89-u*.38,1.11,51.55-u*.52];aim=[-5.51,.57,48.67]
   const p=run(2,-6,46.98,-6,48.9,0,2.6,'sit')
   if(t<1.61){p.action='crawl';p.u=1}
   put(1,-4.85,48.62,-.45,'wag').turn=.41*beat(2.62,3.69)
   break
  }
  case 7:{
   eye=[7.06-u*.6,1.04-u*.21,54.62];aim=[4.5,.43,55.13]
   const p=put(0,4.5,54.61,0,t<2.8?'sit':'nuzzle',t<2.8?1:time(2.8,4.06))
   const pup=run(4,4.5,56.19,4.5,54.61+noseDistance[pet],1,3.89,'nuzzle')
   pup.tilt=.18*(1-beat(.6,1.5));p.nod=.09*beat(3.64,4)
   break
  }
  case 8:{
   eye=[4.45-beat(.65,6.93)*1.8,1.44-beat(.65,6.93)*.66,63.74];aim=[0,.47,63.6+beat(0,3.5)*.43]
   const puppy=run(4,0,61.87,0,63.45,.85,3.68,'nuzzle')
   puppy.collar=true
   run(6,0,65.31,0,64.55,1.08,3.47,'nuzzle').tilt=.1*beat(4.2,4.64)
   for(let i=0;i<4;i++){
     const friend=put(i,-1.69-Math.sin(i*pi/3)*.64,62.44+i*1.06,1.04+i*.37,i%2?'sit':'wag')
     friend.turn=-.4+.48*beat(1.08+i*.17,3.98+i*.17)
     friend.tilt=(i%2?1:-1)*.14*beat(3.26+i*.21,4.18+i*.21)
   }
   break
  }
 }
 if(pet===3&&[0,1,2,3,5,6,7].includes(id)){
  aim[1]+=.1
  eye=eye.map((v,i)=>aim[i]+(v-aim[i])*1.13)
 }
 return {actors,eye,aim}
}
