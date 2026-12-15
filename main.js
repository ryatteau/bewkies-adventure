import {load} from './view.js'
import {ui} from './hud.js'
import {Adventure} from './game.js'
import {Input} from './input.js'
import {Saves} from './store.js'
import {Music} from './music.js'
const canvas=document.querySelector('#view'),ctx=canvas.getContext('2d',{alpha:false}),loading=document.querySelector('#loading')
function fail(e){loading.style.display='grid';loading.textContent='Please check your connection and reload. Use an up-to-date Chrome or Edge with WebGL 2 enabled. Your saved adventure is safe.';console.error(e)}
try{
 if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL 2 unavailable')
 let db
 try{db=localStorage}catch{}
 const sound=new Music(),g=new Adventure(new Saves(db),k=>sound.fx(k),k=>sound.speak(k)),input=new Input(g,()=>sound.open())
 sound.g=g
 if(!g.s.started)g.pref.motion=matchMedia('(prefers-reduced-motion:reduce)').matches
 if(!window.DecompressionStream)throw Error('Update browser')
 const view=await load()
 input.bind(canvas)
 if(matchMedia('(pointer:coarse)').matches)g.device='touch'
 function resize(){
  let k=Math.min(1.8,Math.sqrt(1550000/(innerWidth*innerHeight)),Math.max(devicePixelRatio,.95))
  canvas.width=Math.round(innerWidth*k);canvas.height=Math.round(innerHeight*k)
  g.H=Math.max(675,Math.min(1230,605*canvas.height/canvas.width));g.W=g.H*canvas.width/canvas.height
 }
 resize();addEventListener('resize',resize)
 let last=0,raf,previous='',hidden=false
 function draw(dt=1/60){
  ctx.setTransform(1,0,0,1,0,0);view.draw(ctx,g,dt)
  ctx.setTransform(canvas.width/g.W,0,0,canvas.height/g.H,0,0)
  ui(ctx,g,view,input,sound)
  const line=g.mode+' '+(g.inPlay?g.goal?.text||'Explore':g.buttons[g.focus]?.a||'')
  if(line!==previous){document.querySelector('#announce').textContent=line;previous=line}
 }
 function frame(now){
  try{
   let dt=last?Math.min(.099,(now-last)*.001):0;last=now
   let pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')
   input.tick(dt,pad);sound.tick(g,input.active)
   if(input.active||!hidden)draw(dt)
   hidden=!input.active;raf=requestAnimationFrame(frame)
  }catch(e){fail(e)}
 }
 view.w.ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();g.save();input.blur();cancelAnimationFrame(raf);loading.textContent='Resting for a moment…';loading.style.display='grid'})
 view.w.ren.domElement.addEventListener('webglcontextrestored',()=>location.reload())
 addEventListener('pagehide',()=>g.save())
 loading.style.display='none';frame(performance.now())
}catch(e){fail(e)}
