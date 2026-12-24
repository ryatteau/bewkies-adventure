import {creek,rill,chimes} from './solids.js'
import {gardenBeat} from './moments.js'
import {passingCloud} from './ramble.js'

// Only declare audible beds. The shared mixer owns starts, distance, pans and releases.
// Wildlife rests between calls. No timers can fire after leaving a scene.
const trees=[[-3,14],[10,14],[33,16],[6,29]]
const canopy=[[-5,12],[5,27],[-6,46]]
const hens=[[36.1,9.5],[37.1,11.1],[34,11.6],[35,8.7]]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function places(){
 let wildlife=6,turn=0,detail=3,detailTurn=0,shot,last=0
 return (g,second,dt,mix)=>{
   const replay=g.show?.replay
   const s=replay?.s||g.s,p=second?g.p:replay?.pack?.[s.pet]||g.lead
   const show=second?g.film:g.show,id=show?.id,t=show?.t||0
   const prev=shot===show&&t>=last?last:0
   shot=show;last=t
   if(g.rally||g.crossing||g.rocks||g.river||!p||id==='finish'||id==='juke'||id==='race')return
   const near=(x,z,r)=>(x-p.x)**2+(z-p.z)**2<r*r
   const bed=(name,gain,x,z,rate=1)=>mix.bed('places/'+name,{gain,rate,x,z,bus:'ambience'})
   const sound=(name,x,z,gain=.23,rate=1,story=false)=>mix.play('places/'+name,{
     gain,rate,x,z,bus:story?'effects':'ambience',priority:story?5:1,group:story?'film':'nature'})
   if(g.cabin){
     bed('room',g.cabin.phase==='watch'?.027:.135)
     return
   }
   const garden=second&&g.home
   const dark=second?!garden&&g.stage>=6:s.time===3
   const rain=second?garden?0:g.stage===4||g.stage===5?1:g.stage<4&&!s.less?passingCloud(g.t):0:
     Math.max(replay?.weather??g.weather??0,id||dark||s.settings.motion?0:passingCloud(g.t))
   const hushed=second&&!garden&&p.z>=50
   const level=(show?.72:1)*(hushed?.61:1)
   bed(dark?'night':second&&!garden?'forest':'garden',(.17-rain*.09)*level)
   if(rain>.024)bed('rain',.23*rain*level)
   if(garden)return
   const bank=second?34.5:creek.bank+.83
   const x=second?clamp(p.x,-10,10):clamp(p.x,creek.left,creek.right)
   if(near(x,bank,11))bed('creek',.31*level,x,bank)
   if(!second){
     const f=s.flags
     const at=time=>prev<time&&t>=time
     // Same movement beats as the windmill, cleared trough and pump in district.js.
     const flow=id==='turn'?gardenBeat(t).stream:Number(!!f.turn)
     const trickle=id==='leaves'?clamp((t-.98)/1.19,0,1):Number(!!f.leaves)
     if(near(23,8,9)&&(trickle||flow)){
       bed('creek',trickle*.095+flow*.235,rill.x+(23-rill.x)*flow,rill.z+(8-rill.z)*flow,1.23)
     }
     if(id==='petal'&&at(2.36))sound('mill',27,8.05,.33,.92,true)
     if(id==='leaves'&&at(.47))sound('leaves',24.7,10.92,.35,.91,true)
     if(id==='hens'&&at(.25))sound('hen',36.24,9.04,.34,1,true)
     if(id==='hens'&&at(2.18))sound('peck',37.32,9.04,.3,.92,true)
     if(id==='feedHens'&&at(1.36))sound('peck',36.24,9.78,.34,1,true)
     if(id==='feedHens'&&at(3.29))sound('hen',37.32,9.78,.29,1.11,true)
   }
   if(show||g.act||hushed||rain>.45||g.rest)return
   if((detail-=dt)<=0){
     detailTurn++
     detail=5.4+detailTurn*3.33%5
     const rate=.95+detailTurn*.043% .12
     if(second){
       if(near(0,21,5))sound('canvas',0,21,.25,rate)
     }else{
       const [hx,hz]=s.flags.hens?[36.24,9.778]:hens[s.time]
       const hanging=chimes.find(([x,z])=>near(x,z,4))
       if(s.flags.petal&&near(27,8.05,5))sound('mill',27,8.05,.18,rate)
       else if(!dark&&near(hx,hz,5))sound(detailTurn%2?'hen':'peck',hx,hz,.2,rate)
       else if(hanging)sound('chimes',hanging[0],hanging[1],.13,rate)
     }
   }
   if((wildlife-=dt)<=0){
     turn++
     wildlife=9+turn*5.37%8
     const tree=(second?canopy:trees).find(([x,z])=>near(x,z,11))
     if(tree)sound(dark||turn%3===0?'leaves':turn%3===1?'sparrow':'robin',tree[0],tree[1],.18,.93+turn*.051% .13)
   }
 }
}
