import * as T from './vendor/three.module.min.js'
import {Batch,shade} from './scenery.js'
import {jukebox} from './solids.js'

// A tabletop record carousel behind the illuminated horseshoe of a 1940s cabinet.
export function musicCabinet(scene){
 const root=new T.Group(),b=new Batch(),bright=new Batch(),disc=new Batch()
 const {x,z}=jukebox
 root.position.set(x,0,z);scene.add(root)
 shade(scene,x,z,2.3,1.44,.72)
 const wood=0x782a1b,walnut=0x3b1817,dark=0x181c28,chrome=0xc1d7d9,brass=0xd88a32
 const cream=0xffefb4,red=0xf43225,amber=0xffb12d,mint=0x63fbea
 const crown=1.26
 function arch(r,depth,front,material){
   const s=new T.Shape()
   s.moveTo(-r,.12);s.lineTo(r,.12);s.lineTo(r,crown)
   s.absarc(0,crown,r,0,Math.PI);s.closePath()
   const mesh=new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelSize:.018,bevelThickness:.014,bevelSegments:3,curveSegments:32}),
     new T.MeshPhongMaterial({color:material,shininess:42}))
   mesh.position.z=front-depth;mesh.castShadow=true;root.add(mesh)
 }
 arch(.669,.66,.254,wood)
 arch(.62,.04,.298,walnut)
 arch(.405,.035,.328,dark)
 const lights=new T.MeshBasicMaterial({vertexColors:true})
 function trim(r,width,Z,color,glow=false){
   const m=new T.Mesh(new T.TorusGeometry(r,width,10,60,Math.PI),
     glow?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:80}))
   m.position.set(0,crown,Z);root.add(m)
   for(const d of [-1,1])(glow?bright:b).pole(color,d*r,(crown+.13)/2,Z,width*2,crown-.13)
 }
 trim(.637,.021,.296,chrome)
 trim(.572,.056,.327,amber,true)
 trim(.568,.029,.379,cream,true)
 trim(.497,.017,.358,brass)
 trim(.451,.03,.355,red,true)
 trim(.405,.015,.36,chrome)
 for(let i=0;i<=16;i++){
   const a=i*Math.PI/16,X=Math.cos(a),Y=Math.sin(a)
   b.bar(i%4?brass:chrome,[X*.414,crown+Y*.414,.39],[X*.63,crown+Y*.63,.39],i%4?.009:.032)
   if(i<16)bright.orb(i%2?mint:cream,.499*Math.cos(a+.098),crown+.499*Math.sin(a+.098),.39,.026)
 }
 // Ribbed light columns, polished collars and a stepped base.
 for(const d of [-1,1]){
   for(const y of [.21,.28,.99,1.075,1.245]){
     b.box(chrome,d*.528,y,.348,.253,.041,.16)
     b.box(walnut,d*.528,y-.025,.41,.24,.012,.026)
   }
   for(let i=0;i<13;i++)bright.orb(i%3?cream:mint,d*.495,.342+i*.048,.383,.023)
   for(const j of [-1,1])b.pole(brass,d*.571+.037*j,.638,.375,.009,.663)
 }
 for(const [y,w,h,c] of [[.046,1.46,.092,walnut],[.115,1.424,.062,chrome],[.172,1.38,.073,wood]])
   b.box(c,0,y,0,w,h,.86)
 // Brass diamond grille with a central fan ornament.
 b.box(0x472923,0,.524,.346,.736,.631,.032)
 for(const d of [-1,1])for(let j=-6;j<=6;j++){
   const h=.524+j*.101,lo=Math.max(-.36,.223-h),hi=Math.min(.36,.825-h)
   b.bar(brass,[lo*d,h+lo,.369],[hi*d,h+hi,.369],.012)
 }
 for(const d of [-1,1])for(let j=1;j<=3;j++)
   b.bar(chrome,[0,.235,.395],[d*.077*j,.75-j*.084,.395],.023)
 b.shape('ring',chrome,0,.46,.402,.24,.24,.22)
 b.orb(wood,0,.46,.404,.203,.203,.048)
 bright.orb(amber,0,.46,.439,.086,.086,.022)
 // Illuminated selection keys and paper song strips below the turntable.
 b.box(wood,0,.948,.377,.868,.235,.147)
 for(const y of [.837,1.067])b.box(chrome,0,y,.414,.88,.031,.112)
 for(let i=0;i<12;i++){
   b.box(i%3?cream:red,(i-5.5)*.064,.902,.464,.052,.065,.042)
   if(i%2===0){
     bright.box(cream,(i-5)*.064,.995,.457,.116,.067,.009)
     for(const y of [.986,1.005])b.box(wood,(i-5)*.064,y,.464,.079,.006,.005)
   }
 }
 for(const [r,c,Z] of [[.357,brass,.361],[.332,chrome,.38],[.303,dark,.397],[.111,red,.419],[.035,cream,.431]])
   disc.shape('rod',c,0,0,Z,2*r,.021,2*r,Math.PI/2)
 for(const r of [.32,.41,.5,.58])disc.shape('ring',0x424757,0,0,.407,r,r,.048)
 disc.box(cream,.042,.051,.435,.071,.016,.007)
 const record=disc.mesh();record.position.y=1.318
 b.bar(chrome,[.323,1.14,.452],[.199,1.427,.452],.029)
 b.box(cream,.188,1.43,.459,.08,.052,.031,0,0,.4)
 b.orb(brass,.323,1.14,.451,.096)
 b.box(brass,0,1.836,.399,.206,.115,.09)
 bright.orb(red,0,1.836,.452,.117,.082,.032)
 root.add(b.mesh(new T.MeshPhongMaterial({vertexColors:true,shininess:46})),bright.mesh(lights),record)
 return (g,p,t)=>{
   const playing=g.scene==='juke'
   root.visible=playing||Math.hypot(x-p.x,z-p.z)<24
   if(!root.visible)return
   const beat=playing&&!g.pref.motion?.5+.5*Math.sin(t*17.8):0
   record.rotation.z=playing?-t*3.6:0
   lights.color.setRGB(1,1-beat*.39,1-beat*.53)
 }
}

export function connectJukebox(g){
 const url='https://astromaticjukebox.com/'
 function openSite(){
   // A null handle means the browser blocked the delayed tab. Keep a
   // direct link for touch and mouse and let the next paw press retry.
   const tab=window.open('about:blank','_blank')
   if(tab){
     tab.opener=null
     tab.location.replace(url)
     clearLink()
     return
   }
   if(g.retryJukebox)return
   g.retryJukebox=openSite
   const link=document.createElement('a')
   link.href=url
   link.target='_blank'
   link.rel='noopener noreferrer'
   link.textContent='Open Astromatic Jukebox ↗'
   link.style.cssText='position:fixed;left:50%;top:25%;transform:translateX(-50%);padding:12px 18px;border:3px solid #123644;border-radius:24px;background:#ffc857;color:#123644;font:20px Lilita;white-space:nowrap;z-index:5'
   link.onclick=clearLink
   document.body.append(link)
   function check(){
     if(!link.isConnected)return
     if(!g.inPlay||g.target()?.id!=='juke')clearLink()
     else requestAnimationFrame(check)
   }
   remove=()=>link.remove()
   requestAnimationFrame(check)
 }
 let remove
 function clearLink(){
   remove?.()
   remove=null
   g.retryJukebox=null
 }
 g.onTuneFinished=openSite
}
