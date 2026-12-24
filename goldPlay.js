import {flightCalls} from './flightCalls.js'
import {levels} from './soundscape.js'
import {Flight,clamp,flightCourse} from './goldRun.js'
import {goldView} from './goldView.js'
import {pipLines} from './pip.js'
const key='bewkie.goldRingChase.v1'
export function scoreFlight(rows,f){
 const j=f.course.number-1,old=rows[j],ms=Math.round(f.t*1000)
 rows[j]={
  wins:(old?.wins??0)+1,points:Math.max(f.points,old?.points??0),
  rings:Math.max(f.hits,old?.rings??0),streak:Math.max(f.best,old?.streak??0),
  ms:Math.min(ms,old?.ms??Infinity),bumps:Math.min(f.bumps,old?.bumps??Infinity)
 }
 return !!old&&f.points>old.points
}
export function reviewPet(){
 const n=new URLSearchParams(location.search).get('flight')
 if(['127.0.0.1','localhost'].includes(location.hostname)&&/^[0-3]$/.test(n))return Number(n)
}
export function launchFlight(models,i,pref,back,exit){
 const host=document.createElement('div')
 host.id='goldFlight'
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{position:fixed;inset:0;z-index:2147483646;background:#91d2ed;touch-action:none;color:#fff6d8;text-align:center;font:900 18px Nunito,system-ui;user-select:none}
 canvas{width:100%;height:100%;position:absolute;inset:0;object-fit:contain}

 header,footer,nav{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw}
 header{top:3%;padding:9px 18px;background:#103942ed;border-radius:22px;max-width:65vw}
 small{display:block;letter-spacing:2px;color:#ffc846;font-size:.75em;text-transform:uppercase}
 footer{max-height:42vh;overflow:auto;padding:4px;bottom:4%;display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
 nav{max-height:94vh;overflow:auto;top:50%;background:#fff1ce;color:#103942;padding:24px 16px;box-sizing:border-box;border:4px solid ivory;border-radius:28px;transform:translate(-50%,-50%);box-shadow:0 8px #ba7237}
 h1{margin:0 0 18px;font:38px Lilita,system-ui}
 button{font:inherit;border:2px solid #fff4cb;border-radius:40px;background:#12565c;color:ivory;padding:.55em 1em;box-shadow:0 4px #123740;cursor:pointer}
 button[data-icon]:before{content:attr(data-icon);margin-right:.42em}
 nav p{margin:8px 0}nav button{display:block;margin:10px auto;width:100%}
 button.on,button:hover{background:#ffcd56;color:#352819;outline:3px solid #103942}
 aside{position:absolute;top:3%;right:2%;display:grid;gap:12px}
 aside button{padding:.4em .6em}
 section{width:clamp(92px,21vmin,150px);aspect-ratio:1;border-radius:50%;border:3px solid ivory;background:#153f4477;position:absolute;bottom:5%;left:4%;touch-action:none}
 i{display:block;position:absolute;width:39%;height:39%;left:30.5%;top:30.5%;border-radius:50%;background:#ffcc56;border:2px solid ivory}
 [hidden]{display:none!important}
 @media(max-width:650px),(max-height:480px){:host{font-size:15px}button{padding:.48em .78em}header{max-width:56vw}footer{gap:8px}}
 </style><canvas></canvas><header aria-live="polite"></header><section><i></i></section><aside><button aria-label="Pause">Ⅱ</button><button aria-label="Hint">💡</button></aside><footer></footer><nav hidden></nav>`
 const el=s=>root.querySelector(s),canvas=el('canvas'),header=el('header'),foot=el('footer'),nav=el('nav'),stick=el('section')
 if(pref.large)host.style.fontSize='21px'
 const renderer=goldView(canvas,models,i,pref)
 const abort=new AbortController(),keys=new Set()
 const listen=(type,fn)=>window.addEventListener(type,fn,{capture:true,signal:abort.signal})
 let aim,f,mode='intro',age=0,paused=false,done=false,buttons=[],selected=0,last=performance.now(),previous=[],connected=false,neutral=false,tx=0,ty=0,prize,ctx,wind,music=0,muted=false
 try{prize=JSON.parse(localStorage.getItem(key))}catch{muted=true}
 const records=Array.isArray(prize?.records)&&prize.records.every(r=>r&&
   ['wins','points','rings','streak','ms','bumps'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0))?prize.records:[]
 f=new Flight(records.length+1)
 let recordLevel=records.length,newBest=false
 function note(hz,len=.2,level=.055,bus=levels.effects){
  if(pref.quiet||!ctx||paused||!bus)return
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type='triangle';osc.frequency.value=hz
  gain.gain.setValueAtTime(Math.max(.0001,level*bus),ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+len)
  osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+len)
 }
 function wake(){
  if(pref.quiet)return
  if(!ctx){
   if(!window.AudioContext)return
   try{ctx=new AudioContext()}catch{return}
   calls.warm(ctx)
   const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),a=b.getChannelData(0)
   for(let j=1;j<a.length;j++)a[j]=a[j-1]*.94+(Math.random()-.5)*.15
   const source=ctx.createBufferSource();source.buffer=b;source.loop=true;wind=ctx.createGain();wind.gain.value=0
   source.connect(wind).connect(ctx.destination);source.start()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 const calls=flightCalls(pref),voice=new Audio()
 let catchLine=false
 function say(text){
  if(pref.quiet||pref.voice===false||!levels.voice)return
  voice.volume=levels.voice
  voice.src='./assets/pip-'+pipLines.indexOf(text)+'.mp3'
  voice.play().catch(()=>{})
 }
 function quit(){
  done=true;calls.dispose();voice.pause();abort.abort();ctx?.close();renderer.dispose();host.remove();exit()
 }
 function go(next,level=f.course.number){
  mode=next;age=0;paused=false
  if(next==='fly'){calls.reset();voice.pause();wake();f=new Flight(level);music=0;note(440)}
  if(next==='end'){if(!catchLine)say(pipLines[1]);note(1046,.78)}
  else catchLine=false
  menu()
 }
 function focus(n){
  if(!buttons.length)return
  selected=(n+buttons.length)%buttons.length
  buttons.forEach((b,j)=>b.classList.toggle('on',j===selected))
  buttons[selected].scrollIntoView({block:'nearest'})
 }
 function menu(){
  keys.clear();aim=null;neutral=false;tx=ty=0;el('i').style.transform=''
  nav.replaceChildren();foot.replaceChildren();buttons=[]
  const overlay=paused||mode==='scores'
  nav.hidden=!overlay;foot.hidden=overlay
  header.hidden=overlay
  const playing=mode==='fly'&&!paused
  stick.hidden=!playing;el('aside').hidden=!playing
  const add=(name,fn)=>{
   const b=document.createElement('button')
   const icon=({'My scores':'🏆','Earlier':'◀','Later':'▶','Next level':'✨','Keep flying':'▶️','Start over':'🔄','Fly again':'🪁','Replay ending':'🎬','Skip':'⏭️'})[name]||(name.startsWith('Back')?'↩️':'')
   b.setAttribute('aria-label',name);b.textContent=name;b.onclick=fn
   if(icon)b.dataset.icon=icon
   buttons.push(b);(overlay?nav:foot).append(b)
  }
  if(paused){
   nav.innerHTML='<h1>Flight paused</h1>'
   add('Keep flying',resume);add('Start over',()=>go('fly'));add(back,quit)
  }else if(mode==='scores'){
   const r=records[recordLevel-1],total=records.reduce((n,row)=>n+row.wins,0)
   const line=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;nav.append(el)}
   line('h1',flightCourse(recordLevel).name)
   line('p','Level '+recordLevel+' · '+total+(total===1?' catch':' catches')+' overall')
   line('p','🏆 '+r.points+' pts · '+r.wins+(r.wins===1?' win':' wins'))
   line('p','Most rings '+r.rings+' · Fastest '+(r.ms/1000).toFixed(1)+' s')
   line('p','Best streak '+r.streak+' · Fewest bumps '+r.bumps)
   add('Fly again',()=>go('fly',recordLevel))
   if(recordLevel>1)add('Earlier',()=>{recordLevel--;menu()})
   if(recordLevel<records.length)add('Later',()=>{recordLevel++;menu()})
   add('Back',()=>go(f.won?'won':'intro'))
  }else if(mode==='intro'||mode==='won'){
   if(mode==='won')add('Next level',()=>go('fly',f.course.number+1))
   add(mode==='won'?'Fly again':'🐾  Fly!',()=>go('fly'))
   if(records.length)add('My scores',()=>{voice.pause();recordLevel=f.won?f.course.number:records.length;go('scores')})
   if(mode==='won')add('Replay ending',()=>go('end'))
   if(prize?.wing)add('🏅 Gold wing',()=>{voice.pause();go('picture');showPortrait()})
   add(back,quit)
  }else if(mode==='end')add('Skip',()=>go('won'))
  else if(mode==='picture')add('Back',()=>go(f.won?'won':'intro'))
  focus(0)
 }
 function pause(){
  catchLine=false;calls.stop();voice.pause()
  if(!paused&&mode!=='picture'&&mode!=='scores'){paused=true;ctx?.suspend();menu()}
 }
 function resume(){if(tx||ty||keys.size||!neutral)return;paused=false;wake();menu()}
 function hint(){f.guide=7;note(784)}
 el('aside button').onclick=pause;el('aside button:last-child').onclick=hint
 function action(a){
  if(mode==='scores'&&(a==='pause'||a==='back')){go(f.won?'won':'intro');return}
  if(a==='pause'){if(paused)resume();else pause();return}
  if(a==='back'){if(paused)resume();else if(mode==='fly')pause();else if(mode==='end')go('won');else if(mode==='picture')buttons[0].click();else quit();return}
  if(a==='ok')buttons[selected]?.click()
  if(!buttons.length){if(a==='hint')hint();return}
  if(a==='next'||a==='prev')focus(selected+(a==='next'?1:-1))
 }
 const bindings={ArrowUp:'prev',ArrowLeft:'prev',ArrowRight:'next',ArrowDown:'next',KeyW:'prev',KeyA:'prev',KeyD:'next',KeyS:'next',Escape:'pause',KeyQ:'back',KeyH:'hint',KeyE:'ok',Enter:'ok',Space:'ok'}
 listen('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  e.stopImmediatePropagation();e.preventDefault()
  if(e.repeat)return
  const a=bindings[e.code]
  if(a==='prev'||a==='next')keys.add(e.code)
  if(a)action(a)
 })
 listen('keyup',e=>{keys.delete(e.code);e.stopImmediatePropagation()})
 listen('blur',e=>{if(e.target===window){e.stopImmediatePropagation();pause()}})
 listen('visibilitychange',e=>{e.stopImmediatePropagation();if(document.hidden)pause()})
 listen('gamepaddisconnected',()=>{connected=false;pause()})
 canvas.onpointerdown=e=>{
  if(!paused&&mode==='fly')aim=renderer.steer(f,2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return
  const b=stick.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=.5-(e.clientY-b.top)/b.height,d=Math.max(.32,Math.hypot(x,y))
  tx=x/d;ty=y/d;el('i').style.transform='translate('+tx*72+'%,'+(-ty*72)+'%)'
 }
 stick.onlostpointercapture=()=>{tx=ty=0;el('i').style.transform=''}
 function read(){
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')
  if(connected&&!pad)pause()
  if(!connected&&pad)neutral=false
  connected=!!pad
  const axis=n=>{const a=pad?.axes[n]||0;return Math.abs(a)<.18?0:a}
  const x=axis(0),y=-axis(1),down=j=>!!pad?.buttons[j]?.pressed
  const now=[down(pref.swap?2:0),down(1),down(9),down(12),down(13),down(14),down(15),y>.52||x<-.52,y<-.52||x>.52]
  const edge=now.findIndex((v,j)=>v&&!previous[j]);previous=now
  if(!neutral){neutral=!now.some(Boolean)&&!x&&!y;return [0,0]}
  if(edge>=0)action(['ok','back','pause',mode==='fly'&&!paused?'hint':'prev','next','prev','next','prev','next'][edge])
  const held=(a,b)=>+(keys.has(a)||keys.has(b))
  return [x+tx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),y+ty+held('KeyW','ArrowUp')-held('KeyS','ArrowDown')]
 }
 // Legacy JPEGs contain the squirrel. Recreate the portrait with current models.
 function showPortrait(){
  if(mode!=='picture')return
  const winner=[0,1,2,3].includes(prize.pet)?prize.pet:0
  renderer.draw(f,'picture',2,winner)
 }
 listen('resize',showPortrait)
 function picture(){
  newBest=scoreFlight(records,f)
  prize={...prize,wing:true,pet:i,records}
  try{localStorage.setItem(key,JSON.stringify(prize))}catch{muted=true}
 }
 function frame(now){
  const dt=clamp((now-last)/1000,0,.1);last=now
  let [x,y]=read()
  if(x||y)aim=null
  if(aim){x=aim.x-f.x;y=aim.y-f.y}
  if(done)return
  if(pref.quiet||!levels.effects)calls.stop()
  if(!paused){
   age+=dt
   if(mode==='fly'){
    const hits=f.hits,w=f.wobble
    f.update(dt,x,y)
    if(hits!==f.hits){note(784);note(1175,.4)}
    if(!w&&f.wobble)note(145)
    if(f.t>=music){note([330,392,494,587,440,494,392,294][Math.floor(music/.5)%8],.54,.023,levels.music);music+=.5}
    const reaction=calls.step(f)
    if(f.won){catchLine=reaction==='Caught';picture();go('end')}
   }
   if(catchLine&&mode==='end'&&age>=1.32){catchLine=false;say(pipLines[1])}
   if(mode==='end'&&age>7)go('won')
   if(wind){
    // Keep the ring ping clear and make room for the quieter pout under boost wind.
    const breeze=(f.boost?.32:.13)*(calls.playing?.32:1)
    wind.gain.setTargetAtTime(mode==='fly'?breeze*levels.ambience:0,ctx.currentTime,calls.playing?.035:.11)
   }
   const r=f.lead-f.d<6?f.pip:f.target,dx=r.x-f.x,dy=r.y-f.y
   const arrow=(Math.abs(dx)>.9?dx>0?' →':' ←':'')+(Math.abs(dy)>.85?dy>0?' ↑':' ↓':'')
   const text=mode==='fly'?(f.flash?'✦  Boost!':f.wobble?'Shake it off!':f.t<3?'Steer through the gold rings!':'Pikachu  ·  '+Math.max(0,Math.round(f.lead-f.d))+' m'+arrow):
    mode==='picture'?'★  Gold wing  ★':mode==='end'?age<3&&pref.captions!==false?pipLines[1]:'A perfect landing!':mode==='won'?(muted?'Temporary play · ':newBest?'New best! · ':'★ ')+f.points+' pts · '+f.hits+' rings · '+f.t.toFixed(1)+' s':age<3&&pref.captions!==false?pipLines[0]:'Steer · Stick, arrows, drag or tap a ring'
   const signature=mode+text+f.course.number+f.points+f.hits
   if(header.dataset.text!==signature){
    header.dataset.text=signature;header.textContent=text
    if(['intro','won','fly'].includes(mode)){
     const small=document.createElement('small')
     const label='Level '+f.course.number+' · '+f.course.name
     small.textContent=mode==='fly'?label+' · '+f.points+' pts · '+f.hits+' rings':
      mode==='intro'?'Gold Ring Chase · '+label:label+' · Best '+records[f.course.number-1].points+' pts'
     header.prepend(small)
    }
   }
   if(mode!=='picture')renderer.draw(f,mode,age)
  }
  requestAnimationFrame(frame)
 }
 menu();say(pipLines[0]);requestAnimationFrame(frame)
}
