import {storyteller} from './narrator.js'
import {lines} from './lines.js'
import {petSounds} from './petSounds.js'
import {band} from './sound.js'
import {places,range,by} from './trail.js'
export class Music{
 constructor(){this.voice=storyteller();this.beat=0;this.next=0;this.ding=0;this.files={};this.spoken='';this.log=[]}
 open(){
  if(!window.AudioContext)return
  if(!this.ctx){
   this.ctx=new AudioContext();this.song=band(this.ctx);this.song.mix.gain.value=.48
   this.animals=petSounds(this.ctx,this.song.mix)

  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 speak(id,repeat=false){
  if(!id){this.voice.pause();this.spoken='';return}
  const line=lines[id]
  if(!line)return
  this.lastCue=id
  if(this.ctx&&!this.g.pref.quiet&&this.g.pref.voice)this.voice.play(id,repeat)
  else this.voice.pause()
  this.spoken=line.caption;this.until=performance.now()+Math.max(2100,line.duration*1000)
 }
 fx(k){
  if(this.g.pref.captions&&['snore','squeak','bark','bell','snort','huff','rasp','rustle','chirp','mew'].includes(k))this.caption={text:({snore:'💤  Zzz…',squeak:'🎾  Squeak!',bark:'🐕  WOOF!',bell:'🔔  Ding!',snort:'🐾  Sniff!',huff:'🐶  Hrrmp!',rasp:'Scratch, scratch…',rustle:'Rustle…',chirp:'Chirp!',mew:'Mew!'}[k]),until:this.g.t+1.2}
  if(!this.ctx||this.g.pref.quiet)return
  if(k.startsWith('coin')){const f=660*2**(Number(k.at(-1))/12);this.tone(f,.14,0,.12);return this.tone(f*1.5,.24,.08,.09,'sine',f*1.5,.054)}
  if(k==='honk'||k==='fanfare'){
    for(const [i,f] of (k==='honk'?[392,523]:[392,523,659,784]).entries())this.tone(f,.19,0,.13,'triangle',f*.98,i*.11)
    return
  }
  if(k==='zoom')return this.tone(220,.39,0,.12,'triangle',760)
  if(k==='splash')return this.tone(1050,.3,.18,.052,'sawtooth',72)
  if(k==='rasp'||k==='rustle'){
   const c=this.ctx,noise=c.createBuffer(1,Math.floor(c.sampleRate*.68),c.sampleRate),data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++){
    const t=i/c.sampleRate;data[i]=(Math.random()*2-1)*.18*Math.sin(Math.PI*i/data.length)*(k==='rasp'?Math.max(0,Math.sin(t*29)):.4+.38*Math.sin(48*t))
   }
   const source=c.createBufferSource(),filter=c.createBiquadFilter()
   filter.type='bandpass';filter.frequency.value=k==='rasp'?1350:3500
   source.buffer=noise;source.connect(filter).connect(this.song.mix);source.start()
   return
  }
  if(k==='chirp'){this.tone(1820,.105,0,.062,'sine',2700);return this.tone(2350,.12,0,.042,'sine',1510,.13)}
  if(this.animals(k))return
  if(k==='thunder')return this.tone(78,.86,0,.031,'sine',46)
  this.song.play(k)
 }
 tone(hz,d,pan,gain,type='sine',end=hz,offset=0){
  let c=this.ctx,t=c.currentTime+offset,o=c.createOscillator(),v=c.createGain(),p=c.createStereoPanner()
  p.pan.value=pan;o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+d)
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.014);v.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(v).connect(p).connect(this.song.mix);o.start(t);o.stop(t+d)
 }
 tick(g,on){
  if(!this.ctx)return
  if(this.lastTick>g.t||!g.pref.captions)this.caption=null
  this.lastTick=g.t
  let mute=g.pref.quiet||!on||g.rally?.paused,quiet=g.scene==='finish'
  this.song.mix.gain.setTargetAtTime(mute?0:this.voice.active?.17:g.weather>.2?.29:.46,this.ctx.currentTime,mute?.012:.102)
  if(mute||quiet||!g.pref.voice)this.voice.pause()
  if(!mute&&g.rally?.phase==='drive'&&(!this.motor||this.motor<this.ctx.currentTime)){
   const car=g.rally.cars[0],v=Math.abs(car.speed)
   this.motor=this.ctx.currentTime+.126
   this.tone(52+v*6,.23,0,.054,'triangle')
   if(v>2)this.tone(264,.042,0,.031,'sine',81)
   if(Math.floor(g.rally.elapsed*2)!==this.bar){
    this.bar=Math.floor(g.rally.elapsed*2)
    this.tone([330,392,494,392,440,523,494,294][this.bar%8],.29,.23,.038)
   }
  }
  if(mute||quiet||!g.inPlay&&g.mode!=='film'){
   this.racing=false
   return
  }
  if(g.scene==='race'){
   // Schedule eighth notes just ahead on the audio clock. Resync after pause or replay.
   const step=30/144,t=g.show.t
   if(!this.racing||t<this.raceTime||Math.abs(this.raceZero+t-this.ctx.currentTime)>.18){
    this.raceZero=this.ctx.currentTime-t
    this.count=Math.floor(t/step)
   }
   this.racing=true;this.raceTime=t
   while(this.count*step<t+.085){
    const n=this.count++,at=Math.max(this.ctx.currentTime,this.raceZero+n*step)
    this.song.play('regatta',{beat:n},at)
   }
   return
  }
  if(this.racing){this.racing=false;this.next=g.t;this.beat=0}
  if(g.t>=this.next){
   this.next=g.t+(g.scene==='juke'?.176:g.s.time===3?.54:.389)
   if(this.beat%40<31)this.song.play('music',{beat:this.beat})
   this.beat++
  }
  if(g.t>this.ding){
   this.ding=g.t+2.8;let p=g.lead,n=g.nearPlace(p),[,x,z]=places[n],d=Math.hypot(x-p.x,z-p.z)
   let a=Math.atan2(x-p.x,z-p.z)-g.yaw,h=[532,659,294,386,783,413,523,932,741,1046,698,587][n],v=.053/(1+.28*d)
   this.tone(h,.81,-Math.sin(a),v);this.tone(h*1.5,.6,-Math.sin(a),v*.54,'sine',h*1.5,.13)
   if(g.s.time<2)this.tone(1620,.34,Math.sin(g.t),.012,'sine',2300,.53)
   if(n===0&&range(p,by.otis)<3)this.fx('snore')
   if(n===1)this.tone(820,.45,.3,.019,'triangle',450,.2)
  }
  if(g.weather>.1&&g.t>(this.drops||0)){this.drops=g.t+.12;this.tone(420+Math.random()*150,.09,Math.random()-.5,.012*g.weather,'sine',214)}
 }
}
