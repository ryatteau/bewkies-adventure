import {pickleReveal} from './pickleReveal.js'
import {storyteller} from './narrator.js'
import {lines} from './lines.js'
import {petSounds} from './petSounds.js'
import {band} from './sound.js'
import {soundscape,enableAudio,levels} from './soundscape.js'
export class Music{
 constructor(){this.unlock=enableAudio(()=>this.open(),()=>this.g?.pref.quiet);this.voice=storyteller();this.beat=0;this.next=0;this.ding=0;this.files={};this.spoken='';this.log=[]}
 open(){
  if(!window.AudioContext)return
  if(!this.ctx){
   this.ctx=new AudioContext()
   this.mix=soundscape(this.ctx,this.g,false)
   this.song=band(this.ctx,this.mix.buses.effects);this.song.mix.gain.value=.46
   this.score=band(this.ctx,this.mix.buses.music);this.score.mix.gain.value=.31
   this.reveal=pickleReveal(this.ctx,this.mix.buses)
   const interrupt=()=>{this.voice.pause();this.stopReveal()}
   addEventListener('blur',interrupt)
   addEventListener('pagehide',interrupt)
   addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
   this.animals=petSounds(this.ctx,this.song.mix,this.mix)

  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 revealOptions(){
  return {quiet:this.g.pref.quiet,musicOn:!!levels.music,voiceOn:this.g.pref.voice&&!!levels.voice}
 }
 stopReveal(){
  if(!this.showing)return
  this.showing=false
  this.reveal?.stop()
  this.g.pickleBeat=null
  this.g.pickleClock=false
  this.spoken=''
 }
 speak(id,repeat=false){
  this.stopReveal()
  if(id==='after_pickle')return
  if(!id){this.voice.pause();this.spoken='';return}
  const line=lines[id]
  if(!line){this.voice.pause();this.spoken='';return}
  this.lastCue=id
  if(this.ctx&&!this.g.pref.quiet&&this.g.pref.voice)this.voice.play(id,repeat)
  else this.voice.pause()
  this.spoken=line.caption;this.until=performance.now()+Math.max(2100,line.duration*1000)
 }
 fx(k){
  if(k==='pickleFound'){
   this.showing=true
   this.g.pickleClock=!!this.reveal?.play(this.revealOptions())
   return
  }
  if(this.g.pref.captions&&['snore','squeak','bark','bell','snort','huff','rasp','rustle','chirp','mew'].includes(k))this.caption={text:({snore:'💤  Zzz…',squeak:'🎾  Squeak!',bark:'🐕  WOOF!',bell:'🔔  Ding!',snort:'🐾  Sniff!',huff:'🐶  Hrrmp!',rasp:'Scratch, scratch…',rustle:'Rustle…',chirp:'Chirp!',mew:'Mew!'}[k]),until:this.g.t+1.2}
  if(!this.ctx||this.g.pref.quiet)return
  if(k==='paw'&&(!this.g.scene||this.g.scene==='squeak')||this.g.ride&&k==='climb')return
  if(k==='page')return this.mix.play('page',{gain:.11,group:'ui',gap:.28})
  if(k==='next'||k==='confirm')return this.mix.play(k==='next'?'click':'tap',{gain:k==='next'?.07:.13,gap:.12,group:'ui'})
  if(k==='squeak')return this.mix.play('ball',{gain:.33,priority:7,group:'film'})
  if(k==='gate')return this.mix.play('latch',{gain:.25,group:'film'})
  if(k==='bell'&&['porch','chimes'].includes(this.g.scene))return this.mix.play('places/chimes',{gain:.24,group:'film'})
  if(k==='rustle'||k==='splash')return this.mix.play(k,{gain:.2,group:'film'})
  if(k==='chirp'&&this.g.scene==='squeak')return
  if(k.startsWith('coin')){
    if(this.ctx.currentTime<(this.nextCoin||0))return
    this.nextCoin=this.ctx.currentTime+.105;const f=660*2**(Number(k.at(-1))/12);this.tone(f,.14,0,.12);return this.tone(f*1.5,.24,.08,.09,'sine',f*1.5,.054)}
  if(k==='honk'||k==='fanfare'){
    for(const [i,f] of (k==='honk'?[392,523]:[392,523,659,784]).entries())this.tone(f,.19,0,.13,'triangle',f*.98,i*.11)
    return
  }
  if(k==='zoom')return this.tone(220,.39,0,.12,'triangle',760)

  if(k==='rasp'){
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
  if(this.animals(k,this.g.s.pet))return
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
  this.unlock(this.ctx)
  if(this.showing){
   if(!on||document.hidden||!g.inPlay||g.scene||g.ride||g.pickleBeat==null||
      (g.pickleClock&&!this.reveal.tick(this.revealOptions())))this.stopReveal()
   else{
    if(g.pickleClock)g.pickleBeat=this.reveal.elapsed
    this.spoken=g.pickleBeat>=.60&&g.pickleBeat<3.2?'You found the Christmas pickle!':''
    this.until=performance.now()+120
   }
  }
  if(!this.ctx)return
  if(this.lastTick>g.t||!g.pref.captions)this.caption=null
  this.lastTick=g.t
  let mute=g.pref.quiet||!on||g.rally?.paused,quiet=g.scene==='finish'
  if(mute||quiet||!g.pref.voice||!levels.voice)this.voice.pause()
  this.mix?.frame(on,this.voice.active)
  const score=this.score||this.song
  score.mix.gain.setTargetAtTime(this.showing?0:!g.inPlay&&g.mode!=='film'?0:g.scene==='race'||g.scene==='juke'?.4:g.scene||g.ride?0:.18,this.ctx.currentTime,.06)
  if(this.showing||mute||quiet||!g.inPlay&&g.mode!=='film'){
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
    score.play('regatta',{beat:n},at)
   }
   return
  }
  if(this.racing){this.racing=false;this.next=g.t;this.beat=0}
  if(g.t>=this.next){
   this.next=g.t+(g.scene==='juke'?.176:g.s.time===3?.54:.389)
   if(g.scene==='juke'||!g.scene&&!g.ride&&this.beat%96<23)score.play('music',{beat:this.beat})
   this.beat++
  }
 }
}
