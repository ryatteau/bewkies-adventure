import * as T from './vendor/three.module.min.js'
import {at,shade} from './scenery.js'
import {build} from './yards.js'
import {quilt} from './solids.js'
import {ease,bump} from './roster.js'

// Sew a check pattern and a bound edge into the UVs so they travel with the folds.
function gingham(){
 const c=document.createElement('canvas'),n=c.width=1024,h=c.height=832,g=c.getContext('2d')
 g.fillStyle='#fff3d1';g.fillRect(0,0,n,h)
 g.fillStyle='rgba(211,31,49,.60)'
 for(let x=0;x<n;x+=114)g.fillRect(x,0,57,h)
 for(let y=0;y<h;y+=118)g.fillRect(0,y,n,59)
 for(let j=0;j<n;j+=4){
   g.fillStyle=j%8?'#fff0d847':'#58121018'
   g.fillRect(j,0,1,h);g.fillRect(0,j,n,1)
 }
 g.lineWidth=26;g.strokeStyle='#ad1f34';g.strokeRect(0,0,n,h)
 g.lineWidth=2.3;g.setLineDash([7,5]);g.strokeStyle='#ffe8c5';g.strokeRect(8,8,n-16,h-16)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
const inv=Math.SQRT1_2
export function revealTime(q){
 const lift=bump(q,.37,1.49,2.19,3.64)
 const roll=ease(1.23,2.49,q)
 return {lift,roll}
}
// The leading corner curls around a diagonal crease with a constant arc length.
// The far hems stay grounded. A delayed ripple follows each tug and release.
export function fabricPoint(x,z,q,found,out,soft=false){
 const along=(x-z)*inv,across=(x+z)*inv
 const wave=Math.sin(18*across+4*along)+.36*Math.sin(39*across-2*along)
 const edge=1-Math.min(1,Math.min(quilt.w/2-Math.abs(x),quilt.d/2-Math.abs(z))*6)
 const distance=Math.max(0,along-.23)
 const delay=(1-distance)*.24+Math.abs(across)*.17
 const local=q-delay
 const u=q>=0?bump(local,.37,1.49,2.19,3.64):0
 const curl=u*distance*1.54
 const bend=curl>.00001?distance*(Math.sin(curl)/curl-1):0
 const lift=curl>.00001?distance*(1-Math.cos(curl))/curl:0
 const flutter=soft||q<0?0:(.031*Math.sin(local*9-4*along)*u+.034*Math.sin((local-3.32)*13)*bump(local,3.1,3.58,3.62,4.19))
 const X=x+bend*inv,Z=z-bend*inv
 const wrinkles=.006*wave+.006*Math.sin(21*z+3*Math.sin(x*5))+.009*edge*Math.sin(15*x+13*z)
 const cloth=.047+wrinkles+lift+distance*(flutter+.029*wave*u)
 // A soft capsule follows the plush until it rolls free of the raised hem.
 const plush=(q<0?Number(!found):1-ease(1.21,1.86,q))
 const axis=Math.max(0,Math.abs(across-.028)-.186),gap=along-.678
 const support=.034+.247*plush*Math.exp(-22*(axis*axis+gap*gap))
 const y=Math.max(.026,cloth,support)+.014*Math.exp(-70*Math.abs(cloth-support))
 out.set(X,y,Z)
}
export function picnic(sc){
 const cols=54,rows=44
 const geo=new T.PlaneGeometry(quilt.w,quilt.d,cols,rows)
 const mat=new T.MeshStandardMaterial({map:gingham(),roughness:1,side:T.DoubleSide})
 const fabric=at(new T.Mesh(geo,mat),quilt.x,0,quilt.z,sc)
 fabric.receiveShadow=fabric.castShadow=true;fabric.name='Picnic blanket'
 const attr=geo.attributes.position,pt=new T.Vector3()
 attr.setUsage(T.DynamicDrawUsage)
 const pool=shade(sc,quilt.x,quilt.z,3.27,2.66,.56,.018)
 const toy=build(sc,0,0,0,b=>{
   const bun=0xe8a94e,sausage=0xc14a30
   for(const j of [-1,1]){
     b.orb(bun,0,-.017,j*.067,.573,.158,.112)
     for(let k=-3;k<=3;k++)b.orb(0xffdf9d,.065*k,.031,.106*j,.031,.009,.012)
   }
   b.orb(sausage,0,.034,0,.624,.157,.163)
   for(let i=-7;i<7;i++)b.bar(0xffcf33,[i*.029,.106,.029*Math.sin(i)],[.029*(i+1),.106,.029*Math.sin(i+1)],.02)
   for(const i of [-1,1]){
     b.orb(0x382220,.054*i,.001,-.122,.021,.026,.014)
     b.orb(0xffefc9,.054*i+.002,.006,-.128,.006)
   }
   b.bar(0x682c19,[-.023,-.018,-.125],[0,-.031,-.125],.009)
   b.bar(0x682c19,[0,-.031,-.125],[.023,-.018,-.125],.009)
 })
 toy.name='Squeaky plush'
 const shadow=shade(sc,0,0,.95,.45,.76,.024)
 let prev=null
 return (g,id,q)=>{
   const active=id==='picnic',found=!!g.s.flags.picnic
   const {roll,lift}=revealTime(active?q:0)
   if(active||prev!==found){
     for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=cols;i++,k++){
       fabricPoint((i/cols-.5)*quilt.w,(j/rows-.5)*quilt.d,active?q:-1,found,pt,g.pref.motion)
       attr.setXYZ(k,pt.x,pt.y,pt.z)
     }
     attr.needsUpdate=true
     geo.computeVertexNormals();geo.computeBoundingSphere()
     pool.material.opacity=.52-.14*lift
     prev=active?null:found
   }
   toy.visible=active||found
   shadow.visible=active&&roll>.08
   if(active){
     toy.position.set(quilt.x+.50-.38*roll,.113+.048*Math.sin(roll*Math.PI),quilt.z-.46-.714*roll)
     toy.rotation.set(-roll*2*Math.PI,-.785+.61*roll,.051*Math.sin(roll*4*Math.PI),'YXZ')
     shadow.position.set(toy.position.x,.026,toy.position.z)
   }else{
     toy.position.set(2.52,.281,4.05);toy.rotation.set(0,-.24,0)
   }
 }
}
