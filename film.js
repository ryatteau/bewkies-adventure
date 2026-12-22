import {squirrelCatch,regatta,sailboatX,gardenBeat,windowHop} from './moments.js'
import {jumpPose} from './motion.js'
import {mix,ease,bump,pulse,clamp,airborne,jumpHeight} from './roster.js'
import {by} from './trail.js'
import {littleDoor,wagon,vacuum} from './solids.js'
import {revealTime} from './picnic.js'
export function cinema({g,actor,b,t,ft:q,id,nut,red,hand,otis,anim}){
 if(!id)return
 let k=actor[1],c=actor[2],d=actor[3],o=by[id],who=actor[o.pet>=0?o.pet:g.s.pet]
 const portrait=g.W/g.H<1,steady=g.pref.motion
 // Stage the animals for each camera angle so a companion approaching
 // in live play cannot obscure the action during a replay.
 for(const a of actor)a.hide=true
 let put=(a,x,z,yaw=0,y=.032)=>Object.assign(a,{hide:false,x,y,z,yaw,gait:0,distance:0,turn:0,nod:0,tilt:0,sploot:0,sit:0,roll:0,bow:0,stamp:0,frontL:0,frontR:0,jump:null,clearance:0})
 function run(a,x,z,u,v,start,end){
   let f=clamp((q-start)/(end-start))
   put(a,mix(x,u,f),mix(z,v,f),Math.atan2(u-x,v-z))
   a.distance=Math.hypot(u-x,v-z)*f;a.gait=f>0&&f<1?1:0
 }
 function spring(a,start,seconds,height){
   const u=clamp((q-start)/seconds)
   const back=.206*(1-airborne(u))
   a.x-=Math.sin(a.yaw)*back;a.z-=Math.cos(a.yaw)*back
   a.jump=jumpPose(u,true)
   a.clearance=height*jumpHeight(u)
   a.y+=a.clearance
 }
 function rub(x,z,start){
   const n=q-start,lean=bump(n,-.04,.49,1.78,2.38),stroke=Math.sin(n*6.5)
   // Head follows the hand. The four feet stay planted and the leg rig stays full-size.
   b.sploot=0;b.sit=0;b.blink=bump(n,.22,.4,1.34,1.86)
   b.tilt=-.101*lean;b.nod=.104*lean+.035*lean*stroke;b.turn=.056*lean
   b.bow=.154*lean;b.ear=-.09*lean
   hand.visible=n>-.48&&n<2.65
   hand.position.set(x+.102+.058*stroke,.918-.049*lean+.012*stroke+1.97*(1-bump(n,-.46,.16,1.98,2.63)),z+.478+.068*Math.cos(n*6.5))
 }
 if(id==='finish'){
   run(k,-2.78,4.62,-1.10,1.45,0,1.65);run(c,1.36,5.7,1.04,1.58,.06,1.68)
   run(d,-1.95,7.5,-2.22,3.31,.27,2.48);run(b,0,8.21,-.09,3.24,.56,2.24)
   for(const cat of [k,c])cat.y+=.09*(1-ease(1.89,2.26,cat.z))
   if(q>1.7){
     k.y=.129;k.yaw=.18;k.turn=-.18+.89*ease(5.35,6.46,q);k.sit=.84;k.tail=.19
     c.y=.129;c.yaw=-.33;c.turn=.18;c.blink=bump(q,4.54,4.92,5.15,5.52);c.sit=.79
   }
   if(q>2.24){b.yaw=Math.PI+3.26*ease(2.24,2.97,q);b.tilt=.118;b.nod=-.138}
   if(q>2.48){d.yaw=1.67;d.turn=-.28;d.sit=ease(2.48,3,q)}
   if(q<2.55)return [[-3.65,1.58,7.26],[-.23,.58,steady?5.1:6.51-1.27*q],portrait?95:59]
   if(q<6.48)return [[-.45,1.55,7.34],[-.59,.64,2.23],portrait?98:39]
   rub(-.09,3.24,6.87)
   if(q<9.09)return [[1.54,1.18,5.57],[-.09,.54,3.18],portrait?68:40]
   const hop=windowHop(q)
   nut.visible=true;nut.position.set(hop.x,hop.y,hop.z);nut.rotation.y=hop.yaw
   nut.pose(q,hop.kind,0,hop.u,hop.load+hop.land)
   b.perk=.31*ease(9.66,10.04,q);b.turn=-.59*ease(9.48,10.35,q)
   k.hide=c.hide=d.hide=b.hide=true
   const move=steady?.5:ease(9.43,10.83,q)
   return [[-.84,1.175,3.89],[-1.217-.51*move,.776+.226*move,.38],portrait?96:42]
 }
 if(id==='squeak'){
   put(b,.134,4.626,0)
   b.press=bump(q,.12,.43,.68,.94)
   b.pressLift=.462*bump(q,.02,.287,.7,.97)+.074*pulse(q,.34,.18)-.046*pulse(q,.565,.12)
   b.ear=.225*pulse(q,.55,.33);b.turn=.51*bump(q,.33,.63,.86,1.21)
   for(let i=1;i<4;i++)put(actor[i],[-1,-.78,1.46,-1.96][i],3.6,-.12)
   let grab=ease(.65,1.42,q),go=ease(1.39,3.48,q)
   nut.visible=red.visible=true;nut.pose(q,q<.65?'perch':grab<1?'leap':'run',0,grab)
   nut.position.set(.71*(1-grab)-.38*go,1.091*(1-grab)+.025+Math.sin(grab*Math.PI)*.28,9-1.84*grab+8.67*go)
   nut.rotation.y=Math.PI*(1-ease(1.14,1.57,q))
   const press=pulse(q,.565,.12)
   red.scale.y=1-.097*press
   red.position.set(nut.position.x*(grab===1?1:0),.246-.022*press+.077*grab*Math.abs(Math.sin(10*q)),5.15+1.69*grab+9.75*ease(1.39,3.2,q));red.rotation.x=Math.max(0,q-.65)*6
   if(q<.98)return [[-1.56,.92,5.82],[.07,.51,4.81],portrait?80:44]
   return [[.72,1.09,4.87+4*go],[0,.48,7.37+8*go],portrait?74:46]
 }
 if(id==='swing'){
   const run=ease(1.14,3.11,q)
   if(g.pref.motion)return [[1.51,1.53,14.16],[0,1,18.47],53]
   return [[1.18+run*.54,1.31,14.59+4.77*run],[-.35+run*.75,.96-.27*run,17+5*run],47]
 }
 if(id==='flap'){
   const door=littleDoor,pet=g.s.pet
   const start=door.z-[.726,.689,.724,.977][pet]
   const approach=ease(0,.68,q),step=ease(1.93,3.49,q)
   const x=.316*(1-step),z=start-.648*(1-approach)+(door.exit-start)*step
   // Face the latch, shift weight to the planted foreleg, push, then step through.
   put(who,x,z,-.163*bump(q,1.95,2.31,3.07,3.5))
   who.distance=.648*approach+(door.exit-start)*step
   who.gait=bump(q,0,.19,.47,.68)+bump(q,1.93,2.23,3.17,3.49)
   who.nod=.13+.162*bump(q,.12,.63,1.2,1.65)-.201*ease(1.35,1.93,q)
   who.turn=.23*bump(q,.15,.64,1.09,1.6)
   who.paddle={x:door.latch-x,y:.41-who.y,z:door.face-z,
     lift:bump(q,.56,.93,1.14,1.61),push:bump(q,.73,1.03,1.13,1.44)}
   for(const a of actor)if(a!==who&&a.z>18&&a.z<24&&Math.abs(a.x)<2.8)a.hide=true
   const follow=g.pref.motion?0:ease(1.17,3.61,q)
   return [[1.51-1.24*follow,1.06+.11*follow,19.76+1.43*follow],
     [.076,.842-.12*follow,22.31+1.76*follow],g.W/g.H<1?65:46]
 }
 if(id==='pet'){put(b,-1.4,4.4);rub(b.x,b.z,.57);return [[b.x+1.34,1.23,b.z+2.02],[b.x,.46,b.z],portrait?73:42]}
 if(id==='tiny'){
   // Keep all four paws, the landing and the dropped bow inside the frame.
   for(const a of actor)if(a.z<27.8&&a.z>22&&Math.abs(a.x-.8)<3.8)a.hide=true
   const bowView=g.pref.motion?0:ease(1.88,2.65,q)
   return [[2.793,1.275,24.672],[.909+.154*bowView,.837-.231*bowView,25.78+.197*bowView],g.W/g.H<1?65:40+5*bowView]
 }
 if(id==='nest'){
   if(q<4.2){
    const u=steady?0:ease(.44,3.87,q)
    return [[9.44+.18*u,2.61,12.53+.29*u],[9.99,2.13,14.5],portrait?70:39]
   }
   const u=ease(4.86,7.53,q)
   nut.visible=true;nut.position.set(17.98+1.35*u,.06,31.47)
   nut.rotation.y=1.57+.96*ease(7.51,8.37,q)
   nut.pose(q,u>.01&&u<.99?'run':'look')
   const x=steady?18.65:18.18+.999*u
   return [[x+.12,1.08,steady&&portrait?29.21:29.88],[x,.34,31.47],portrait?(steady?104:88):42]
 }
 if(id==='scout'&&q<3.4){
   put(k,5.48,18,-.49,2.13);k.hide=false;k.nod=.21
   return [[6.44,3.49,16.73],[4.52,2.29,19.71],portrait?66:52]
 }
 if(id==='scout'||id==='chimes'){
   return [[-4.46,1.95,27.95],[-4,1.895,29.58],portrait?64:43]
 }
 if(id==='awning'){
   if(portrait)return [[19.23,1.62,27.98],[20.24,1.03,30.91],87]
   return [[18.95,1.53,28.86],[20.03,1.10,31.11],58]
 }
 if(id==='mirror'){
   actor.forEach((a,i)=>put(a,9.1+i*.72,24,1.67))
   put(who,13.09,23.13,1.57);who.tilt=.38*Math.sin(q*3);who.frontL=.2*pulse(q,1.51,.34)
   return [[13.69,1.12,22.19],[13.68,.47,23.13],portrait?118:73]
 }
 if(id==='robot'){
   const rider=g.s.pet===1?k:c,watcher=rider===k?c:k
   const a=2*Math.PI*q/8-.94,x=10.87+1.18*Math.sin(a),z=23.88+.61*Math.cos(a)
   put(rider,x,z,Math.atan2(1.18*Math.cos(a),-.61*Math.sin(a)),vacuum.base+vacuum.deck+.005)
   rider.riding=true;rider.sit=.55;rider.turn=.38*Math.sin(1.9*q);rider.tilt=.077*Math.cos(2.3*q);rider.tail=.29
   put(watcher,9.29,25.34,2.26,.036)
   put(b,10.63,25.52,2.94,.036)
   put(d,13.52,23.93,-1.66,.055)
   for(const pet of [watcher,b,d]){
     const turn=Math.atan2(x-pet.x,z-pet.z)-pet.yaw
     pet.turn=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-.73,.73)
     pet.tilt=.103*Math.sin(q*1.72+pet.x);pet.ear=.061*Math.cos(q*2)
   }
   const follow=g.pref.motion?.55:.84
   return [[11.03+(x-10.87)*follow,1.12,22.18+.24*Math.cos(a)],[x,.503,z+.07],g.W/g.H<1?90:61]
 }
 if(id==='bell'){
   put(b,35,12.5,-1.58);run(d,32,12.46,33.71,12.51,0,1.28);d.nod=.28
   if(q<2.46)return [[34.28,1.26,9.32],[34.18,.585,12.47],portrait?107:53]
   run(b,35,12.52,31.61,17,2.46,4.8);run(d,33.71,12.48,30.54,16.41,2.52,5)
   const follow=steady?.5:ease(2.68,4.85,q)
   return [[36.16-1.26*follow,1.28,15.83+3.38*follow],[34.14-3.08*follow,.55,12.49+4.25*follow],portrait?89:52]
 }
 if(id==='trust'||id==='basket'){
  put(k,18.77,9.27,1.95);put(c,18.99,8.14,1.69);d.hide=true
  put(b,21.92,9.26,-2.04);put(who,21.92,9.26,-2.04);who.sit=ease(.13,1,q);who.turn=.15
  if(who!==b)put(b,18.72,9.8,2.22)
  if(id==='trust'&&g.gift){red.visible=true;red.position.set(21.7,.246,8.18)}
  if(q>3){nut.visible=true;nut.position.set(19.77,.036,8.61);nut.rotation.y=.87}
  // Cut to puppy height as the litter comes out. Leave a beat for the reunion.
  if(id==='trust'&&q>1.11&&q<5.31){
    const follow=steady?.5:ease(1.36,3.71,q)
    return [[20.74,.47,9.79+.157*follow],[20.69,.293,7.46+.53*follow],portrait?88:34]
  }
  if(id==='basket'){
    put(who,19.77,9.19,2.1)
    const close=steady?0:bump(q,.39,1.98,3.31,4.64)
    return [[20.24-.19*close,1.39+.039*close,11.72-1.76*close],
      [21.38+.49*close,.829+.48*close,8.11+.29*close],portrait?94-25*close:43+4*close]
  }
  return [[20.66,1.47,12.59],[20.83,.71,7.91],portrait?94:42]
 }
 if(id==='otis'){
   otis(-2.4,1.14,t,bump(q,.58,1.67,2.67,4.49))
   red.visible=true;red.position.set(-1.86,.24,1.62+.23*ease(1.2,2.86,q));red.scale.setScalar(.46)
   return [[-1.61,.95,3.28],[-2.34,.379,1.15],portrait?80:46]
 }
 if(id==='race'){
   // Follow the fleet, then hold a close view of the winner. Less motion uses three fixed views.
   const finish=ease(5.81,7.35,q),x=regatta(steady?7.45:q,0)
   if(steady&&q<6.13){
     const center=q<3.02?5.91:q<4.57?2.42:-1.64
     if(portrait)return [[center-.56,5.62,32.92],[center,.66,36],104]
     return [[center-.79,2.72,32.39],[center,.73,36],51]
   }
   const focus=steady?1:finish
   return [[x-2.17+1.77*focus,2.10-.96*focus,32.69+.88*focus],[x+(portrait?.025:.16),.649-.133*focus,36-.76*focus],portrait?77+9*focus:46+2*focus]
 }
 if(id==='boat'){
   const x=steady?11.09:sailboatX(q)
   if(steady&&portrait)return [[x,3.42,30.86],[x,.76,35.4],103]
   return [[x+1.36,1.41,steady?30.93:32.71],[x,.76,35.4],portrait?(steady?86:62):48]
 }
 if(id==='treasure'||id==='trade'){
   const {x,z}=by.trade
   actor.forEach((a,i)=>put(a,x-1.9+1.14*i,z-2.68,0))
   if(id==='trade')return [[x-.21,1.37,z-1.76],[x-.3+.29*ease(1.42,2.4,q),.628,z+.02],portrait?102:61]
   return [[x,1.44,z-1.88],[x+.03,.56,z+.17],portrait?116:67]
 }
 if(id==='juke'){
   const {x,z}=by.juke
   return [[x+.48,1.23,z+2.35],[x,.97,z-.52],portrait?78:49]
 }
 if(id==='prism'){
   if(q>1.98)return [[14.4,1.31,18.03],[17,.68,17],portrait?92:51]
   put(c,8.024,12.418,.17);spring(c,.42,1.29,.649);c.frontL=.139*pulse(q,1.1,.21);c.nod=-.31
   return [[6.18,1.17,10.65],[8.094,.782,12.71],portrait?86:55]
 }
 if(id==='possum')return [[37.84,.72,14.33],[37.08,.237,16.06],portrait?87:31]
 if(id==='geese'){
   const x=steady?-6.91:-6.9+.66*Math.sin(t*.33)
   return [[x+1.22,1.13,33.51],[steady?-6.9:-6.9+.88*Math.sin(t*.33),.392,steady?35.93:35.93+.556*Math.cos(t*.33)],portrait?(steady?106:67):steady?50:39]
 }
 if(id==='feedHens')return [[36.78,1.07,11.63],[36.78,.27,9.96],portrait?101:44]
 if(id==='hens')return [[36.77,.995,11.69],[36.77,.499,9.629],portrait?98:47]
 if(id==='mud'){
   put(b,17.14,27.51,.57);put(k,15.17,28.85,.6);put(c,16.31,27.49,.78)
   put(d,22.01,30.15,-1.29);d.nod=.31
   if(g.W/g.H<1)return [[19.99,1.56,27.56],[20.39,1.1-.28*ease(.4,1.68,q),30.86],82]
   return [[19.93,1.49,27.93],[20.18,1.14-.33*ease(.4,1.68,q),30.98],52]
 }
 if(id==='chute'||id==='shelf'){
   const ramp=id==='chute',contact=ramp?1.94:2.12
   const delta=q-contact,x=ramp?14.544:32.86,z=ramp?30.86:30.35
   put(c,x,z-.106,Math.PI/2,ramp?.356:.231);c.hide=false
   const lift=bump(delta,-.81,-.22,.16,.85),swat=bump(delta,-.33,0,.16,.63)
   c.paddle={x:-.061,y:ramp?.394:.287,z:.537+.023*ease(.003,.137,delta),lift,push:swat}
   c.turn=.216+.121*ease(.1,.59,q)+.13*lift-.31*ease(2.59,3.54,q)
   c.nod=.065-.31*lift+.26*ease(2.76,4.58,q)
   c.tilt=.093*Math.sin(2.4*q);c.tail=.53;c.ear=.19*pulse(q,contact,.241)
   if(!ramp){
     const catchPose=squirrelCatch(q)
     nut.visible=true;nut.position.set(catchPose.x,catchPose.y,catchPose.z)
     nut.rotation.y=catchPose.yaw
     const {hop,lift}=catchPose
     if(hop===1)nut.pose(t,'gather',0,lift)
     else nut.pose(t,hop>0?'leap':q>4.26?'look':'perch',0,hop)
     if(q>4.39){
       const close=steady?0:bump(q,4.39,5.39,6.46,7.49)
       return [[35.62+.37*close,1.41-.55*close,z-2.18+1.12*close],
         [35.29+.46*close,.264+.282*close,z+.223*close],portrait?80:45]
     }
   }
   const follow=ease(2.26,4.33,q),settle=ease(4.79,6.6,q)
   const aim=x+(steady?1.24:.22+2.43*follow-1.41*settle)
   const dist=steady?3.78:2.18+1.65*settle
   return [[aim+(steady?.21:.32-.14*follow),steady?1.79:1.508+.31*settle,z-dist],[aim,(ramp?.799:.551)-.287*follow+.094*settle,z],portrait?(steady?101:76+25*settle):44]
 }
 if(id==='porch'){
   put(c,13.96,20.99,.166)
   spring(c,.45,1.77,.824)
   const tap=bump(q,.87,1.23,1.36,1.81)
   c.paddle={x:.048,y:.597,z:.523,lift:tap,push:tap}
   c.nod=-.339+.297*ease(1.84,2.65,q);c.turn=-.68*ease(2.1,2.95,q)
   if(q<2.34)return [[12.29,1.212,19.53],[14,.951,21.25],portrait?78:59]
   c.hide=true
   return [[13.36,1.43,15.26],[14.35,1.23,18.67],portrait?98:77]
 }
 if(id==='peg'){
   const reach=bump(q,.23,.97,1.63,2.38)
   put(c,32.01,16.02,1.44);c.nod=-.22*reach;c.tilt=-.166*reach
   c.paddle={x:.09,y:.49-.18*ease(1.08,1.71,q),z:.58,lift:reach,push:reach}
   return [[32.5,1.16,14.06],[32.43,.784,16.04],portrait?90:54]
 }
 if(id==='lead'){
   const u=ease(.25,4.45,q)
   put(d,16.45+3.16*u,17.18-.99*u,1.88);d.distance=u*3.31
   d.gait=bump(q,.24,.86,3.83,4.46);d.turn=-.83*ease(3.62,4.68,q)
   const follow=steady?.5:u
   return [[21.66+follow*.72,1.27,14.71+follow*.25],[16.49+2.53*follow,1.099,17.11-.738*follow],portrait?79:51]
 }
 if(id==='wheel'){
   const shove=bump(q,.27,.96,1.42,2.21)
   put(d,22.03-.169*shove,29.09,-1.86)
   d.nod=.38*shove;d.bow=.831*shove;d.turn=.185*ease(1.62,2.37,q)
   const slide=steady?.5:ease(1.21,3.38,q)
   return [[20.62-1.41*slide,1.61,25.93],[21.37-2.33*slide,.47,28.78],portrait?96:53]
 }
 if(['leaves','dig','dry','scent'].includes(id)){
   const dig=id==='leaves'||id==='dig',work=bump(q,.18,.54,1.86,2.39)
   put(d,o.x-(dig?.94:1.08),o.z,1.56)
   d.bow=.37+.46*work-.31*ease(2.13,3.43,q);d.nod=.24+work*(.22+.113*Math.sin(q*9));d.tail=.51
   d.frontL=.122*work*Math.max(0,Math.sin(q*12));d.frontR=.124*work*Math.max(0,-Math.sin(q*12));d.reach=.09*work
   const side=id==='dig'?-1:1
   return [[o.x-.422,1.34,o.z+2.42*side],[o.x-.77,.439,o.z],portrait?91:43]
 }
 if(id==='petal'){
   put(k,26.491,8.49,1.96)
   spring(k,.67,1.62,.76);k.nod=-.316
   const touch=bump(q,.97,1.31,1.52,1.82)
   k.paddle={x:-.053,y:.327,z:.56,lift:touch,push:touch}
   const wide=steady?1:ease(1.54,3.01,q)
   return [[25.97-.41*wide,1.43+1.29*wide,11.69+2.25*wide],[26.73,1.16+.93*wide,8.08],portrait?85:56]
 }
 if(id==='ramp'){
   put(k,31.94,29.48,Math.PI,2.671)
   k.nod=.29;k.frontR=.23*bump(q,.31,.98,1.37,1.95);k.bow=.48*bump(q,.53,1.29,1.58,2.23)
   const wide=steady?1:ease(1.14,3.39,q)
   return [[34.29+2.08*wide,3.36+1.19*wide,27.57+.48*wide],[32,2.78-1.11*wide,29.18-1.73*wide],portrait?99:59]
 }
 if(id==='wave'){
   if(q>2.34)return [[11.19,1.32,18.32],[12.87,1.23,21],portrait?78:55]
   put(k,22,12,-.88);k.frontL=.182*bump(q,.1,.68,1.53,2.08);k.tilt=.21*Math.sin(q*3);k.nod=-.25
   return [[20.76,1.06,13.59],[22,.457,12],portrait?77:43]
 }
 if(id==='canopy'){
   put(k,29.85,18.22,.88);k.nod=-.31;k.tail=.49
   spring(k,.49,1.67,.774);k.frontR=.151*pulse(q,1.33,.25)
   const wide=steady?1:ease(1.78,3.87,q)
   return [[28.27-.57*wide,1.19+2.36*wide,19.96+1.29*wide],[30.14+1.26*wide,.88+.149*wide,18.19-.77*wide],portrait?91:60]
 }
 if(id==='cart'){
   const u=ease(.46,1.69,q),z=wagon.z+u*wagon.travel,h=bump(q,.04,.44,1.57,2.24)
   put(b,wagon.x,z-1.33+.098*h,0,.026)
   b.bow=.33*h;b.nod=.209*h;b.gait=.53*bump(q,.25,.63,1.46,1.87);b.distance=u*wagon.travel
   b.tilt=.14*ease(1.74,2.31,q);b.ear=.22*pulse(q,1.78,.24)
   put(c,16.4,28.1,1.34);put(k,15.21,28.55,1.31);put(d,14.05,27.51,1.29)
   return [[21.49,1.45,27.46+.68*u],[18.44,.555,z-.44],portrait?99:42]
 }
 if(id==='turn'){
   const beat=gardenBeat(q),step=ease(.04,.57,q)
   put(b,22.925,10.04-.236*step,Math.PI)
   b.gait=.61*bump(q,0,.13,.35,.56);b.distance=.236*step
   b.paddle={x:b.x-beat.gripX,y:beat.gripY-b.y,z:b.z-9.169,lift:beat.lift,push:beat.push}
   b.nod=.24*beat.lift-.27*ease(2.31,3.21,q);b.turn=.23*beat.lift
   b.tilt=.147*ease(2.59,3.75,q);b.ear=.27*pulse(q,2.91,.36)
   const wide=steady?1:ease(1.98,4.2,q)
   return [[20.99-.77*wide,1.19+.796*wide,9.88+1.32*wide],[23,.581+.194*wide,9.592-.513*wide],portrait?98:46]
 }
 if(id==='carry'){
   const pick=ease(.36,1.09,q),raise=ease(1.42,2.34,q)
   put(b,22,13.5,2.53);b.turn=.42*ease(2.48,3.56,q);b.ear=.29*pulse(q,2.36,.41)
   b.nod=.52*(pick-raise);b.bow=.91*(pick-raise)
   red.visible=true;red.position.set(22.37,.171,12.99)
   return [[23.8,1.13,11.62],[22.13,.465,13.27],portrait?74:42]
 }
 if(id==='evening'){
   put(who,16,27,1.22,.164)
   who.sploot=ease(.46,1.41,q);who.blink=ease(.52,1.28,q)*(1-ease(3.32,3.95,q))
   who.nod=.31*who.sploot-.32*ease(3.03,3.88,q)
   return [[17.02,1.07,25.02],[15.93,.438,27.21],portrait?83:44]
 }
 if(id==='picnic'){
   const {lift,roll}=revealTime(q)
   put(k,3.46,31.41,1.49,.05);put(c,4.13,33.15,2.75);put(d,5.41,33.29,-2.98)
   put(b,6.39-.352*lift,31.29,-1.444)
   b.bow=.84*(1-lift);b.nod=.74-.99*lift;b.tilt=.15*Math.sin(q*3);b.turn=.45*roll*(1-lift)
   b.ear=.21*pulse(q,2.38,.35);k.nod=.42;k.turn=.2*roll;k.frontL=.123*pulse(q,2.39,.41)
   c.tilt=.18*lift;d.nod=.16+.11*Math.sin(q*5)
   const focus=g.pref.motion?0:roll
   return [[4.48,1.31-.203*focus,28.55],[4.93,.462,31.69-.38*focus],g.W/g.H<1?96:46]
 }
 return [[o.x+1.8,1.31,o.z-2.43],[o.x,.63,o.z],48]
}
