import {storyteller} from './narrator.js'
import {band} from './sound.js'
import {places,range,by} from './trail.js'
export class Music{
 constructor(){this.beat=0;this.next=0;this.ding=0;this.files={};this.spoken='';this.log=[]}
 open(){
  if(!window.AudioContext)return
  if(!this.ctx){
   this.ctx=new AudioContext();this.song=band(this.ctx);this.song.mix.gain.value=.48
   this.voice=storyteller()
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 speak(id){
  if(!this.voice||this.g.pref.quiet||!this.g.pref.voice)return
  this.voice.play(id)
 }
 fx(k){
  if(this.g.pref.captions&&['snore','squeak','bark','bell','snort','huff'].includes(k))this.caption={text:({snore:'💤  Zzz…',squeak:'🎾  Squeak!',bark:'🐕  WOOF!',bell:'🔔  Ding!',snort:'🐾  Sniff!',huff:'🐶  Hrrmp!'}[k]),until:this.g.t+1.2}
  if(!this.ctx||this.g.pref.quiet)return
  if(k==='thunder')return this.tone(78,.86,0,.031,'sine',46)
  this.song.play(k)
 }
 tone(hz,d,pan,gain,type='sine',end=hz,offset=0){
  let c=this.ctx,t=c.currentTime+offset,o=c.createOscillator(),v=c.createGain(),p=c.createStereoPanner()
  p.pan.value=pan;o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+d)
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.014);v.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(v).connect(p).connect(c.destination);o.start(t);o.stop(t+d)
 }
 tick(g,on){
  if(!this.ctx)return
  let mute=g.pref.quiet||!on,quiet=g.scene==='finish'
  this.song.mix.gain.setTargetAtTime(mute?0:g.weather>.2?.29:.46,this.ctx.currentTime,.03)
  if(mute||quiet||!g.pref.voice)this.voice.pause()
  if(mute||quiet||!g.inPlay&&g.mode!=='film')return
  if(g.t>this.next){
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
  if(g.scene==='shelf'||g.scene==='flap'){
   let n=Math.floor(g.show.t*3)
   if(n!==this.roll){this.roll=n;this.tone([367,911,158][n%3],.22,.4,.039,'triangle')}
  }
  if(g.weather>.1&&g.t>(this.drops||0)){this.drops=g.t+.12;this.tone(420+Math.random()*150,.09,Math.random()-.5,.012*g.weather,'sine',214)}
 }
}
