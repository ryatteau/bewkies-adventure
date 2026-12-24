import {places} from './placesAudio.js'
import {paws,react} from './pawAudio.js'

// Levels belong to this browser, independent of both checkpoint formats.
const key='bewkie.mix.v1'
export const levels={voice:1,effects:1,ambience:1,music:1}
export const labels={voice:'Voice',effects:'Effects',ambience:'Nature',music:'Music'}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 for(const k in levels)if([0,.25,.5,.75,1].includes(saved?.[k]))levels[k]=saved[k]
}catch{}
export function cycle(k){
 if(!Object.hasOwn(levels,k))return
 levels[k]=levels[k]?levels[k]-.25:1
 try{localStorage.setItem(key,JSON.stringify(levels))}catch{}
}
export function enableAudio(open,quiet){
 if(typeof document==='undefined')return ()=>{}
 let button
 function unlock(){
   if(quiet())return
   open()
 }
 addEventListener('pointerdown',unlock,true)
 addEventListener('keydown',unlock,true)
 return ctx=>{
   const needed=!quiet()&&!document.hidden&&window.AudioContext&&(ctx?ctx.state==='suspended':navigator.getGamepads?.().some(p=>p?.connected))
   if(needed&&!button){
     button=document.createElement('button')
     button.textContent='Enable sound'
     button.style='position:fixed;z-index:99999;bottom:13%;left:50%;transform:translateX(-50%);border:2px solid #ffca54;border-radius:24px;background:#123742;color:white;font:bold 16px system-ui;padding:10px 17px'
     button.onclick=unlock
     document.body.append(button)
   }
   if(button)button.hidden=!needed
 }
}

export function soundscape(ctx,g,second){
 const walk=paws(),world=places()
 const pref=()=>second?g.s:g.pref
 const master=ctx.createGain(),limit=ctx.createDynamicsCompressor()
 limit.threshold.value=-7;limit.ratio.value=10;limit.knee.value=5;limit.attack.value=.003
 master.gain.value=0;master.connect(limit).connect(ctx.destination)
 const buses={},cache=new Map(),loops=new Map(),shots=new Set(),recent=new Map()
 for(const k of ['effects','music','ambience','voice']){
   const b=buses[k]=ctx.createGain();b.gain.value=levels[k];b.connect(master)
 }
 let player,yaw=0,last,serial=0,active=true,cut,ft=0,act,at=0,room,stone,count=0,peak=0,bytes=0,duck=0,zone,focus
 const now=()=>ctx.currentTime
 const targets=new WeakMap()
 function smooth(param,value,s=.045){
   if(targets.get(param)===value)return
   targets.set(param,value)
   param.setTargetAtTime(value,now(),s)
 }
 function load(id){
   if(!cache.has(id)){
     const url=id.startsWith('pet-')?'./assets/'+id+'.mp3':'./assets/sound-b7d2/'+id+'.mp3'
     cache.set(id,fetch(url).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()})
     .then(b=>ctx.decodeAudioData(b)).then(b=>{bytes+=b.length*b.numberOfChannels*4;return b}).catch(()=>null))
   }
   return cache.get(id)
 }
 const preload=(...ids)=>ids.forEach(load)
 preload('click','tap','page','paws/gravel1','paws/gravel2','paws/gravel3',second?'pet-sniff':'ball')
 if(!second)preload('paws/scurry','paws/grass1','paws/grass2')
 function position(o){
   if(!player||!Number.isFinite(o.x)||!Number.isFinite(o.z))return [o.gain,0]
   const eye=o.group==='puppy'&&mix.listener||player
   const dx=o.x-eye.x,dz=o.z-eye.z,d=Math.hypot(dx,dz)
   return [o.gain/(1+.22*Math.max(0,d-1)),-.79*Math.sin(Math.atan2(dx,dz)-(eye===player?yaw:eye.yaw))*Math.min(1,d)]
 }
 function apply(v){
   const [gain,pan]=position(v.o)
   if(!v.src)return
   const fade=v.loop?.14:.012
   if(v.volume!==gain){smooth(v.level.gain,gain,fade);v.volume=gain}
   if(v.pan&&pan!==v.lastPan){smooth(v.pan.pan,pan,.06);v.lastPan=pan}
   if(v.rate!==v.o.rate){smooth(v.src.playbackRate,v.o.rate,.08);v.rate=v.o.rate}
 }
 function end(v,fade=.014){
   if(v.ended)return
   v.ended=true
   if(v.loop)loops.delete(v.id);else shots.delete(v)
   if(v.src){smooth(v.level.gain,0,fade);v.src.stop(now()+fade*4)}
 }
 function stop(group){
   for(const v of shots)if(!group||v.o.group===group)end(v)
 }
 function start(id,o,loop){
   const v={id,o,loop,stamp:serial,born:now()}
   if(loop)loops.set(id,v);else shots.add(v)
   peak=Math.max(peak,loops.size+shots.size)
   load(id).then(buffer=>{
     if(v.ended)return
     if(!buffer||!active||pref().quiet||!loop&&now()-v.born>.22){
       if(loop&&!buffer){v.failed=true;return}
       end(v);return
     }
     const src=v.src=ctx.createBufferSource(),level=v.level=ctx.createGain()
     src.buffer=buffer;src.loop=loop;src.playbackRate.value=v.o.rate
     level.gain.value=loop?0:position(v.o)[0]
     if(Number.isFinite(v.o.x)&&ctx.createStereoPanner){
       v.pan=ctx.createStereoPanner();v.pan.pan.value=position(v.o)[1]
       src.connect(v.pan).connect(level)
     }else src.connect(level)
     level.connect(buses[v.o.bus])
     src.onended=()=>{shots.delete(v);src.disconnect();level.disconnect();v.pan?.disconnect()}
     apply(v);src.start();count++
   })
 }
 function play(id,options={}){
   if(!active||pref().quiet||ctx.state!=='running')return
   const o={bus:'effects',group:'scene',priority:3,rate:1,gain:.23,...options}
   if(now()-(recent.get(id)??-1)<(o.gap??.062))return
   if(shots.size>=10){
     let weakest
     for(const v of shots)if(!weakest||v.o.priority<weakest.o.priority)weakest=v
     if(weakest.o.priority>o.priority)return
     end(weakest)
   }
   recent.set(id,now());start(id,o,false)
 }
 function bed(id,options){
   const o={bus:'ambience',rate:1,...options}
   const v=loops.get(id)
   if(!v){if(loops.size<7)start(id,o,true);return}
   v.o=o;v.stamp=serial;apply(v)
 }
 function hush(){
   active=false;targets.delete(master.gain);master.gain.cancelScheduledValues(now());master.gain.value=0
   stop();for(const v of loops.values())end(v)
 }
 addEventListener('pagehide',hush)
 addEventListener('blur',hush)
 function frame(on,speech=false){
   const t=now(),dt=Math.min(.12,Math.max(0,t-(last??t)));last=t
   const p=pref(),shot=second?g.film:g.show
   const mode=second?g.panel:g.mode
   const live=g.rally?.phase==='drive'||g.mode==='play'&&!g.panel||!!shot&&!g.panel&&g.mode==='film'
   const a=second?g.act:null
   const area=g.cabin||g.rocks||g.river||g.rally||g.home||false
   if(cut!==shot||shot?.t<ft||area!==zone){
     for(const k of ['film','nature','scurry','lead','puppy','feet','rope'])stop(k)
     cut=shot;ft=0;zone=area
   }
   if(a!==act){act=a;at=0}
   if(!on||p.quiet||document.hidden||g.rally?.paused||ctx.state!=='running'){
     if(active)hush()
     at=a?.t||0;ft=shot?.t||0;return
   }
   active=true;serial++
   player=second?g.p:g.lead;yaw=g.yaw||0
   smooth(master.gain,.89,.018)
   if(!second){
     if(live&&player&&Math.hypot(player.x-12,player.z-24)<6)preload('vacuum')
   }
   const tv=g.cabin?.phase==='watch'
   const clue=a?.id==='whimper'||shot?.id===7&&shot.t<2.1
   if(clue)duck=t+.28
   for(const k in buses){
     const scale=k==='voice'?1:tv?.08:speech?k==='effects'?.49:.21:t<duck&&k!=='effects'?.12:1
     smooth(buses[k].gain,levels[k]*scale,clue?.045:.11)
   }
   if(g.rally&&g.rally.phase!=='drive')preload('drive','roll')
   if(!live){
     if(focus!==mode){for(const v of shots)if(v.o.group!=='ui')end(v)}
     for(const v of loops.values())end(v)
   }else{
     const id=shot?.id
     if(!second&&id==='robot'){
       const a=Math.PI*shot.t/4-.94
       const power=Math.max(0,Math.min(1,shot.t/.42,(8-shot.t)/.46))
       bed('vacuum',{bus:'effects',gain:.27*power,rate:.68+power*(.29+.045*Math.cos(2*a)),
         x:10.87+1.18*Math.sin(a),z:23.88+.61*Math.cos(a)})
     }
     if(!second&&g.s.flags.squeak)preload('paws/rope1','paws/rope2','paws/landing')
     if(second&&g.step?.id==='whimper'||id===7)preload('paws/answer','paws/'+['bewkie','kiki','chester','draco'][g.pet])
     if(second&&(g.stage>=6||id===8))preload('paws/reunion','places/reunion')
     if(g.rally?.phase==='drive'){
       const speed=Math.min(1,Math.abs(g.rally.cars[0].speed)/12)
       if(speed>.015){
         bed('drive',{gain:.053*speed,rate:.53+.72*speed,bus:'effects'})
         bed('roll',{gain:.076*speed,rate:.72+.58*speed,bus:'effects'})
       }
     }
     walk(g,second,dt,mix);world(g,second,dt,mix)
     if(second){
       const crossed=u=>at<u&&a?.t>=u
       const beat=u=>ft<u&&shot?.t>=u
       const reveal=a?.id==='whimper'
       if(reveal&&crossed(.26)||id===7&&beat(1)){
         play('paws/answer',{gain:.47,priority:10,group:'puppy',x:id===7?4.5:5.39,z:id===7?56.19:55})
       }
       if(reveal&&crossed(.8)||id===7&&beat(1.65))react(g.pet,mix)
       if(a?.id==='family'&&crossed(.26)||id===8&&beat(2.29)||id===7&&beat(5.24))play('paws/reunion',{gain:.35,group:'puppy'})
       if(id===8&&beat(2.65))play('places/reunion',{bus:'music',gain:.26,priority:6,group:'film'})
       if(g.cabin?.phase!==room){
         if(room==null||!g.cabin)play('latch',{gain:.18})
         else if(['sit','rise'].includes(g.cabin.phase))play('sofa',{gain:.25})
         room=g.cabin?.phase
       }
       const r=g.rocks?.game
       if(r){
         if(r.phase==='spill'&&stone?.phase!=='spill')play('spill',{gain:.29})
         if(r.phase==='hold'&&stone?.phase!=='hold')play('tap')
         if(r.phase==='hold'&&Math.abs(r.held.x-stone?.x)>.001)play('scrape',{gap:.87,gain:.085})
         if(r.layers.length>stone?.layers)play('set',{gain:.31})
         stone={phase:r.phase,layers:r.layers.length,x:r.held?.x}
       }else stone=null
     }
     for(const v of shots)if(v.pan)apply(v)
     for(const v of loops.values())if(v.stamp!==serial)end(v,.11)
   }
   focus=mode;ft=shot?.t||0;at=a?.t||0
 }
 const mix={play,bed,stop,preload,frame,hush,buses,stats:()=>({loops:loops.size,shots:shots.size,count,peak,bytes})}
 return mix
}
