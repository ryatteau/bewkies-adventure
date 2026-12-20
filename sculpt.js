// Editable sectional models. Rings are [height, width radius, depth radius, z, x] in metres.
// All joints are local. A separate strand layer follows the same bone as its coat.
import * as T from './vendor/three.module.min.js'
import {seedRandom} from './sound.js'
const satin=new T.MeshStandardMaterial({roughness:.79,vertexColors:true,side:T.DoubleSide})
const threads=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.57,depthWrite:false})
export const joint=(parent,x=0,y=0,z=0)=>{
 const bone=new T.Group();bone.position.set(x,y,z);parent.add(bone);return bone
}
export class Sculpt{
 constructor(seed=71){this.v=[];this.c=[];this.i=[];this.f=[];this.fc=[];this.r=seedRandom(seed)}
 skin(rows,color,n=16,fur=0,axis='y'){
   const r=this.r
   for(let j=0;j<rows.length;j++){
    const [height,width,depth,z=0,x=0]=rows[j],base=this.v.length/3
    for(let k=0;k<n;k++){
     let a=k*2*Math.PI/n,u=Math.sin(a),v=Math.cos(a)
     let tint=new T.Color(typeof color==='function'?color(u,v,j,k):color)
     const dx=width*u,dz=depth*v
     let point=axis==='y'?[x+dx,height,z+dz]:[x+dx,z+dz,height]
     this.v.push(...point)
     tint.multiplyScalar(.92+.12*r())
     this.c.push(tint.r,tint.g,tint.b)
     if(j){
      const h=base+k,l=base+(k+1)%n
      if(axis==='y')this.i.push(h-n,l-n,h,h,l-n,l)
      else this.i.push(h-n,h,l-n,h,l,l-n)
      if(fur&&j>1&&j<rows.length-1){
       const count=n>19?7:4
       for(let m=0;m<count;m++){
        const s=r(),q=r(),len=fur*(.44+.79*r())
        const p=point.map((a,i)=>a*(1-s)+(this.v[(h-n)*3+i]*(1-q)+this.v[(l-n)*3+i]*q)*s)
        this.f.push(...p,p[0]+u*len*.55,p[1]+(axis==='y'?-.88:v*.66)*len,p[2]+(axis==='y'?v*.57:-.75)*len)
        let m1=.76+r()*.34,m2=1.06+r()*.68
        this.fc.push(tint.r*m1,tint.g*m1,tint.b*m1,tint.r*m2,tint.g*m2,tint.b*m2)
       }
      }
     }
    }
   }
   return this
 }
 bead(x,y,z,w,h,d,color,n=12){
   return this.skin([-.999,-.78,-.4,0,.42,.78,.999].map(q=>[y+h*q,w*Math.sqrt(1-q*q),d*Math.sqrt(1-q*q),z,x]),color,n)
 }
 stroke(points,r,col,n=7){
   const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
   const g=new T.TubeGeometry(path,Math.max(5,points.length*2),r,n,false)
   let tint=new T.Color(col),start=this.v.length/3
   for(let v of g.attributes.position.array)this.v.push(v)
   for(let j=0;j<g.attributes.position.count;j++)this.c.push(tint.r,tint.g,tint.b)
   for(let x of g.index.array)this.i.push(x+start)
   g.dispose()
   return this
 }
 attach(parent,x=0,y=0,z=0){
   const bone=joint(parent,x,y,z)
   const model=(v,c,index)=>{
     let g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(v,3))
     g.setAttribute('color',new T.Float32BufferAttribute(c,3))
     if(index){g.setIndex(index);g.computeVertexNormals()}
     let mesh=index?new T.Mesh(g,satin):new T.LineSegments(g,threads)
     mesh.castShadow=!!index;mesh.receiveShadow=!!index;bone.add(mesh)
     return mesh
   }
   model(this.v,this.c,this.i)
   if(this.f.length)bone.fuzz=model(this.f,this.fc)
   return bone
 }
}
export function eyes(head,x,y,z,r,animal=true){
 let art=new Sculpt()
 for(let i of [-1,1]){
  art.bead(i*x,0,0,r*1.08,r,r*.62,animal?0x1b1110:0xfff1d9)
  art.bead(i*x,.01*r,r*.46,r*.64,r*.86,r*.34,0x573324)
  art.bead(i*x,.02*r,r*.61,r*.45,r*.62,r*.27,0x0c101b)
  art.bead(i*x-.22*r,.31*r,r*.92,r*.19,r*.23,r*.12,0xfffdf0,7)
 }
 let lid=art.attach(head,0,y,z)
 return t=>{lid.scale.y=1-.968*Math.pow(Math.max(0,Math.cos(t*1.69)),116)}
}
export function details(root,near){
 if(root.userData.near===near)return
 root.userData.near=near
 root.traverse(b=>{if(b.fuzz)b.fuzz.visible=near})
}
export function paw(b,x,y,z,s,fur,toes=4){
 b.bead(x,y,z,.055*s,.033*s,.072*s,fur)
 for(let j=0;j<toes;j++){
  let dx=(j-(toes-1)*.5)*.024*s
  b.bead(x+dx,y-.009*s,z+.052*s,.013*s,.018*s,.043*s,fur,7)
  b.bead(x+dx,y-.016*s,z+.087*s,.006*s,.009*s,.013*s,0x462d24,6)
 }
}
