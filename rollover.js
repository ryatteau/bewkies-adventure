import {ease,bump,mix} from './roster.js'

// Seconds, spine height, rib radius, head height. Measurements in mesh space.
const profiles=[[2.48,.535,.201,.692],[2.04,.58,.18,.779],[2.16,.58,.19,.779],[2.6,.627,.192,.864]]
export const rollDuration=i=>profiles[i][0]
export const rolling=p=>p.act==='roll'&&p.age<rollDuration(p.i)

export function rollover(p){
 if(!rolling(p))return null
 const [duration,pivot,radius,head]=profiles[p.i]
 const u=p.age/duration,cat=p.i===1||p.i===2
 // Load one shoulder, coast briefly on the back, then push off the opposite hip.
 const tuck=bump(u,0,.22,.77,1),back=bump(u,.29,.47,.56,.72)
 const phase=.46*ease(.135,.49,u)+.08*ease(.37,.64,u)+.46*ease(.52,.865,u)
 const angle=2*Math.PI*phase,twist=(cat?.36:.235)*Math.sin(Math.PI*phase)
 const load=bump(u,.065,.26,.73,.936)
 const x=(cat?.315:.36)*load*(1-2*phase)
 // Broad chest on the ground, then the narrower flank and curved back.
 const side=Math.abs(Math.sin(angle))
 const height=mix(pivot,mix(.222,radius-.019,side)-.061*back-(p.i===0?.03:0)*back,tuck)
 return {u,pivot,angle,twist,x,height,tuck,back,cat,drop:(head-pivot)*tuck,
   kick:Math.sin(u*32)*back}
}

export function rollPaw(r,i){
 const front=i<2,side=i%2?1:-1
 const fold=front?bump(r.u,0,.205,.74,.956):bump(r.u,.044,.24,.79,1)
 const reach=r.kick*side*(front?1:-1)
 return [side*(.025*fold-.046*r.back),fold*(r.pivot-.243)-(r.cat?.035:.06)*r.back+.039*reach,
   (front?.148:.108)*fold-(front?.19:.056)*r.back+.06*reach]
}

// Twist continuously along the spine. Fur, eyes and ears follow the same
// transform as the skin. Keep soft tissues above the contact plane.
export const rollShader=`
 if(coil.x>0.){
   float neck=id!=0.&&id!=3.?1.:smoothstep(.14,.47,modelPt.z)*smoothstep(.33,.62,modelPt.y);
   float lead=id!=0.&&id!=3.?1.:2.*smoothstep(-.5,.32,modelPt.z)-1.;
   mat2 spin=rot(coil.y+lead*coil.z);
   // Fold the ear tips back against the neck as they approach the grass.
   if(id==2.){
     float tip=max(0.,p.y-coil.w-support.z-.09)*coil.x;
     p.y-=.74*tip;
     p.z-=.62*tip;
   }
   p.y-=coil.w+neck*support.z;
   p.xy=spin*p.xy+support.xy;
   n.xy=spin*n.xy;
   p.y=max(-.012,p.y);
 }`

export function rollMouth(q,r){
 const a=r.angle+r.twist,c=Math.cos(a),s=Math.sin(a),y=q.y-r.pivot-r.drop
 q.set(r.x+c*q.x-s*y,Math.max(.07,r.height+s*q.x+c*y),q.z)
}
