import * as T from './vendor/three.module.min.js'
import {Batch} from './scenery.js'
import {ease,bump} from './roster.js'
// Outline traced on the supplied wing study in a 620-wide reference frame.
// Each pair hinges independently at the thorax.
export const front=[[164,77],[188,51],[216,30],[243,18],[271,10],[290,8],[300,10],[305,15],[307,23],[305,34],[301,41],[298,51],[292,60],[289,69],[287,77],[281,84],[277,93],[268,101],[255,104],[215,100],[164,87]]
export const back=[[164,88],[215,99],[258,106],[267,113],[272,122],[270,132],[275,138],[267,143],[265,155],[257,160],[255,168],[249,170],[247,177],[243,176],[245,190],[253,206],[251,208],[248,205],[238,190],[232,185],[224,187],[215,182],[208,184],[202,179],[195,178],[188,173],[181,168],[171,152],[165,129]]
function panel(points,mat){
 const p=points.map(([x,y])=>new T.Vector2(x,y))
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,y])=>[(x-162)*.00122,.000001*(x-160)**2,(96-y)*.00122]),3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,y])=>[x/620,1-y/413.333]),2))
 geo.setIndex(T.ShapeUtils.triangulateShape(p,[]).flat())
 geo.computeVertexNormals()
 return new T.Mesh(geo,mat)
}
// Paint one mirrored pair in the same coordinates as the wing outlines.
// Radial cells leave dark veins between the violet roots and turquoise tips.
export function wingPattern(){
 const canvas=document.createElement('canvas')
 canvas.width=1860;canvas.height=1240
 const c=canvas.getContext('2d')
 c.scale(3,3);c.fillStyle='#20202f';c.fillRect(0,0,620,414)
 function cells(x,y,tips){
   for(const [i,[u,v,width]] of tips.entries()){
     const length=Math.hypot(u-x,v-y)
     c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
     const dye=c.createLinearGradient(0,0,length,0)
     dye.addColorStop(0,'#31245e');dye.addColorStop(.27,i%2?'#6543ac':'#5241ae')
     dye.addColorStop(.59,i%3?'#344fd1':'#6046bc')
     dye.addColorStop(.91,i%3?'#00b9ed':'#168de7');dye.addColorStop(1,'#46d6fa')
     c.fillStyle=dye;c.beginPath();c.moveTo(6,0)
     c.bezierCurveTo(length*.34,-width*.32,length,-width*1.65,length,0)
     c.bezierCurveTo(length,width*1.35,length*.6,width*.45,6,0);c.fill()
     c.fillStyle='#fffafa'
     for(const [dx,dy,r] of [[7,0,2.6],[11,width*.75,1.35]]){
       c.beginPath();c.ellipse(length+dx,dy,r*1.18,r,.2,0,Math.PI*2);c.fill()
     }
     c.restore()
   }
 }
 cells(161,83,[[241,32,5],[272,28,6],[291,23,6],[285,40,7],[277,56,7],[271,72,8],[257,88,7]])
 cells(163,93,[[252,115,7],[256,131,7],[247,144,7],[231,153,8],[222,170,8],[206,165,7],[191,157,6],[180,143,5]])
 c.fillStyle='#269fdf';c.beginPath();c.ellipse(243,189,2,13,-.49,0,Math.PI*2);c.fill()
 return canvas
}
export function swallowtail(scene){
 const root=new T.Group(),b=new Batch(),navy=0x141331
 const atlas=new T.CanvasTexture(wingPattern())
 atlas.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide})
 const wings=[]
 for(const d of [-1,1]){
   for(const points of [front,back]){
     const wing=panel(points,material)
     wing.scale.x=d;wing.position.set(.005*d,points===front?.024:.021,0)
     root.add(wing);wings.push({wing,d,fore:points===front})
   }
   b.orb(0x18527c,.008*d,.026,.036,.012)
   b.bar(navy,[.004*d,.024,.036],[.028*d,.069,.079],.002)
   b.orb(navy,.028*d,.069,.079,.005,.009,.006)
   for(let i=-1;i<=1;i++){
    const knee=[.015*d,.016,.023*i]
    b.bar(navy,[0,.022,i*.009],knee,.0025).bar(navy,knee,[.021*d,0,.026*i],.0021)
   }
 }
 b.orb(navy,0,.022,.003,.022,.022,.135).orb(navy,0,.025,.035,.026)
 for(let j=0;j<6;j++)b.orb(0x17546b,0,.022,-.009*j,.022-j*.001,.021-j*.001,.007)
 root.add(b.mesh());scene.add(root)
 return (g,pet,age)=>{
   const t=g.t,i=g.s.pet,slow=g.pref.motion
   const u=pet.skin.material.uniforms
   const nose=new T.Vector3(...[[0,.675,.615],[0,.704,.715],[0,.704,.715],[-.009,.821,.78]][i])
   nose.sub(u.head.value).applyMatrix3(u.headR.value).add(u.head.value)
   nose.y+=u.breath.value*.004
   pet.actor.localToWorld(nose)
   const on=bump(age,.06,1.97,4.03,5.78),rest=bump(age,1.69,2.14,3.94,4.29)
   root.position.set(6+.56*Math.sin(t),.81+.15*Math.sin(2*t),18+.35*Math.sin(t*2.1))
   root.position.lerp(nose,on)
   root.position.y+=Math.sin(Math.PI*on)*(.53+.043*Math.sin(age*14))
   root.position.x+=.19*Math.sin(2*Math.PI*on)
   root.rotation.y=pet.actor.rotation.y+Math.PI+.53+.21*Math.sin(3*t)
   root.rotation.x=.1*(1-rest)
   root.scale.setScalar(1.1-.36*rest)
   for(const {wing,d,fore} of wings){
    const fast=.57+.52*Math.sin((slow?9:31)*t+(fore?0:.39))
    wing.rotation.z=d*(fast*(1-rest)+rest*(.66+.33*Math.sin(age*4)+(fore?.09:0)))
   }
   return nose
 }
}
