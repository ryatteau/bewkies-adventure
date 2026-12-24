// Presentation-only contacts. No changes to gait, collision, saves or the game RNG.
import {paths} from './routes.js'
import {ease} from './roster.js'
import {swing,creek} from './solids.js'

const pets=['bewkie','kiki','chester','draco']
const weight=[1,.59,.72,1.27],stride=[.55,.47,.51,.64],pitch=[1.08,1.19,1.11,.86]
export function react(pet,mix){
 if(!pets[pet])return
 mix.stop('lead')
 mix.play('paws/'+pets[pet],{gain:[.28,.24,.26,.28][pet],priority:6,group:'lead'})
}

// Centreline from forest.js. Sample only on a footprint, not on animation frames.
const fern=[[0,-5],[0,2],[0,5],[-4,9],[-6,14],[-4,18],[2,22],[5,26],[3,29],[0,32],[0,38],[-4,42],[-6,46],[-3,50],[4,54],[6,57],[3,60],[0,64]]
function near(line,x,z,r){
 for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
   const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
   if((x-a-f*dx)**2+(z-b-f*dz)**2<r*r)return true
 }
 return false
}
export function surface(g,second,p){
 const {x,z}=p
 if(second){
   if(g.cabin)return 'floor'
   if(g.home)return 'grass'
   if(z>31.67&&z<37.37||g.floor(x,z)>.16)return 'board'
   if(g.stage===4&&Math.hypot(x-1.4,z-40.58)<.94)return 'water'
   return near(fern,x,z,1.35)||Math.hypot(x+4,z-24)<3.45?'gravel':'grass'
 }
 if(p.high!=null||p.flight?.board||p.y>.085||x>7.13&&x<13.87&&z>33.21&&z<creek.bank)return 'board'
 if((x>creek.left&&x<creek.right&&z>=creek.bank)||Math.hypot(x-19.6,z-30.6)<.74)return 'water'
 if(x>14.87&&x<21.62&&z>29.05&&z<32.95)return 'floor'
 return paths.some(line=>near(line,x,z,.93))?'gravel':'grass'
}

export function paws(){
 let player,pet,rest,film,filmTime=0,action,contact,phase,pump,angle,clock=0
 let x=0,z=0,remaining=0,hit=0,quietUntil=0,lastRope=-1,rope=0,side=0
 const count={}
 return (g,second,dt,mix)=>{
   const p=second?g.p:g.lead,i=second?g.pet:p?.i,shot=second?g.film:g.show
   if(!p||!pets[i]||dt<=0)return
   clock+=dt
   const changed=p!==player||i!==pet
   if(changed){
     mix.stop('lead');mix.stop('feet')
     if(pet!=null&&pet!==i&&!shot&&clock>quietUntil){react(i,mix);quietUntil=clock+1.4}
     player=p;pet=i;remaining=stride[i]*.53;phase=pump=angle=contact=action=null
   }
   const dist=changed?0:Math.hypot(x-p.x,z-p.z)
   x=p.x;z=p.z
   if(film!==shot||shot?.t<filmTime){
     if(film){mix.stop('scurry');mix.stop('deck')}
     film=shot;filmTime=0
   }
   if(shot){
     if(!second&&shot.id==='squeak'){
       for(const at of [1.41,2.34]){
         if(filmTime>=at||shot.t<at||shot.t-at>.21)continue
         const run=ease(1.39,3.48,at+.34)
         mix.play('paws/scurry',{x:-.38*run,z:7.16+8.67*run,gain:.41-.12*run,rate:1.15-.23*run,priority:5,group:'scurry'})
       }
     }
     if(second&&shot.id===4){
       // RescueCinema's lead travels from 31.35 to 38.90 in this beat.
       const before=Math.floor(7.55*ease(2.08,6.26,filmTime)/stride[i])
       const travelled=7.55*ease(2.08,6.26,shot.t),step=Math.floor(travelled/stride[i])
       if(step>before&&travelled>.32&&travelled<6&&shot.t-filmTime<.22){
         mix.play('paws/board'+(step%3+1),{gain:.14*weight[i],rate:pitch[i],priority:3,group:'deck'})
       }
     }
     filmTime=shot.t;contact=action=null;return
   }
   if(g.rally||g.crossing||g.river||g.rocks||g.cabin&&!['walk','approach'].includes(g.cabin.phase))return
   const r=g.ride,a=g.act
   if(r?.phase==='sway'){
     const push=r.nextPump!==pump&&r.power>0
     const bottom=angle*r.angle<=0&&r.angle!==0
     if(phase!=='sway'||push||bottom&&clock-lastRope>1.18){
       mix.stop('rope')
       mix.play('paws/rope'+(1+rope++%2),{x:swing.x,z:swing.z,gain:.32+r.power*.13,rate:1.1-r.power*.22,priority:5,group:'rope'})
       lastRope=clock
     }
     angle=r.angle;pump=r.nextPump
   }
   if(phase==='sway'&&r?.phase!=='sway')mix.stop('rope')
   phase=r?.phase
   if((second&&a?.id==='cuddle'&&a!==action)||(!second&&i===2&&g.rest&&!rest)){
     if(i===2)mix.play('paws/purr',{gain:.33,priority:5,group:'lead'})
     else react(i,mix)
   }
   action=a;rest=g.rest
   // Animation reaches the contact plane at 76% and then absorbs the impact.
   const jump=second?(a?.action==='jump'||a?.id==='camp'?a:null):
     r?.phase==='leave'||r?.phase==='jump'?r:p.flight&&!p.flight.board?p.flight:null
   if(jump){
     const u=second?a.t/a.duration:r?r.u:jump.phase
     if(contact!==jump&&u>=.76){
       contact=jump;remaining=stride[i]
       const board=surface(g,second,p)==='board'||a?.id==='stump'||a?.id==='perch'
       mix.play(board?'paws/board3':'paws/landing',{x,z,gain:.4*weight[i],rate:pitch[i]*(board?.78:1),priority:6,group:'feet'})
     }
     return
   }
   contact=null
   if((r&&phase!=='lineup')||dist<.0001||dist>Math.min(.85,dt*7+.04)||p.gait<.035)return
   remaining-=dist
   if(remaining>0||clock<hit)return
   remaining=Math.max(.18,remaining+stride[i]);hit=clock+.11
   const mat=surface(g,second,p),n=mat==='floor'?2:3
   count[mat]=(count[mat]||0)%n+1
   const speed=Math.min(1,dist/(3.5*dt)),rate=pitch[i]*[.98,1.04,.95,1.02][side++%4]
   mix.play('paws/'+mat+count[mat],{x,z,rate,gain:(.105+.094*speed)*weight[i]*(side%2?.84:1),priority:2,group:'feet'})
 }
}
