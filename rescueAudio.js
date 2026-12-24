import {soundscape,enableAudio} from './soundscape.js'
import {petSounds} from './petSounds.js'
const notes={
 stone:[174,0],remote:[790],gate:[660,988,1320],crash:[96,57,0],paddle:[0,157],
 found:[523,659,784],gift:[523,659,784,1047],switch:[440,660],soft:[330,294],happy:[494,659,784],jump:[330,660],
 tag:[1320,1760],chirp:[1661,2093],squeak:[900,1340,970],
 climb:[260,390,520],toss:[392,659],push:[98,82],sit:[330,392],wag:[493,659],nuzzle:[392,494,587]
}
export function audio(g){
 let animals,ctx,out,noise,mix
 const unlock=enableAudio(wake,()=>g.s.quiet)
 function wake(){
  if(!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext();out=ctx.createGain();mix=soundscape(ctx,g,true);out.connect(mix.buses.effects);animals=petSounds(ctx,out,mix)
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const data=noise.getChannelData(0)
   let v=0
   for(let i=0;i<data.length;i++)data[i]=v=v*.89+(Math.random()-.5)*.29
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function play(k,volume=.12){
  if(!ctx||g.s.quiet)return
  if(k==='whine'&&(['whimper','family'].includes(g.act?.id)||[7,8].includes(g.film?.id)))return
  if(k==='stone'){
    if(g.rocks?.game.phase!=='spill')mix.play('tap',{gain:Math.min(.21,volume*1.55),gap:.17})
    return
  }
  if(k==='page'||k==='next'||k==='confirm'||k==='remote'){
    mix.play(({page:'page',next:'click',confirm:'tap',remote:'click'})[k],{gain:k==='next'?.055:.13,gap:.13,group:'ui'})
    return
  }
  if(['rustle','splash','paddle','squeak'].includes(k)){
    mix.play(({squeak:'ball'})[k]||k,{gain:k==='paddle'?.11:.19,group:'film',gap:k==='paddle'?.34:.09})
    return
  }
  if(k==='taskZip'||k==='taskMend'){
    mix.play(k==='taskZip'?'zip':'build',{gain:.27,priority:6})
    return
  }
  if(g.act?.id==='zip'&&k==='paw'||g.act?.id==='mend'&&k==='paw')return
  if(animals(k,g.pet,volume/.12))return
  const tune=notes[k]||[0]
  tune.forEach((n,i)=>{
   const src=n?ctx.createOscillator():ctx.createBufferSource(),env=ctx.createGain(),t=ctx.currentTime+i*.135
   if(n){
    src.frequency.value=n
    if(['jump','chirp'].includes(k))src.frequency.exponentialRampToValueAtTime(n*.77,t+.16)
   }else src.buffer=noise
   const len=n?.36:['rain','splash'].includes(k)?.85:.2
   env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(volume,t+.024)
   env.gain.exponentialRampToValueAtTime(.0001,t+len)
   src.connect(env).connect(out);src.start(t);src.stop(t+len)
  })
 }
 let rush,beat=0,bar=0
 function riverAudio(on){
  if(!on){
   if(rush){rush.src.stop();rush=null;beat=bar=0}
   return
  }
  if(!rush){
   const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
   src.buffer=noise;src.loop=true;filter.type='lowpass'
   gain.gain.value=0;src.connect(filter).connect(gain).connect(mix.buses.ambience);src.start()
   rush={src,gain,filter}
  }
  const a=g.river,v=a.speed/16,t=ctx.currentTime
  rush.src.playbackRate.setTargetAtTime(.64+v*.91,t,.09)
  rush.filter.frequency.setTargetAtTime(790+v*2800+Math.sin(a.t*6)*340,t,.08)
  rush.gain.gain.setTargetAtTime(.11+v*.19,t,.1)
  if(a.t>=beat){
   const bass=[110,110,165,220,147,196,165,147]
   const src=ctx.createOscillator(),gain=ctx.createGain()
   src.type='triangle';src.frequency.value=bass[bar%8]
   gain.gain.value=bar%2?.061:.106
   gain.gain.exponentialRampToValueAtTime(.001,t+.24)
   src.connect(gain).connect(mix.buses.music);src.start(t);src.stop(t+.24)
   if(bar%2===0)play('land',.07)
   beat=a.t+.29-.103*v;bar++
  }
 }
 function tick(active,speaking=false){
  unlock(ctx)
  if(!ctx)return
  mix.frame(active,speaking)
  riverAudio(active&&!g.panel&&!g.s.quiet&&g.river)
 }
 let riff
 function preload(){
  wake()
  if(ctx)riff??=fetch('./assets/you-rock.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>null)
 }
 function guitar(offset){
  let live=true,source
  riff?.then(buffer=>{
   if(!live||!buffer||offset>=buffer.duration)return
   source=ctx.createBufferSource();source.buffer=buffer
   const level=ctx.createGain();level.gain.value=.52
   source.connect(level).connect(mix.buses.music);source.start(0,offset)
  })
  return ()=>{live=false;source?.stop()}
 }
 return {wake,play,tick,preload,guitar,get mix(){return mix}}
}
