import {homeSpots,byId} from './rescueTrail.js'

// East is left when facing increasing Z. Lay the long trail across the page.
export function pictureMap(g,box,btn,close){
 const home=g.home
 const stops=home?homeSpots.map(([,label,x,z],i)=>[label,x,z,['🧣','🎾','🪽','📚','🐾'][i]]):
 [['Lodge',6.6,5.65,'🏡'],['Lookout',-6,14,'🌲'],['Camp',-4.75,24.4,'⛺'],['Creek',0,31,'🌉'],
 ['Canoe',5,39.35,'🛶'],['Hollow',-6,45,'🪵'],['Meadow',5,54,'🌼'],['Clearing',0,64,'🐕'],['Big rock',3.16,48.65,'🪨']]
 const c=document.createElement('canvas'),p=c.getContext('2d')
 c.width=920;c.height=406;c.style.cssText='width:100%;border-radius:20px;cursor:pointer'
 c.setAttribute('aria-label','Gold ring marks your clue. Blue dot marks you.')
 box.append(c)
 const loc=(x,z)=>home?[460-x*80,203-(z+23)*42]:[48+z*12.35,204-x*16]
 p.fillStyle='#a4c876';p.fillRect(0,0,920,406)
 p.fillStyle='#7eae67'
 for(let j=0;j<70;j++){
  p.beginPath();p.arc((j*163)%920,(j*79)%406,13+j%19,0,7);p.fill()
 }
 function path(points,width,color){
  p.lineWidth=width;p.strokeStyle=color;p.lineJoin=p.lineCap='round';p.beginPath()
  for(const v of points)p.lineTo(...loc(...v))
  p.stroke()
 }
 if(!home){
  path([[14,34],[2,34.5],[-14,34]],62,'#51b3cb')
  path([[0,1],[0,5],[-6,14],[0,21],[5,26],[0,32],[0,38],[-6,46],[5,54],[0,64]],23,'#ffe3a2')
  path([[0,31],[0,38]],28,'#ab7149')
 }else path([[-4,-21],[-4,-26],[4,-26],[4,-21],[-4,-21]],26,'#ffe3a2')
 function dot(x,y,r,fill,border='#123c42'){
  p.beginPath();p.arc(x,y,r,0,7);p.fillStyle=fill;p.fill();p.strokeStyle=border;p.lineWidth=5;p.stroke()
 }
 const links=[]
 if(!home&&g.goal)btn('🐾 '+g.goal.label,()=>{close();g.walk()},true)
 stops.forEach(([label,x,z,icon],i)=>{
  const [u,v]=loc(x,z),locked=!home&&z>37&&g.s.index<=byId.cross
  dot(u,v,35,locked?'#eadac1':'#fff3cf')
  p.textAlign='center';p.font='42px "Segoe UI Emoji"';p.fillStyle='#153f44';p.fillText(locked?'🔒':icon,u,v+14)
  p.font='900 25px Nunito';p.fillText(i+1,u,v-43)
  const go=()=>{
   close()
   if(locked){g.note(g.step?.id==='cross'?'Select Cross together at the bridge.':'Repair the bridge to reach the far bank.');return}
   g.walk({x,z},label==='Camp'?.32:.68)
  }
  links.push({u,v,go})
  btn((i+1)+' · '+label+(locked?' 🔒':''),go)
 })
 if(!home&&g.goal)dot(...loc(g.goal.x,g.goal.z),40,'transparent','#ffb400')
 dot(...loc(g.p.x,g.p.z),13,'#1478dd','white')
 c.onclick=e=>{
  const b=c.getBoundingClientRect()
  links.find(({u,v})=>Math.hypot(u-(e.clientX-b.left)*920/b.width,v-(e.clientY-b.top)*406/b.height)<43)?.go()
 }
}
