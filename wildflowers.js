// Geometry goes into the surrounding scenery batch. Scale and tilt are in
// world space so flowers read from a pet's eye height as well as from above.
import {Color,Vector3} from './vendor/three.module.min.js'
const {sin,cos,PI}=Math, tau=2*PI, V=(x,y,z)=>new Vector3(x,y,z)
const tint=c=>new Color(c)
function vertex(b,p,n,c){
 b.v.push(p.x,p.y,p.z)
 b.n.push(n.x,n.y,n.z)
 b.c.push(c.r,c.g,c.b)
}
function face(b,a,c,d){
 b.i.push(a,c,d)
 // Thin petals transmit light on the reverse. Forest foliage is already two-sided.
 if(!b.leaf)b.i.push(a,d,c)
}
function basis(axis){
 const u=V(0,0,1).cross(axis)
 if(u.lengthSq()<.001)u.set(1,0,0)
 u.normalize()
 return [u,axis.clone().cross(u)]
}
function radial(u,v,a){return u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a))}

// An arched blade with a pale midrib, a folded edge and a tapered tip.
function leaf(b,root,a,length,rise,width){
 const out=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a))
 for(let j=0;j<=5;j++){
  const t=j/5,arch=sin(PI*t),w=width*(.018+arch**.82)
  const mid=root.clone().addScaledVector(out,length*t)
  mid.y+=rise*t+length*.25*arch
  const n=V(0,1,0).addScaledVector(out,-rise/length-.78*cos(PI*t)).normalize()
  for(let k=-1;k<=1;k++){
   const p=mid.clone().addScaledVector(side,k*w)
   p.y+=Math.abs(k)*w*.33
   vertex(b,p,n.clone().addScaledVector(side,-.33*k).normalize(),
    tint(k===0?0x719735:k>0?0x356b31:0x497e37).multiplyScalar(.58+.61*t))
   if(j&&k>-1){
    const i=b.v.length/3-1
    face(b,i-4,i-3,i);face(b,i-4,i,i-1)
   }
  }
 }
}

export function blossom(b,center,axis,r,color,seed,detail=0){
 const [u,v]=basis(axis),pink=color===0xff87a0||color===0xff6794
 const count=detail===2?(pink?9:16):detail?10:7
 const cols=detail===2?7:3,rows=detail===2?8:detail?5:3
 const throat=tint(color).lerp(tint(pink?0xc52752:0xf3a33c),.64)
 const edge=tint(color).lerp(tint(0xfff9ef),pink?.34:.11)
 for(let i=0;i<count;i++){
  const angle=seed+tau*i/count+.033*sin(i*21+seed)
  const out=radial(u,v,angle),side=radial(u,v,angle+PI*.5)
  const size=r*(.94+.068*sin(i*33+seed)),cup=.12+.12*cos(11*i+seed)
  const width=size*(pink?1.94:1.58)/count
  const roll=.11*sin(i*7+seed)
  for(let j=0;j<rows;j++){
   const t=j/(rows-1),w=width*(.18+.87*sin(PI*(t**1.48))**.46)
   const col=throat.clone().lerp(edge,Math.min(1,t*1.38))
   for(let k=0;k<cols;k++){
    const f=2*k/(cols-1)-1
    const reach=size*(.121+.88*t-.067*f*f*t**4-.024*(pink?1:0)*cos(6*f)*t**5)
    const lift=size*(cup*t+.105*sin(t*PI)-.064*t**3)+w*(.28*f*f+roll*f)
    const pos=center.clone().addScaledVector(out,reach).addScaledVector(side,f*w).addScaledVector(axis,lift)
    const norm=axis.clone().addScaledVector(side,-.56*f-roll).addScaledVector(out,-cup-.33*cos(PI*t)+.19*t*t).normalize()
    vertex(b,pos,norm,col.clone().multiplyScalar(.88+.12*t+.065*cos(9*f+i*.1)))
    if(j&&k){
     const q=b.v.length/3-1
     face(b,q-cols-1,q-1,q);face(b,q-cols-1,q,q-cols)
    }
   }
  }
 }
 // Domed disc florets in concentric rings, capped by a spiral of pollen.
 const N=detail?14:8,start=b.v.length/3
 for(let j=0;j<3;j++)for(let k=0;k<N;k++){
  const d=radial(u,v,tau*k/N),s=[.28,.22,.001][j]
  const p=center.clone().addScaledVector(d,s*r).addScaledVector(axis,[.025,.139,.201][j]*r)
  vertex(b,p,axis.clone().addScaledVector(d,s*4).normalize(),tint([0xb05a0e,0xf7a214,0xffdb38][j]))
  if(j){
   const a=start+j*N+k,c=start+j*N+(k+1)%N
   b.i.push(a-N,c-N,a,c-N,c,a)
  }
 }
 if(detail===2){
  for(let k=0;k<54;k++){
   const t=Math.sqrt(k/54),d=radial(u,v,k*2.39996)
   const p=center.clone().addScaledVector(d,.247*t*r).addScaledVector(axis,r*(.219-.092*t*t))
   const a=b.v.length/3
   vertex(b,p,axis,tint(k%4?0xffe456:0xffbe13))
   for(let j=0;j<5;j++){
    const dir=radial(u,v,tau*j/5)
    const q=p.clone().addScaledVector(axis,-.045*r).addScaledVector(dir,.038*r)
    vertex(b,q,axis.clone().add(dir).normalize(),tint(k%3?0xffac14:0xcd6610))
    b.i.push(a,a+1+j,a+1+(j+1)%5)
   }
  }
 }
}

export function stem(b,x,y,z,h,dx,dz,r,color,a,detail=0){
 const origin=V(x,y,z),axis=V(.65*cos(a),.78,.65*sin(a)).normalize()
 const head=V(x+dx,y+h,z+dz)
 const bend=t=>origin.clone().lerp(head,t).addScaledVector(axis,-.14*h*sin(Math.PI*t))
 const n=detail?4:1
 let last=origin
 for(let i=1;i<=n;i++){
  const p=bend(i/n)
  b.bar(0x66963b,last.toArray(),p.toArray(),r*(.103-.03*i/n))
  last=p
 }
 if(detail){
  for(let k=0;k<3;k++)leaf(b,bend(.14+k*.22),a+k*2.4,h*(.43-.067*k),h*.17,h*.072)
  const p=head.clone().addScaledVector(axis,-.05*r)
  b.orb(0x679538,p.x,p.y,p.z,.38*r,.24*r,.38*r)
 }
 blossom(b,head,axis,r,color,a,detail)
}

export function clump(b,x,y,z,h,hero){
 const seed=hero?0:sin(x*14+z*51)*PI
 // Keep the noses and the scent clue clear in the two opposing camera views.
 const spray=[
  [.12,.06,.57,.111,-.32],[-.07,.34,.39,.116,-.9],
  [.24,.24,.28,.083,.11],[.19,-.13,.406,.117,-.78],
  [-.15,-.23,.32,.095,-.36],[-.19,.12,.44,.084,-1.34],
  [.28,.015,.228,.074,-.07]
 ]
 const count=hero?spray.length:4
 for(let i=0;i<count;i++){
  const angle=seed+i*2.4,spread=i===0?.05:h*(.47+.31*sin(i*9.7)**2)
  const dx=spread*cos(angle),dz=spread*sin(angle)
  const col=[0xff6794,0xfff6df,0xff87a0,0xfffbee,0xff6794,0xffefd0,0xff87a0][i]
  if(hero){
   const [X,Z,H,R,A]=spray[i]
   stem(b,x+.2*X,y,z+.2*Z,H,.8*X,.8*Z,R,col,A,2)
   continue
  }
  stem(b,x+.25*dx,y,z+.25*dz,h*(i===0?1.19:.79+.22*cos(i*4+seed)),dx*.75,dz*.75,
   h*(.244+.036*sin(i*8)),col,angle,1)
 }
 for(let i=0;i<10;i++)leaf(b,V(x,y,z),i*2.4+seed,h*(.48+.17*cos(i*6.9)),h*(.23+.21*sin(i*4)),h*.099)
}

// A continuous scalloped skirt. The lobes widen, twist and disappear below grade.
export function rootFlare(b,x,y,z,r,bark){
 const seed=x*7+z*13,N=36
 for(const [h,base,reach] of [[-.28,1.35,1.23],[.08,1.27,.93],[.35,1.14,.56],[.84,1.04,.25],[1.52,1,.09],[2.4,.949,0]]){
   const start=b.v.length/3
   for(let j=0;j<N;j++){
     const a=tau*j/N,theta=a+seed+.084*h
     const rib=(.5+.5*cos(6*a))**2*(.84+.24*sin(seed+2*a)+.13*cos(3*a))
     const radius=r*(base+reach*rib)
     const normal=V(cos(theta),reach*(.3+.52*rib),sin(theta))
       .addScaledVector(V(-sin(theta),0,cos(theta)),reach*sin(6*a)*.76).normalize()
     vertex(b,V(x+radius*cos(theta),y+h*r,z+radius*sin(theta)),normal,
       tint(bark).multiplyScalar(Math.min(1,.64+.25*h)*(.9+.1*rib+.063*cos(j*5))))
     const i=start+j,k=start+(j+1)%N
     if(h>0)b.i.push(i-N,i,k,k,k-N,i-N)
   }
 }
}

// Folded leaves on overlapping sprays, with darker interior growth.
export function shrub(b,x,y,z,w,h,d,shoots=12,flowers=false){
 const seed=x*52.41+z*17.83
 for(let j=0;j<5;j++){
   const a=j*2.4+seed
   b.shape('bloom',j%2?0x386439:0x305934,x+w*.125*cos(a),y+h*.36,z+d*.125*sin(a),
     w*.48,h*(.69+.1*sin(a)),d*.48,.12,a,.1)
 }
 for(let j=0;j<shoots;j++){
   const a=j*2.4+seed,t=(j+.5)/shoots,spread=Math.sqrt(1-t*t)*(.421+.037*cos(j*7))
   const axis=V(cos(a),.12+2*t,sin(a)).normalize()
   const tip=V(x+spread*w*cos(a),y+h*(.14+.72*t+.062*sin(a*7)),z+spread*d*sin(a))
   const [u,v]=basis(axis),L=Math.min(w,d)* (shoots>24?.155:.224)
   const origin=tip.clone().addScaledVector(axis,-L*.46)
   for(let k=0;k<8;k++){
     const dir=radial(u,v,k*2.4+a),len=L*(.9+.24*sin(k*9+a))
     const out=dir.clone().multiplyScalar(.87).addScaledVector(axis,.29+k*.085).normalize()
     const side=axis.clone().cross(dir),normal=side.clone().cross(out).normalize().negate()
     const c=tint([0x629839,0x43804a,0x81af47,0x549346][(j+k)%4]).multiplyScalar(.72+.56*t)
     const mid=origin.clone().addScaledVector(out,len*.49),i=b.v.length/3
     vertex(b,origin,axis,c.clone().multiplyScalar(.36))
     for(const sign of [-1,1])vertex(b,mid.clone().addScaledVector(side,sign*len*.39),axis.clone().addScaledVector(side,sign*.45).normalize(),c)
     vertex(b,mid.addScaledVector(normal,len*.099),axis,c.clone().multiplyScalar(1.3))
     vertex(b,origin.clone().addScaledVector(out,len),axis,c.clone().lerp(tint(0xb8ce58),.19))
     face(b,i,i+1,i+3);face(b,i,i+3,i+2);face(b,i+1,i+4,i+3);face(b,i+3,i+4,i+2)
   }
   if(flowers&&j%2&&t>.24)blossom(b,tip.clone().addScaledVector(axis,L*.38),axis,w*.056,[0xff87a0,0xffe7c3,0xffae64][j%3],a)
 }
}
