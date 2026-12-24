import {enter,driveTick,pauseDrive} from './coinQuest.js'
import {toyCar} from './coinRun.js'
import {arcade} from './doghouse.js'
import {atDoor} from './crossing.js'
import {rolling} from './rollover.js'
import {sceneDurations,voiceBeats,playbackState} from './moments.js'
import {nearTire,moveTire} from './tireplay.js'
import {stepSwing,littleDoor} from './solids.js'
import {huntLevels,huntRound,huntItems,shinies,huntTarget,fresh,all,by,returnedRope,petNames,next,available,record,range,bearing,wrap,places,raining,chapters,times,book} from './trail.js'
import {point,advance,rampEntry,walkRamp,stable,clear,ground,high,nearest,hop,fly,route,canReach,approach,bodyHit,separateSwing} from './routes.js'
import {group,skill,friends,act} from './pack.js'
import {clamp,mix} from './roster.js'
export const lengths={squeak:4.2,swing:3.8,flap:3.68,tiny:2.7,robot:8,picnic:4,otis:5,mirror:3.8,pet:3.4,finish:12,cart:2.4,juke:4,...sceneDurations}
const flowers=[by.flower0,by.flower1,by.flower2]
export const custom=['round','star','trust']
import {discover,yards} from './ramble.js'
export class Adventure{
 constructor(db,fx=()=>{},voice=()=>{}){
  this.db=db;this.fx=fx;this.voice=voice;this.s=db.read();this.arcade=arcade(db.db,this.s);this.pack=group(this.s)
  if(this.s.flags.hunt||this.s.flags.treasure)this.arcade.unlock('hunt')
  this.t=this.serial=this.orbit=this.pitch=this.yaw=this.idle=this.trail=this.zoom=this.collect=this.rainTime=0
  this.practice=[0,0,0];this.device='key';this.page('title');this.rescue=null;this.lastProgress=1e5;this.nextSave=0
  this.rainTime=raining(this.s)?3:0;this.weather=0;this.hint=0;this.msg='';this.until=0;this.log=[];this.tracks=[];this.step=0
 }
 get huntLevel(){return Math.min(huntLevels,this.s.huntRun?.round||huntRound(this.arcade.hunt))}
 get objects(){
  return this.s.flags.hunt?all.filter(o=>!shinies.includes(o)).concat(huntItems(this.s)):all
 }
 startHunt(fromHouse=false){
  if(fromHouse){
   this.huntHome={pack:this.pack,s:this.s,yaw:this.yaw}
   this.s=structuredClone(this.s)
   this.pack=group({...this.s,x:by.hunt.x,z:by.hunt.z-.32})
   this.auto=this.rest=this.contact=null
  }
  this.page('play')
  if(!this.s.flags.hunt)this.complete(by.hunt)
  this.face(huntTarget(this.s))
 }
 leaveHunt(){
  this.auto=null
  if(this.huntHome){
   this.save()
   Object.assign(this,this.huntHome)
   this.huntHome=null;this.resetCamera=true;this.page('doghouse')
  }else this.page('play')
 }
 get lead(){return this.pack[this.s.pet]}
 get pref(){return this.s.settings}
 get goal(){if(this.huntHome)return;let o=next(this.s);return o?.id==='trade'&&this.s.time<2?{...by.evening,id:'night',text:'Nap until evening'}:o}
 get huntRange(){
  // The picture map and explicit help remain available at every level.
  return this.pref.trail||this.auto?Infinity:[Infinity,24,18,14,10,7][this.huntLevel-1]
 }
 get trailGoal(){
  if(this.playingFlowers)return this.practiceGoal
  if(this.auto)return this.auto
  const hunt=huntTarget(this.s)
  if(!hunt||this.hint&&this.goal)return this.goal
  if(hunt===by.treasure||range(this.lead,hunt)<=this.huntRange)return hunt
 }
 get tireReady(){return !this.huntHome&&nearTire(this)}
 get inPlay(){return this.mode==='play'}
 get scene(){return this.show?.id}
 get memories(){
  const ids=Object.keys(this.s.flags).filter(k=>lengths[k]).reverse()
  if(this.s.hubcap)ids.unshift('hubcap')
  const last=this.lastSeen
  return last&&ids.includes(last)?[last,...ids.filter(k=>k!==last)]:ids
 }
 get flowerPractice(){return this.s.chapter<6||!this.s.flags.bend||this.s.chapter>6}
 get wheelTurns(){return this.flowerPractice?this.practice:this.s.parts}
 get playingFlowers(){
  const p=this.lead
  return !this.huntHome&&this.flowerPractice&&p.high==null&&Math.abs(p.x-25)<2.37&&p.z>17&&p.z<25.85&&!this.auto
 }
 get lights(){return this.wheelTurns.filter((n,i)=>n===i+2).length}
 get practiceGoal(){
  return this.playingFlowers?nearest(flowers.filter((o,i)=>this.practice[i]<i+2),this.lead):null
 }
 page(mode){this.pickleBeat=null;if(this.mode)this.voice(null);this.serial++;this.mode=mode;this.focus=0;this.buttons=[];this.age=0}
 say(text,d=2.5){this.msg=text;this.until=this.t+d}
 taskText(){
   const o=this.goal
   if(!o)return ''
   if(o.id==='swing')return this.target()?.id==='swing'?'Check the swing':'Follow the squirrel'
   if(o.id==='squeak')return 'Make the ball squeak'
   if(o.id==='flap')return this.target()?.id==='flap'?'Push the gold latch':'Find the blue door'
   return o.text
 }
 cue(repeat=false){if(this.goal)this.voice(this.goal.id==='swing'&&this.target()?.id==='swing'?'lookSwing':this.goal.id,repeat)}
 save(){
  let p=this.lead,s=this.s
  if(p.high==null&&!p.onRamp&&!p.flight&&!this.ride){s.x=p.x;s.z=p.z;s.safe=[p.x,p.z]}
  if(this.huntHome){
   // Replay from the doghouse writes only the hunt, never the story position.
   const original=this.huntHome.s
   for(const id of ['hunt','treasure',...shinies.map(o=>o.id)]){
    if(s.flags[id])original.flags[id]=true
    else delete original.flags[id]
   }
   if(s.huntRun)original.huntRun={...s.huntRun}
   else delete original.huntRun
   if(s.flags.treasure&&!original.book.includes('treasure'))original.book.push('treasure')
   this.db.save(original)
  }else this.db.save(s)
  this.nextSave=this.t+4
 }
 pause(){
  if(this.rally){pauseDrive(this);return}
  if(this.crossing){
    if(['enter','run'].includes(this.crossing.phase)){this.crossing.phase='pause';this.crossing.buffer=null;this.page('crossing')}
    return
  }
  if(this.inPlay||this.mode==='film'){if(!this.show?.replay)this.save();this.resume=this.mode;this.page('pause')}}
 face(o=this.goal){this.yaw=o?bearing(this.lead,o):this.lead.yaw;this.pitch=0;this.lookWait=0;this.resetCamera=true}
 restartStory(){
  const {settings,pet,goldenPaw,hubcap,bests}=this.s
  this.s={...fresh(),settings,pet}
  for(const [id,v] of Object.entries({goldenPaw,hubcap,bests}))if(v!==undefined)this.s[id]=v
  this.pack=group(this.s)
  this.auto=this.ride=this.coast=this.show=this.rest=this.rescue=this.contact=this.release=this.lastSeen=null
  this.foundSwing=false;this.practice=[0,0,0]
  this.rainTime=this.againUntil=this.until=this.collect=this.teach=0
  this.tracks=[];this.resetCamera=true;this.page('title');this.save()
 }
 showTitle(){this.show=null;this.page('title')}
 start(){
  let s=this.s
  if(!s.started){this.pack=group(s);s.started=true;this.teach=1}
  this.page('play');this.save();this.face();this.cue();this.trail=9;this.idle=0
  if(this.db.recovered)this.say('Found your backup 🐾')
 }
 restore(s){this.crossing=null;this.ride=this.coast=null;this.lastSeen=null;this.againUntil=0;this.practice=[0,0,0];this.s=s;this.release=null;this.foundSwing=false;this.contact=null;this.pack=group(s);this.show=null;this.auto=null;this.save();this.start()}
 bring(i){
  let p=this.pack[i],a=this.lead
  if(i!==this.s.pet){p.job=stable(point(a.x+1.4,a.z+.6),this.s,i);act(p,'come',-5)}
  this.collect=8;this.page('play')
 }
 choose(i,force=false){
  const p=this.pack[i]
  if(this.s.started&&!force&&range(p,this.lead)>7){this.pending=i;this.page('far');return}
  this.contact=null;this.s.pet=i;this.auto=null;this.trail=6;this.idle=0;this.rest=null;this.zoom=0;this.show=null
  if(!this.s.started)this.pack=group(this.s)
  this.save();this.start();this.say(petNames[i]+'  •  '+places[this.nearPlace(p)][0],1.65)
 }
 nearPlace(p){return nearest(places.map(([,x,z],i)=>({x,z,i})),p).i}
 target(){
  let p=this.lead,o=this.goal
  if(p.flight||p.onRamp)return
  if(this.huntHome)return nearest([...huntItems(this.s),by.treasure].filter(item=>available(this.s,item)&&canReach(p,item,this.s,1.38)),p)
  if(o&&canReach(p,o,this.s,o.id==='swing'?2.1:1.85))return o
  if(this.fly&&(p.high===0||p.high==null&&range(p,{x:10,z:14})<1.87))return {id:'gold',text:'Gold Ring Chase',pet:-1}
  if(p.high!=null)return
  const door=atDoor(p)
  if(door)return door
  if(this.playingFlowers){
   const wheel=nearest(flowers.filter((x,i)=>(this.practice[i]<i+2||this.lights===3)&&canReach(p,x,this.s,1.68)),p)
   if(wheel)return {...wheel,practice:true}
  }
  if(this.s.bed&&canReach(p,returnedRope,this.s,1.18))return returnedRope
  const item=nearest(this.objects.filter(x=>(x.id!=='toy'||!this.s.bed)&&available(this.s,x)&&canReach(p,x,this.s,x.id==='scratch'?1.55:1.38)),p)
  if(!item&&canReach(p,toyCar,this.s,1.84))return toyCar
  return item?.id==='robot'&&p.i===1?{...item,pet:1}:item
 }
 help(){this.trail=50;this.face();this.page('help');this.voice('help')}
 guide(obj=this.goal||huntTarget(this.s)){
  if(shinies.includes(obj))obj=huntItems(this.s).find(o=>o.id===obj.id)
  this.page('play');this.rest=null;this.trail=50;this.idle=0;this.hint=0
  if(!obj){this.voice('free');this.say('Explore with friends!');return}
  this.auto=obj;this.path=[];this.pathAge=0;this.face(obj);this.s.assistance++;this.voice(obj.id in by||obj.id==='night'?obj.id:'walk')
 }
 hop(){
  let p=this.lead
  if(p.flight||p.onRamp)return
  if(p.high!=null){hop(p,stable(point(p.x+1.4,p.z-.3),this.s,p.i));return}
  let a=this.yaw,d=point(p.x+Math.sin(a)*1.35,p.z+Math.cos(a)*1.35)
  if(clear(p,d,this.s,p.i))hop(p,{...d,y:ground(d.x,d.z)})
  else{act(p,'look');this.fx('tap')}
 }
 use(o=this.target(),assist=false){
  let p=this.lead,s=this.s
  if(this.rest){this.rest=null;return}
  if(o?.id==='juke'&&this.retryJukebox){this.retryJukebox();return}
  if(o?.id==='gold'){this.fly(false);return}
  if(!o){if(p.high!=null)skill(this);else if(p.i===1&&range(nearest(high,p),p)<2.6)skill(this);else this.hop();return}
  if(!canReach(p,o,s,o.id==='swing'?2.1:1.88)){this.voice('blocked');this.say('Come around to the open side.');return}
  let {id}=o
  if(id==='roadster'&&this.target()===toyCar){enter(this);return}
  if(id==='crossing'&&atDoor(p)){
    this.auto=this.contact=null;p.speed=p.gait=0
    this.save();this.arcade.refresh();this.page('doghouse');this.fx('tap');return
  }
  if(id==='nap'){this.page('nap');return}
  if(id==='night'){s.time=2;this.cue();this.save();return}
  if(id==='post'){this.page('book');return}
  if(id==='toy'){s.toy=!s.toy;s.bed=false;this.fx('squeak');this.save();return}
  if(id==='butterfly'){this.metButterfly=true;this.rest='watch';this.greeting=this.t;this.auto=null;p.speed=p.gait=0;act(p,'look');return}
  if(id==='scratch'){
    const a=bearing(o,p),d=[.806,.698,.709,.924][p.i],x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d
    if(!clear(p,{x,z},s,p.i,.155)||bodyHit(p,s,a+Math.PI,x,z)){this.say('Try the open side.');return}
    this.contact={x,z,yaw:a+Math.PI,start:p.yaw,from:point(p.x,p.z),t:0}
    this.auto=null;this.zoom=p.speed=p.gait=0;act(p,'scratch');return
  }
  if(o.practice&&this.playingFlowers){
    if(this.lights===3){this.practice=[0,0,0];this.fx('next');this.say('Light all three flowers!');return}
    const i=+id.at(-1)
    if(this.practice[i]>=i+2)return
    this.practice[i]++;act(p,'bat');this.auto=null
    const lit=this.practice[i]===i+2
    this.fx(this.lights===3?'win':lit?'bell':'tap')
    this.say(this.lights===3?'You lit the whole tunnel!':lit?'It glows! Find the next flower.':'Turn until the dot points up!',this.lights===3?3.5:1.4)
    return
  }
  if(!available(s,o))return
  if(custom.includes(id)&&!assist){this.puzzle=o;this.page(id==='trust'?'trust':'shape');this.voice(id==='trust'?'trust2':'shape');return}
  if(id.startsWith('flower')){
    let i=+id.at(-1);s.parts[i]=assist?i+2:Math.min(i+2,s.parts[i]+1);this.save();this.fx('tap');act(p,'bat')
    if(s.parts[i]<i+2){this.say('↻  '+o.icon+'  '+('●'.repeat(s.parts[i]))+'○'.repeat(i+2-s.parts[i]),1);this.voice('flower');return}
  }
  this.complete(o)
 }
 complete(o){
  let s=this.s,p=this.lead,{id,fx,after}=o,old=s.chapter
  const run=s.huntRun
  // The unlock persists. The celebration belongs only to this interaction.
  if(id==='pickle'&&this.pickleBeat!=null)return
  if(!record(s,id))return
  if(id==='hunt'){
   this.arcade.unlock('hunt')
   s.huntRun={round:huntRound(this.arcade.hunt),seconds:0}
   this.huntResult=null
  }
  if(id==='treasure'){
   const level=Math.min(huntLevels,run?.round||1,this.arcade.hunt.length+1),seconds=run?.seconds||0
   const points=300+50*(level-1)+Math.max(0,Math.round(300-seconds*5))
   this.arcade.record('hunt',level,points,true,seconds)
   this.huntResult={level,seconds,points}
  }
  this.auto=null;this.zoom=0;this.idle=0;this.hint=0;this.lastProgress=1e5;this.trail=8
  let actor=o.pet<0?p:this.pack[o.pet]
  if(actor!==p){actor.job=point(o.x-.74,o.z-.12);actor.wait=0}
  if(id!=='mirror'&&id!=='pickle')act(actor,id)
  if(!['mirror','pickle','squeak','flap','tiny','picnic','geese','shelf','chute','race','chimes','turn','porch','hens'].includes(id))this.fx(fx)
  if(id!=='mirror')p.speed=0
  if(id!=='mirror'&&range(p,o)>.12&&!bodyHit(p,s,bearing(p,o)))p.yaw=bearing(p,o)
  this.flash=id==='pickle'||id==='mirror'?null:{x:o.x,z:o.z,pet:actor.i,time:this.t,icon:o.icon}
  if(id==='panel')this.rainTime=0
  if(old!==s.chapter)this.log.push({from:old,to:s.chapter,time:this.t})
  if(id==='finish')this.returnPet=s.pet
  this.save()
  if(id==='mirror'||id==='pickle'){
    this.voice(null)
    this.face(id==='mirror'?{x:14.65,z:23}:o)
    this.lookWait=2.4
    if(id==='mirror'){
      this.lastSeen=id
      this.until=0
    }else{
      this.pickleBeat=0
      this.until=0
      if(!this.pref.captions)this.say('You found the Christmas pickle!',1.8)
      this.fx('pickleFound')
    }
    return
  }
  if(lengths[id]){
    this.lastSeen=id
   this.sceneStart(id,old!==s.chapter);return
  }
  if(after){this.say(after);if(!o.chapter)this.voice('after_'+id)}
  if(old!==s.chapter)this.arrive()
  else if(o.chapter>0)this.cue()
 }
 arrive(){
  this.say((this.s.chapter<11?chapters[this.s.chapter-1]:'Keep exploring'),2.9)
  this.fx('choose');this.cue()
 }
 sceneStart(id,change=false){
  if(id==='swing')this.release=(this.swingTime||0)+.56
  this.show={id,t:0,change,lead:this.s.pet,who:this.s.pet,beat:0,replay:null}
  this.page('film');this.auto=null
  if(by[id].after&&!voiceBeats[id])this.voice('after_'+id)
 }
 restartScene(){
  if(!this.show)return
  this.show.t=0
  if(this.scene==='swing'&&!this.show.replay)this.release=this.swingTime+.56
  this.page('film')
  if(by[this.scene].after&&!voiceBeats[this.scene])this.voice('after_'+this.scene,true)
 }
 replay(id){
  if(!this.memories.includes(id))return
  if(id==='hubcap'){enter(this,true);return}
  const s=playbackState(this.s,id),o=by[id]
  s.x=o.x;s.z=o.z
  const playback={s,pack:group(s),swingTime:0,release:id==='swing'?.56:null,weather:s.chapter===7?1:0,rest:null,contact:null,hint:0,tracks:[],gift:false}
  this.show={id,t:0,replay:playback}
  this.restartScene()
 }
 endScene(){
  if(this.show.replay){
    this.show=null;this.page('play');this.resetCamera=true
    this.againUntil=0
    return
  }
  let {id,change}=this.show
  this.show=null;this.resetCamera=true;this.page('play');this.trail=7;this.idle=0
  for(let a of this.pack)if(a.act===id)a.age=5
  if(id==='shelf'||id==='chute'){
    // Chester stays on the approach side after helping, even when called from far away.
    const helper=this.pack[2],other=this.lead
    if(helper!==other){
      const at=id==='shelf'?[33.06,29.55]:[14.95,30.02]
      const free=([x,z])=>stable(point(x,z),this.s,2)
      const sites=[at,[at[0]+1.74,at[1]],[at[0],at[1]-1.24],[at[0]+1.42,at[1]-1.24],[at[0]-1.42,at[1]]].map(free)
      const place=sites.find(a=>this.pack.every(f=>helper===f||range(f,a)>1.13))||sites.find(a=>range(other,a)>1.2)||sites[0]
      Object.assign(helper,place,{y:ground(place.x,place.z),yaw:bearing(place,by[id]),flight:null,high:null,speed:0,gait:0,wait:0,job:null,idle:0,path:[]})
    }
  }
  if(id!=='finish'&&this.s.flags[id])this.againUntil=this.t+6
  if(id==='treasure'&&this.huntResult){this.againUntil=0;this.page('huntWon');return}
  if(id==='finish'){
   this.page('end');return
  }
  if(id==='flap'){
    Object.assign(this.lead,{x:0,y:0,z:littleDoor.exit,yaw:0,speed:0,gait:0,idle:0})
    this.collect=3
  }
  if(id==='bell'){this.collect=6;this.zoom=0}
  if(id==='ramp'&&this.lead.high===high.length-1)this.lead.idle=0
  if(id==='swing')this.release=Math.min(this.release??0,this.swingTime||0)
  if(id==='squeak'){this.teach=2;this.walkPrompt=this.t+3}
  if(id==='trust')this.gift=false
  if(change)this.arrive()
  else if(by[id].chapter>0)this.cue()
  this.face(id==='shelf'?by.shelf:this.goal);this.save()
 }
 home(back=false){
  const s=this.s
  if(!back&&!this.rescue)this.rescue=[this.lead.x,this.lead.z]
  let [x,z]=back&&this.rescue?this.rescue:[0,4]
  if(back)this.rescue=null
  s.x=x;s.z=z;this.pack=group(s);this.rest=this.auto=this.show=null;this.start()
 }
 roam(){this.page('play');this.show=null;this.s.pet=this.returnPet??this.s.pet;this.face();this.save()}
 tick(dt,mx=0,my=0,lx=0,ly=0){
  if(!dt)return
  if(this.rally){driveTick(this,dt,mx,my);return}
  this.age+=dt
  if(this.crossing){this.crossing.tick(this,dt);return}
  if(['title','crew'].includes(this.mode)){this.t+=dt;this.orbit+=lx*dt*2;return}
  if(!this.inPlay&&this.mode!=='film')return
  this.t+=dt
  if(this.pickleBeat!=null){
    if(!this.pickleClock)this.pickleBeat+=dt
    if(this.pickleBeat>=11||range(this.lead,by.pickle)>4.2)this.pickleBeat=null
  }
  if(this.inPlay&&this.s.flags.hunt){
   this.s.huntRun??={round:1,seconds:0}
   this.s.huntRun.seconds+=dt
  }
  if(!this.show?.replay){
    this.swingTime=(this.swingTime||0)+dt
    if(this.ride){
      moveTire(this,dt);stepSwing(this)
      return
    }
    stepSwing(this)
    for(const pet of this.pack)separateSwing(pet,this.s)
  }else this.show.replay.swingTime+=dt
  if(this.mode==='film'){
   let sh=this.show,id=sh.id,old=sh.t,t=sh.t+=dt
   for(let [n,k] of ({finish:[[4.55,'snore'],[6.7,'snort'],[10.44,'tap']],turn:[[1.28,'gate'],[2.24,'special'],[4.42,'win']],porch:[[1.31,'bell'],[2.6,'gate']],hens:[[1.68,'paw'],[3.2,'paw']],swing:[[.54,'tap'],[1.13,'paw'],[2.84,'rustle']],flap:[[1.03,'gate'],[2.34,'paw'],[2.86,'paw']],tiny:[[.39,'bark'],[.78,'paw'],[1.45,'squeak'],[1.88,'paw']],squeak:[[.53,'squeak'],[.95,'chirp'],[1.3,'paw']],chute:[[1.94,'tap'],[4.47,'paw'],[4.81,'win']],shelf:[[2.12,'tap'],[4.19,'paw'],[4.65,'chirp']],race:[[1.55,'whistle'],[5.97,'win']],chimes:[[.58,'bell'],[1.2,'bell'],[2.05,'special']],bell:[[4.3,'pant']],pet:[[1.34,'huff']]}[id]||[]))if(old<n&&t>=n)this.fx(k)
   if(id==='picnic'&&old<1.69&&t>=1.69)this.fx('squeak')
   const beat=voiceBeats[id]
   if(beat&&by[id].after&&old<beat&&t>=beat)this.voice('after_'+id,!!sh.replay)
   if(t>=lengths[id]){
     this.endScene()
     if(id==='juke'&&!sh.replay)this.onTuneFinished?.()
   }
   return
  }
  const s=this.s,p=this.lead,goal=this.goal,look=Math.abs(lx)+Math.abs(ly)>.01
  const prize=!this.huntHome&&discover(s,p,yards)
  if(prize){this.save();this.fx('special');this.say(prize,3)}
  let force=Math.min(1,Math.hypot(mx,my)),angle=force?this.yaw-Math.atan2(mx,my):p.yaw
  if(this.contact){
   let c=this.contact,old=c.t,q=c.t+=dt,a=clamp(q/.42),v=a*a*(3-2*a)
   if(force||this.auto||q>1.53){this.contact=null;p.act='';p.age=9}
   else{
    let yaw=c.start+wrap(c.yaw-c.start)*v,x=mix(c.from.x,c.x,v),z=mix(c.from.z,c.z,v)
    if(!bodyHit(p,s,yaw,x,z))Object.assign(p,{x,z,yaw})
    if(old<.59&&q>=.59)this.fx('rasp')
    p.idle=0;friends(this,dt);return
   }
  }
  if(force||look)this.rest=null
  if(range(p,by.butterfly)>1.82)this.metButterfly=false
  if(!this.metButterfly&&!this.rest&&!force&&!look&&!this.auto&&p.idle>.45&&range(p,by.butterfly)<1.18&&this.target()?.id==='butterfly')this.use(by.butterfly)
  if(this.rest==='watch'){
   if(this.t-this.greeting<5.81){p.speed=p.gait=0;friends(this,dt);return}
   this.rest=null
  }
  if(force){this.auto=null;this.path=[];if(this.teach===2)this.teach=0}
  if(this.walkPrompt&&this.walkPrompt<this.t){
   this.walkPrompt=0
   if(this.teach===2&&goal?.id==='swing'&&!this.auto)this.voice('walk')
  }
  this.zoom-=dt;this.lookWait=(this.lookWait||0)-dt;this.trail-=dt
  if(look){
    this.yaw-=lx*dt*2.4*s.settings.turn;this.pitch=clamp(this.pitch+ly*dt*1.15,-.31,.39);this.lookWait=2.4
  }
  if(rolling(p)){friends(this,dt);return}
  if(p.onRamp||!this.auto&&rampEntry(p,s,angle,force)){
    walkRamp(p,this.auto?Math.PI:angle,this.auto?1:force,dt)
    if(p.high!=null)this.say('Follow the boards or walk back down.',2.4)
    friends(this,dt);return
  }
  if(this.auto&&!p.flight){
    const b=this.auto
    if(p.high!=null)hop(p,stable(point(p.x+.86,p.z-.86),s,p.i))
    else if(b.walk&&!b.id?range(p,stable(b,s,p.i))<.55:canReach(p,b,s,b.id==='swing'?1.47:1.19)){
      this.auto=null;p.speed=0
      if(!b.walk)this.use(b,true)
      return
    }else{
      if((this.pathAge-=dt)<=0||!this.path.length){this.path=route(p,b,s,p.i);this.pathAge=.82}
      while(this.path.length>1&&range(p,this.path[0])<.11)this.path.shift()
      let a=this.path[0]
      if(!a||range(a,p)<.058){
        this.auto=null
        if(!b.walk&&canReach(p,b,s,1.84))this.use(b,true)
        else if(!b.walk)this.say('Try the other side')
        return
      }
      angle=bearing(p,a);force=clamp(range(p,a)*1.56,.2,.88)
    }
  }
  if(p.flight)fly(p,dt,s)
  else if(p.high!=null){
   p.gait=0;p.idle+=dt
   // Holding forward after the climb must not launch a jump off the far edge.
   const farEdge=p.high===high.length-1&&s.flags.ramp&&Math.cos(angle)>.6&&Math.sin(angle)>-.5
   if(!farEdge&&force>.46&&p.idle>.3){
    let i=p.high,dir=[high[i-1],high[i+1]].filter(Boolean).sort((a,b)=>Math.cos(angle-bearing(p,b))-Math.cos(angle-bearing(p,a)))[0]
    if(Math.cos(angle-bearing(p,dir))>.13)hop(p,dir);else hop(p,stable(point(p.x+1.35*Math.sin(angle),p.z+1.35*Math.cos(angle)),s,p.i))
    p.idle=0
   }
  }else{
   if(this.zoom>0&&!force){angle=p.yaw+.85*dt*Math.sin(3*this.zoom);force=1}
   let d=advance(p,angle,force*(this.zoom>0?5.5:[3.43,3.53,3.25,3.6][p.i]),dt,s)
   if((this.step-=d)<0){
     this.step=.53;this.fx('paw')
     if(this.weather>.01||range(p,by.boat)<3||range(p,by.mud)<2){
       this.tracks.push({x:p.x,z:p.z,side:this.tracks.length%2,a:p.yaw,t:this.t})
       if(this.tracks.length>38)this.tracks.shift()
     }
   }
  }
  if(this.lookWait<=0&&!look&&(this.auto||force&&this.pref.auto&&my>.3)){
   let delta=wrap(angle-this.yaw)
   this.yaw+=delta*dt*(this.auto?4.3:1.48)*(this.pref.motion?.5:1)
   this.pitch*=Math.exp(-dt)
  }
  friends(this,dt)
  if(goal?.id==='swing'&&!this.foundSwing&&range(p,goal)<2.09){this.foundSwing=true;this.voice('lookSwing')}
  let place=this.nearPlace(p),[,x,z]=places[place]
  if(Math.hypot(p.x-x,p.z-z)<3.2&&(!s.seen.includes(place)||place!==s.landmark)){
    if(!s.seen.includes(place)){s.seen.push(place);this.fx('next')}
    s.landmark=place;this.save()
  }else if(this.t>this.nextSave&&range(s,p)>.3)this.save()
  if(raining(s)){if(this.rainTime<3&&this.rainTime+dt>=3&&this.pref.thunder)this.fx('thunder');this.rainTime+=dt}
  this.weather=mix(this.weather,raining(s)?Math.min(1,this.rainTime/4):0,1-Math.exp(-dt*1.7))
  if(goal){
   let d=range(p,goal)
   if(d<this.lastProgress-.45){this.lastProgress=d;this.idle=this.hint=0}
   else if(!this.rest&&!look&&!this.auto&&!force&&this.lookWait<0)this.idle+=dt
   if(this.idle>75)this.hint=3;else if(this.idle>45)this.hint=2;else if(this.idle>20)this.hint=1
  }
  if(s.toy&&range(p,by.post)<1.36){s.toy=false;s.bed=true;this.fx('squeak');this.save()}
 }
 update(dt,...args){while(dt>.00001){let d=Math.min(1/50,dt);this.tick(d,...args);dt-=d}}
}
