import {levels} from './soundscape.js'

const volume={'Flying-Friend':.48,Excitement:.38,Surprise:.47,Frustration:.29,Caught:.56}
// The swept catch test in goldRun uses 1.64 metres. Only the simulation can award a catch.
const near=2.5*1.64,far=3.5*1.64

export function flightCalls(pref){
 const buffers=new Map(),requests=new AbortController()
 let ctx,active,fading,disposed=false,run
 // Fetch only while visiting the activity. Decoding never initiates playback.
 const files=Object.keys(volume).map(async name=>{
   try{
     const res=await fetch('./assets/flight-4f82/Bewkie-'+name+'.mp3',{signal:requests.signal})
     if(res.ok)return {name,data:await res.arrayBuffer()}
   }catch{}
 })
 function warm(context){
   if(ctx||!context||disposed)return
   ctx=context
   for(const file of files)file.then(async item=>{
     if(!item||disposed)return
     const buffer=await ctx.decodeAudioData(item.data)
     if(!disposed)buffers.set(item.name,buffer)
   }).catch(()=>{})
 }
 function stop(fade=0){
   if(!fade&&fading){
     fading.gain.gain.cancelScheduledValues?.(ctx.currentTime)
     fading.gain.gain.value=0
     fading.source.stop(ctx.currentTime)
     fading=null
   }
   if(!active)return
   const {source,gain}=active
   if(fade)fading=active
   active=null
   const t=ctx.currentTime
   if(fade){
     gain.gain.setValueAtTime(gain.gain.value,t)
     gain.gain.linearRampToValueAtTime(0,t+fade)
   }else gain.gain.value=0
   source.stop(t+fade)
 }
 function reset(){
   stop()
   run={hits:0,previous:Infinity,last:-Infinity,nearAt:-Infinity,squeaks:0,armed:false,
     greeted:false,pouted:false,won:false}
 }
 function ready(){
   return !disposed&&ctx?.state==='running'&&!pref.quiet&&levels.effects>0
 }
 function step(f){
   if(disposed||!run)return
   if(!ready())stop()
   if(run.won)return
   const r=run,t=f.t,p=f.relative(),distance=Math.hypot(p.x,p.y,p.d)
   const entry=r.armed&&distance<=near
   if(distance>far||!r.seen&&distance>near)r.armed=true
   if(entry)r.armed=false
   r.seen=true
   const boost=f.hits>r.hits&&f.boost>0
   const gaining=distance<r.previous
   if(boost)r.previous=distance
   r.hits=f.hits
   const hello=!r.greeted&&t>=.4
   if(hello||boost||entry)r.greeted=true
   let name,delay=0
   if(f.won){
     r.won=true
     name='Caught'
     if(active){delay=.03;stop(delay)}
   }else{
     if(t-r.last<2.5||active)return
     if(entry&&r.squeaks<2&&t-r.nearAt>=5)name='Surprise'
     else if(boost&&f.hits===1)name='Excitement'
     else if(boost&&f.hits>=2&&gaining&&!r.pouted)name='Frustration'
     else if(hello&&t<1&&!entry&&!boost)name='Flying-Friend'
   }
   if(!name||!ready()||!buffers.has(name))return
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffers.get(name)
   gain.gain.value=volume[name]*levels.effects
   source.connect(gain);gain.connect(ctx.destination)
   active={source,gain}
   source.onended=()=>{
     if(active?.source===source)active=null
     if(fading?.source===source)fading=null
     source.disconnect();gain.disconnect()
   }
   source.start(ctx.currentTime+delay)
   r.last=t
   if(name==='Surprise'){r.squeaks++;r.nearAt=t}
   if(name==='Frustration')r.pouted=true
   return name
 }
 function dispose(){disposed=true;stop();requests.abort();buffers.clear()}
 return {warm,reset,step,stop,dispose,get playing(){return !!active}}
}
