import {clamp,ease,jumpHeight,airborne,mix} from './roster.js'
import {loadDur} from './rescueTrail.js'

export const dialogue=[
 ['Jingle, jingle! What’s the squirrel carrying?',2.33,'A tiny collar! Who lost it?'],
 ['Sniff, sniff… a puppy!',2.3,'Her tracks lead up the hill.'],
 ['From up here I can see…',2.43,'Tents! Let’s check the camp.'],
 ['Is that a puppy in my sock?',2.22,'Oh, squirrel! That’s a silly sleeping bag.'],
 ['Come on, friends!',2.5,'Across we go!',6.8,'See you on the trail!'],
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
   eye=[-1.04-.48*beat(.65,1.95),1.24-u*.32,8.19];aim=[-4,.49,8.99]
   const p=run(0,-4,7.86,-4,8.62,.1,1.24,'sniff')
   p.u=time(1.24,3.14);if(t>3.12){p.action='wag';p.tilt=.19*beat(3.1,3.5)}
   put(1,-4.48,pet===3?10.16:9.94,.67*pi,'sit').turn=.44*beat(3.2,4)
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
   // Track the whole party from the bank. Two staggered files leave
   // enough room for the largest dog in either lane.
   const travel=beat(2.1,7.1),focus=beat(7,9.5)
   const center=30.55+7.95*travel+.4*focus
   eye=[1.3*travel+2.7*Math.sin(travel*pi),3.32+.86*Math.sin(travel*pi)-1.45*focus,center+4.94-1.54*focus]
   aim=[0,.45,center]
   for(let i=0;i<4;i++){
     const lead=i===3,side=i%2?1:-1,lane=.61*side
     const start=31.35-(3-i)*.72,end=[37.72,38.16,38.64,38.9][i]
     const a=2.08+(3-i)*.16,b=6.26+(3-i)*.24
     const enter=beat(.03+i*.18,2.02+(2-i)*.2),cross=beat(a,b)
     const away=lead?0:beat(b+.13,9.42-i*.12)
     const dx=lead?0:side*6.34,dz=lead?0:i===2?.22:-.14
     const dest=i===0?-5.8:side*7.2,forward=i===0?6:i===1?2.53:3.65
     const gather=lead?beat(1.57,a+.42):enter
     const spread=lead?-lane:i===0?.18:side*.47
     const x=dx*(1-enter)+lane*gather+spread*beat(b-.95,b)+(dest-lane-spread)*away
     const z=start+dz*(1-enter)+(end-start)*cross+forward*away
     const yaw=lead?-.99*beat(.1,.85)*(1-beat(1.34,2)):
       Math.atan2(lane-dx,-dz)*(1-beat(a-.6,a))+Math.atan2(dest-lane,forward)*beat(b-.25,b+.35)
     const gait=Math.min(1,Math.sin(pi*cross)*3+Math.sin(pi*away)*4+(lead?0:Math.sin(pi*enter)*3))
     const q=put(i,x,z,yaw,gait>.02?'run':'wag',1)
     q.distance=(lead?0:Math.hypot(lane-dx,dz)*enter)+(end-start)*cross+Math.hypot(dest-lane,forward)*away
     q.gait=gait
     if(lead){
       q.shake=Math.sin((t-6.42)*23)*beat(6.42,6.63)*(1-beat(7,7.34))
       q.turn=-.6*beat(7.12,7.63)+1.2*beat(7.75,8.58)-.6*beat(8.7,9.4)
       q.tilt=.2*beat(7.27,7.61)*(1-beat(8.6,9.2))
     }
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
