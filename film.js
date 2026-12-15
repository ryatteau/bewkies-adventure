import {mix,ease,bump,pulse,clamp} from './roster.js'
import {by} from './trail.js'
export function cinema({g,actor,b,t,ft:q,id,nut,red,hand,otis,anim}){
 if(!id)return
 let k=actor[1],c=actor[2],d=actor[3],o=by[id],who=actor[o.pet>=0?o.pet:g.s.pet]
 let put=(a,x,z,yaw=0,y=.032)=>Object.assign(a,{x,y,z,yaw,gait:0,distance:0,turn:0,nod:0,tilt:0,sploot:0,sit:0})
 function run(a,x,z,u,v,start,end){
   let f=clamp((q-start)/(end-start))
   put(a,mix(x,u,f),mix(z,v,f),Math.atan2(u-x,v-z))
   a.distance=Math.hypot(u-x,v-z)*f;a.gait=f>0&&f<1?1:0
 }
 function rub(x,z,start){
   let n=q-start;b.sploot=ease(.32,1.28,n);b.blink=bump(n,.22,.4,1.34,1.86)
   b.tilt=-.153*bump(n,.22,.4,1.34,1.86);b.nod=.106*b.sploot
   hand.visible=n>-.42&&n<2.6
   hand.position.set(x+.084+.047*Math.sin(n*6.5),.917-.274*b.sploot+.018*Math.sin(n*6.5)+1.97*(1-bump(n,-.41,.22,1.88,2.58)),z+.528+.052*Math.sin(n*6.4))
 }
 if(id==='finish'){
   run(k,-4.9,3.8,-1.58,1.5,0,1.65);run(c,3.1,4.7,1.04,1.71,.06,1.68)
   run(d,-2,7,-2.22,3.31,.27,2.48);run(b,0,8.21,-.09,3.24,.56,2.24)
   if(q>1.7){
     k.y=.129;k.yaw=.18;k.turn=-.18+.89*ease(5.35,6.46,q);k.sit=.84;k.tail=.19
     c.y=.129;c.yaw=-.33;c.turn=.18;c.blink=bump(q,4.54,4.92,5.15,5.52);c.sit=.79
   }
   if(q>2.24){b.yaw=Math.PI+3.26*ease(2.24,2.61,q);b.tilt=.17;b.nod=-.22}
   if(q>2.48){d.yaw=1.67;d.turn=-.28;d.sit=ease(2.48,3,q)}
   if(q<2.55)return [[-3.75,1.47,6.3],[-.2,.62,5.7-1.21*q],57]
   if(q<6.48)return [[-.45,1.54,7.03],[-.61,.64,2.23],39]
   rub(-.09,3.24,6.87);b.perk=.41*ease(9.72,10.01,q);b.turn=-.53*ease(9.8,10.44,q)
   nut.visible=q>9.37;nut.position.set(-1.65,1.33+.034*Math.cos(q*28),.41);nut.rotation.y=-.93
   return [[1.84,1.22,5.36],[-.18,.55+.16*ease(9.45,10,q),3.08],40]
 }
 if(id==='squeak'){
   put(b,.34,4.04,.18);b.ear=.225*pulse(q,.34,.33);b.turn=.62*bump(q,.1,.31,.86,1.21)
   for(let i=1;i<4;i++)put(actor[i],[-1,-.78,1.46,-1.96][i],3.6,-.12)
   let grab=ease(.19,1.31,q),go=ease(1.39,3.48,q)
   nut.visible=red.visible=true;nut.run(q)
   nut.position.set(.71*(1-grab)-.38*go,.87*(1-grab)+.025+Math.sin(grab*Math.PI)*.45,9-1.84*grab+8.67*go)
   nut.rotation.y=Math.PI*.5-Math.PI*ease(1.14,1.57,q)
   red.position.set(nut.position.x*(grab===1?1:0),.249+.096*Math.abs(Math.sin(10*q)),5.15+1.69*grab+9.34*go);red.rotation.x=q*6
   if(q<.94)return [[1.86,1.05,5.76],[.07,.66,4.53],43]
   return [[.72,1.09,4.87+4*go],[0,.48,7.37+8*go],46]
 }
 if(id==='flap'){
  let f=ease(.36,1.76,q)
  put(who,-.24,20.95,.27)
  who.nod=.37*bump(q,.1,.6,1.4,2)
  if(who===k)who.y+=Math.sin(q/2.5*Math.PI)*1.25
  if(who===c){who.frontL=.2*pulse(q,.61,.27);who.reach=.2*pulse(q,.71,.24)}
  if(who===d)who.nod+=.12*Math.sin(q*13)
  if(who===b)who.z+=f*.67
  return [[.85,1.29,19.11],[-.23,.68,21.83],47]
 }
 if(id==='pet'){put(b,g.lead.x,g.lead.z);rub(b.x,b.z,.57);return [[b.x+1.34,1.23,b.z+2.02],[b.x,.46,b.z],42]}
 if(id==='tiny')return [[2.29,1.08,23.68],[.9,.63,25.87],43]
 if(id==='nest'||id==='scout'||id==='awning'){
   let high=id!=='awning'
   if(high&&q<1.7)return [[8.51,2.72,12.9],[10,2.29,14.71],36]
   nut.visible=red.visible=true;nut.position.set(15+.77*q,.025,30.56);nut.rotation.y=0;nut.run(q)
   red.position.set(nut.position.x+.466,.258,30.56);return [[17,1.38,27.52],[17,.82,30.87],46]
 }
 if(id==='mirror'){
   put(who,13.51,23,1.57);who.tilt=.38*Math.sin(q*3);who.frontL=.2*pulse(q,1.51,.34)
   return [[12.4,1.38,21.97],[14,.77,23.14],49]
 }
 if(id==='robot'){
   const a=q/8*Math.PI*2
   put(c,11.16+Math.sin(a)*1.72,24+Math.cos(a)*1.1,Math.atan2(Math.cos(a),-Math.sin(a)),.268);c.sit=.87
   put(b,11.3+2.44*Math.sin(a-1.04),23.92+1.53*Math.cos(a-1.04),Math.PI*.5+a-1.04);b.distance=q*1.6;b.gait=.94
   put(k,9.04,25.26,2.04);put(d,13.71,25.13,-1.78)
   return [[11.28,2.09,22.16],[c.x,.55,c.z],67]
 }
 if(id==='bell'){
   put(b,35,12.5,-1.58);run(d,32,12.46,33.71,12.51,0,1.28);d.nod=.28
   if(q>2.46){run(b,35,12.52,31,17,2.46,4.8);run(d,33.71,12.48,31.85,16.42,2.84,5)}
   return [[34,1.17,9.67+4*ease(2.67,5,q)],[34.27-2.58*ease(2.34,5,q),.59,12.52+4*ease(2.41,5,q)],46]
 }
 if(id==='trust'||id==='basket'){
  put(k,18.77,9.27,1.95);put(c,18.99,8.14,1.69);put(d,23.41,9.67,-2.29)
  put(b,22.03,9.04,-2.04);put(who,22.03,9.04,-2.04);who.sit=ease(.13,1,q);who.turn=.15
  if(who!==b)put(b,18.72,9.8,2.22)
  if(id==='trust'&&g.gift){red.visible=true;red.position.set(21.7,.246,8.18)}
  if(q>3){nut.visible=true;nut.position.set(19.66,.026,7.67);nut.rotation.y=.2}
  return [[20.66,1.47,12.27],[21.03,.79,7.73],42]
 }
 if(id==='otis'){otis(-2.36+.67*Math.sin(q*.65),1.22,t,Math.sin(q*.628));return [[-1.61,.95,3.24],[-2.2,.41,1.15],46]}
 if(id==='race'){
  let x=7.3-11.7*ease(0,4.95,q)
  return [[x+.84,1.23,33.39],[x,.26,35.72],40]
 }
 if(id==='boat')return [[10.44,1.59,31.87],[9+q*1.18,.27,34.62],52]
 if(id==='socks'||id==='trade')return [[20.31,1.21,23.61],[20.7,.59,26.17],51]
 if(id==='juke')return [[-10.45,1.21,-8.62],[-10,.73,-6.59],47]
 if(id==='prism'){put(c,8.73,12.38,-.2);c.frontL=.29*Math.abs(Math.sin(q*4));c.nod=-.5;c.y+=Math.sin(q*.984)*.58;return [[9.43,1.37,11.43],[8.66,1.15,12.94],54]}
 if(id==='possum')return [[36.58,1.02,14.14],[37.1,.36,16.12],39]
 if(id==='geese')return [[-6.33,1.32,32.96],[-5.11,.39,35.48],47]
 if(id==='hens')return [[36.45,1.18,12.12],[36.9,.47,9.42],54]
 if(id==='mud')return [[17.19,1.35,28.47],[19.8,.78,30.34],47]
 if(['chute','shelf','peg','porch'].includes(id)){
   let x=o.x+(id==='chute'?-.83:-.54),z=o.z+(id==='porch'?.74:.12)
   put(c,x,z,.15);c.nod=.16;c.frontL=.32*bump(q,.1,.5,1.04,1.37);c.reach=.34*bump(q,.32,.55,.91,1.17)
   if(id==='porch'){c.y+=Math.sin(q*1.49)*.922;c.nod=-.24}
   return [[x+1.8,1.41,z-1.49],[x+.34,.77,z+.41],47]
 }
 if(['leaves','dig','dry','scent','lead','wheel'].includes(id)){
   put(d,o.x-.96,o.z,1.56);d.bow=.73;d.nod=.44+.14*Math.sin(q*9);d.tail=.51
   d.frontL=.141*Math.max(0,Math.sin(q*17));d.frontR=.143*Math.max(0,-Math.sin(q*17));d.reach=.127
   return [[o.x+.51,1.07,o.z-2.19],[o.x-.63,.43,o.z],43]
 }
 if(['petal','canopy','ramp','wave'].includes(id)){
   put(k,o.x-.75,o.z,1.58);k.nod=-.42;k.tail=.49;k.frontR=.18*pulse(q,.82,.22)
   k.y+=Math.sin(Math.PI*clamp(q/1.52))*.83
   return [[o.x+2.21,1.8,o.z+2.88],[o.x,.95,o.z],45]
 }
 if(id==='turn'||id==='cart'){
   put(b,o.x-.18,o.z-.81+ease(.52,1.47,q)*.52,0);b.nod=.353;b.bow=.47;b.gait=.77;b.distance=q*.61
 }
 if(id==='carry'){put(b,22,13.5,2.53);b.turn=.69*ease(.65,1.36,q)}
 if(id==='evening')who.sploot=ease(.2,.75,q)
 if(id==='cart'||id==='carry'){who.turn=.56*pulse(q,.76,.33);who.ear=.29*pulse(q,.4,.23);who.tilt=.22}
 if(id==='picnic'){put(k,4,31.6,.8);put(c,5.56,31.8,-1.3);put(d,4.45,32.66,2.85);run(b,5.24,32.55,6.9,33.47,1.6,3.77)}
 return [[o.x+1.8,1.31,o.z-2.43],[o.x,.63,o.z],48]
}
