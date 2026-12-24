import {launchFlight,reviewPet} from './goldPlay.js'
import {subtitle} from './moments.js'
import {readerUI} from './book.js'
import {load} from './view.js'
import {ui} from './hud.js'
import {Adventure} from './game.js'
import {firstHome,directPlay,restartReminder} from './stories.js'
import {Input,options} from './input.js'
import {Saves} from './store.js'
import {Music} from './music.js'
import {connectJukebox} from './jukebox.js'
const canvas=document.querySelector('#view'),ctx=canvas.getContext('2d',{alpha:false}),loading=document.querySelector('#loading')
function fail(e){loading.style.display='grid';loading.textContent='Please check your connection and reload. Use an up-to-date Chrome or Edge with WebGL 2 enabled. Your saved adventure is safe.';console.error(e)}
try{
 if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL 2 unavailable')
 let db
 try{db=localStorage}catch{}
 const sound=new Music(),g=new Adventure(new Saves(db),k=>sound.fx(k),(k,repeat)=>sound.speak(k,repeat)),input=new Input(g,()=>sound.open())
 sound.g=g
 connectJukebox(g)
 if(!g.s.started)g.pref.motion=matchMedia('(prefers-reduced-motion:reduce)').matches
 if(!window.DecompressionStream)throw Error('Update browser')
 const view=await load(),renderReader=readerUI(input,view)
 addEventListener('pageshow',()=>{g.openingRescue=false})
 input.bind(canvas)
 addEventListener('blur',()=>restartReminder(false))
 try{g.secondStarted=!!JSON.parse(db.getItem('bewkie.rescue.v1'))?.started}catch{}
 const homeScreen=firstHome(g,input,options)
 if(directPlay())input.send('go')
 if(matchMedia('(pointer:coarse)').matches)g.device='touch'
 function resize(){
  let k=Math.min(1.8,Math.sqrt(1550000/(innerWidth*innerHeight)),Math.max(devicePixelRatio,.95))
  canvas.width=Math.round(innerWidth*k);canvas.height=Math.round(innerHeight*k)
  g.H=Math.max(675,Math.min(1230,605*canvas.height/canvas.width));g.W=g.H*canvas.width/canvas.height
 }
 resize();addEventListener('resize',resize)
 let last=0,raf,previous='',hidden=false
 function draw(dt=1/60){
  homeScreen()
  const reading=renderReader(g)
  if(g.mode==='reader'){
   if(reading!==previous){document.querySelector('#announce').textContent=reading;previous=reading}
   return
  }
  ctx.setTransform(1,0,0,1,0,0);view.draw(ctx,g,dt)
  ctx.setTransform(canvas.width/g.W,0,0,canvas.height/g.H,0,0)
  ui(ctx,g,view,input,sound)
  const line=g.mode+' '+(g.rally?g.rally.phase+' '+(g.buttons[g.focus]?.label||''):g.crossing?g.crossing.goal:g.mode==='film'?subtitle(g.scene,g.show.t)+' • R to replay, Enter to skip':g.ride?g.ride.phase==='sway'?'Paw to hop off, skill to swing higher':'Playing on the tire':g.tireReady?'Paw to jump through, skill to swing':g.inPlay?(g.taskText()||'Explore')+' '+(g.target()?.text||''):g.buttons[g.focus]?.label||g.buttons[g.focus]?.a||'')
  if(line!==previous){document.querySelector('#announce').textContent=line;previous=line}
 }
 let flying=false
 g.fly=(map,i=g.s.pet)=>{
  if(flying||g.show||g.ride)return
  g.arcade.unlock('gold');flying=true;input.clear();sound.tick(g,false)
  launchFlight(view.models,i,{...g.pref,less:g.pref.motion},g.mode==='doghouse'?'Doghouse games':map?'Back to adventure':'Back to the treehouse',()=>{
   input.wake();flying=false;g.resetCamera=true
  })
 }
 if(new URL(location.href).searchParams.has('doghouse')&&g.s.started){
  history.replaceState(null,'',location.pathname);g.page('doghouse');g.face()
 }
 if(reviewPet()!=null)g.fly(true,reviewPet())
 function frame(now){
  try{
   let dt=last?Math.min(.099,(now-last)*.001):0;last=now
   if(flying){raf=requestAnimationFrame(frame);return}
   let pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')
   input.tick(dt,pad);sound.tick(g,input.active)
   if(input.active||!hidden)draw(dt)
   hidden=!input.active;raf=requestAnimationFrame(frame)
  }catch(e){fail(e)}
 }
 view.w.ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();g.save();input.blur();cancelAnimationFrame(raf);loading.textContent='Resting for a moment…';loading.style.display='grid'})
 view.w.ren.domElement.addEventListener('webglcontextrestored',()=>location.reload())
 // Keep the render target across back/forward cache suspension.
 addEventListener('pagehide',e=>{if(!e.persisted){cancelAnimationFrame(raf);view.disposeMirror()}})
 addEventListener('pagehide',()=>{if(!g.openingRescue&&(g.mode!=='title'||g.s.started))g.save()})
 loading.style.display='none';frame(performance.now())
}catch(e){fail(e)}
