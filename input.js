import {cycle,levels,labels} from './soundscape.js'
import {stories,visitStory} from './stories.js'
import {driveCommand,enter} from './coinQuest.js'
import {crossingInput,Crossing} from './crossing.js'
import {rolling} from './rollover.js'
import {openBook,bookCommand} from './book.js'
import {sceneTitle} from './moments.js'
import {clamp} from './roster.js'
import {huntLevels,places,petNames,book,times,by} from './trail.js'
import {playTire,tireButton} from './tireplay.js'
import {skill,act} from './pack.js'
import {decode} from './store.js'
const dead=x=>Math.abs(x)>.19?(x-.19*Math.sign(x))/.81:0
export function options(g){
 let mode=g.mode,p=g.pref,s=g.s
 let back=['back','↩','Back']
 switch(mode){
 case 'huntWon':case 'huntLobby':case 'huntScores':{
  if(mode==='huntScores')return [...(g.scorePage>1?[['earlier','◀','Earlier']]:[]),...(g.scorePage<g.arcade.hunt.length?[['later','▶','Later']]:[]),back]
  const label=g.s.flags.hunt?'Resume hunt':g.huntLevel===huntLevels?'New hunt':'Play level '+g.huntLevel
  return [['beginHunt','💎',label],...(g.arcade.hunt.length?[['huntScores','🏆','My scores']]:[]),...(mode==='huntWon'&&!g.huntHome?[['huntHouse','🏠','Doghouse games']]:[]),['back','↩',mode==='huntLobby'||g.huntHome?'Doghouse games':'Back to the story']]
 }
 case 'doghouse':return [...g.arcade.menu(),back]
 case 'title':return [...stories.map(o=>[o.id,'',o.name]),['story','📚','Storybook'],['crew','🐶','Friends'],['settings','⚙️','Settings'],...(s.started?[['againStory','🔄','Restart 1']]:[])]
 case 'againStory':return [['back','🔖','Keep my place'],['confirmStory','🔄','Start over']]
 case 'extras':return [['home','🌳','Go to the yard'],['friends','🐾','Call friends'],['stuck','🛟',"I’m stuck"],['crew','🐈','Choose a friend'],['rest','🎾','Pet activities'],['settings','⚙️','Settings'],back]
 case 'library':return [['story','📚','Storybook'],['book','📖','Scrapbook'],['recap','🖼️','Our story so far'],...(g.memories.length?[['memories','🎬','Replay scenes']]:[]),back]
 case 'crew':case 'switch':return petNames.map((name,i)=>['pet'+i,'@'+i,name]).concat([back])
 case 'memories':{
  const ids=g.memories,start=8*g.reelPage
  return [...ids.slice(start,start+8).map(id=>id==='hubcap'?['watch-hubcap','🚗','The brass hubcap']:['watch-'+id,by[id].icon,sceneTitle(id)]),
   ...(start?[['newer','◀','Newer']]:[]),...(start+8<ids.length?[['older','▶','Older']]:[]),back]
 }
 case 'pause':if(g.huntHome&&g.show)return [['back','▶','Continue scene'],['skip','⏭','Skip scene']]
 if(g.huntHome&&!g.show)return [['back','▶','Keep playing'],['leaveHunt','🏠','Doghouse games']]
 if(g.ride)return [['back','▶','Keep playing'],...(g.ride.phase==='sway'?[['hopOff','🐾','Hop off']]:[])]
 if(g.show)return [['back','▶','Continue scene'],['restart','↻','Watch from start'],['skip','⏭','Skip scene'],['title','🏠','Home · Stories']]
 return [['back','▶','Keep playing'],['title','🏠','Home · Stories'],['map','🗺️','Picture map'],['extras','🐾','Friends & help'],['library','📚','Books & movies'],['againStory','🔄','Start over']]
 case 'help':return [['guide','🐾','Show me'],['repeat','🔊','Repeat clue'],['trail','💡','Paw trail'],['walkonly','🚶','Just walk there'],['story','📚','Storybook'],['controls','🎮','Controls'],back]
 case 'far':return [['focus','📍','Go to '+petNames[g.pending]],['bring','🐾','Come here'],back]
 case 'volume':return [...Object.keys(levels).map(k=>['level-'+k,'🔈',labels[k]+' · '+levels[k]*100+'%']),back]
 case 'settings':return [['quiet','🔈','Quiet'],['voice','💬','Story voice'],['captions','🔔','Captions'],['motion','🍃','Less motion'],['large','🔍','Big buttons'],['auto','🎥','Auto camera'],['trail','🐾','Always guide'],['thunder','🌦️','Thunder'],['low','🌱','Low detail'],['swap','🎮','Swap A / X'],['turn','↻','Turn speed'],['export','💾','Save a copy'],['import','📂','Load a copy'],['volume','🔊','Sound levels'],back].map(([a,b,c])=>[a,b,c+(Object.hasOwn(p,a)?'  '+(a==='turn'?p.turn+'×':p[a]?'✓':'—'):'')])
 case 'replace':return [back,['replace','📂','Use this save']]
 case 'end':return [['roam','🐾','Keep exploring'],['replay','🎬','Watch again'],['crew','⭐','Meet the crew']]
 case 'shape':return [['round','🔵','Circle'],['star','⭐','Star'],back]
 case 'trust':return [['sit','❤️','Sit together'],['gift','🎾','Give a ball'],back]
 case 'rest':return [['sit','🐕','Sit'],['nap','💤','Nap'],['roll','🌱','Roll'],['sniff','👃','Sniff'],['shake','💧','Shake'],['pat','🤚','Pet Bewkie'],back]
 case 'nap':return [['sleep','💤','Lie down'],...times.slice(0,s.flags.trade?4:s.flags.evening?3:s.flags.nest?2:1).map((v,i)=>['time'+i,['☀️','🌤️','🌇','🌙'][i],v]),back]
 case 'map':return places.map(([n,x,z,ic],i)=>['walk'+i,ic,n]).concat([g.huntHome?['guide','🐾','Show me']:['gold','🪽','Gold Ring Chase'],back])
 case 'book':return [back]
 default:return [back]
 }
}
export function command(g,a){
 let {mode,s,lead:p}=g
 if(!a)return
 if(g.rally){driveCommand(g,a);return}
 if(mode==='crossing'){crossingInput(g,a);return}
 if(mode==='reader'){bookCommand(g,a);return}
 if(a==='title'&&g.huntHome&&mode==='play'){g.leaveHunt();return}
 if(a==='title'&&mode==='play'&&!g.ride){
  if(!g.show?.replay)g.save()
  g.auto=g.rest=null;g.resume='play';g.showTitle();return
 }
 if(mode==='film'){
  if(a==='pause')g.pause()
  else if(a==='restart'||a==='special')g.restartScene()
  else if(['ok','back','skip'].includes(a)&&g.show?.t>.28)g.endScene()
  return
 }
 if(mode==='play'){
  if(g.huntHome){
   if(a==='help'){g.guide();return}
   if(a==='map'){g.page('map');return}
   if(!['ok','pause','back','camera','stop','guide'].includes(a))return
  }
  if(rolling(p)&&a!=='pause'&&a!=='camera')return
  if(g.ride){
    if(a==='pause')g.pause()
    else if(['ok','back','special'].includes(a))tireButton(g,a!=='special')
    return
  }
  if((a==='ok'||a==='special')&&g.tireReady){playTire(g,a==='special');return}
  if(a==='restart'){g.replay(g.memories[0]);return}
  if(a==='pause'){g.pause();return}
  if(a==='help'){g.help();return}
  if(a==='story'){openBook(g);return}
  if(g.pickleBeat!=null&&['back','skip','stop'].includes(a)){
    g.pickleBeat=null;g.voice(null);g.until=0;return
  }
  if(a==='back'||a==='camera'){g.auto=null;g.face();return}
  if(a==='switch'){g.page('switch');g.focus=s.pet;g.voice('switch');return}
  if(a==='special'){g.rest=null;let o=g.target();if(o&&(o.pet===p.i||o.id==='flap'))g.use(o);else skill(g);return}
  if(a==='ok'){g.use();return}
  if(a==='guide'){g.guide();return}
  if(a==='stop'){g.auto=null;g.rest=null;return}
  if(a==='map'){g.resume='play';g.page('map');return}
  if(a.startsWith('pet'))g.choose(+a.at(-1))
  return
 }
 const list=options(g),n=list.length
 if(['left','right','up','down'].includes(a)){
  let sign=['left','up'].includes(a)?-1:1,step=['up','down'].includes(a)?g.cols||1:1
  g.focus=(g.focus+sign*step+n)%n;g.orbit=0;g.fx('next');return
 }
 if(a==='ok')a=list[g.focus]?.[0]
 if(mode==='volume'){
   if(a?.startsWith('level-')){cycle(a.slice(6));g.fx('confirm')}
   else if(a==='back'||a==='pause')g.page('settings')
   return
 }
 if(a==='volume'){g.page('volume');return}
 if(a&&a!=='back'&&a!=='pause')g.fx('confirm')
 if(['huntWon','huntLobby','huntScores'].includes(mode)){
  if(a==='huntHouse'){g.page('doghouse');return}
  if(a==='beginHunt')g.startHunt(mode==='huntLobby')
  if(a==='huntScores'){g.scorePage=g.arcade.hunt.length;g.scoreFrom=mode;g.page('huntScores')}
  if(a==='earlier'||a==='later'){g.scorePage+=a==='earlier'?-1:1;g.focus=0}
  if(a==='back'||a==='pause'){
   if(mode==='huntLobby')g.page('doghouse')
   else if(mode==='huntScores')g.page(g.scoreFrom)
   else g.leaveHunt()
  }
  return
 }
 if(mode==='pause'&&a==='leaveHunt'){g.leaveHunt();return}
 if(mode==='doghouse'){
  if(a==='back'||a==='pause')g.page('play')
  else if(a==='post'){g.crossing=new Crossing(g.arcade.post.length+1);g.page('crossing')}
  else if(g.arcade.open.has(a)){
   g.focus=list.findIndex(o=>o[0]===a)
   if(a==='hunt')g.page('huntLobby')
   else if(a==='car')enter(g)
   else if(a==='gold')g.fly?.(true)
   else {g.save();location.replace('./rescue.html?doghouse='+a)}
  }
  return
 }
 if(mode==='map'&&a==='gold'){g.page('play');g.fly?.(true);return}
 if(a==='pause')a='back'
 if(a==='title'&&mode==='pause'&&!g.ride){
  if(!g.show?.replay)g.save()
  g.auto=g.rest=null;g.resume='play';g.showTitle();return
 }
 if(mode==='pause'&&g.ride){g.page('play');if(a==='hopOff')tireButton(g,true);return}
 if(a==='back'){
   if(mode==='title')return
   if(mode==='againStory'){g.page(g.restartOrigin||'pause');return}
   if(mode==='extras'||mode==='library'){g.page('pause');return}
   if(mode==='memories'){g.page('library');return}
   if(mode==='pause'&&g.rescue&&!g.show){g.home(true);return}
   if(mode==='pause')g.page(g.resume||'play')
   else if(mode==='settings'||mode==='crew')g.page(g.previous||'title')
   else if(['book','map','rest','nap'].includes(mode))g.page('play')
   else if(mode==='replace')g.page('settings')
   else g.page('play')
   return
 }
 if(mode==='pause'&&g.show){
   if(a==='restart')g.restartScene()
   else if(a==='skip')g.endScene()
   return
 }
 if(mode==='memories'){
   if(a.startsWith('watch-'))g.replay(a.slice(6))
   else if(a==='older'||a==='newer'){g.reelPage+=a==='older'?1:-1;g.page(mode)}
   return
 }
 if(a==='againStory'&&(mode==='title'||mode==='pause')){g.restartOrigin=mode;g.page('againStory');return}
 if(a==='confirmStory'&&mode==='againStory'){g.restartStory();openBook(g,'intro');return}
 if(a==='library'||a==='extras'){g.page(a);return}
 if(a==='memories'){g.reelPage=0;g.page('memories');return}
 if(a==='story'||a==='recap'||a==='controls'){openBook(g,a==='controls'?'help':a);return}
 if(a==='walkonly'){if(g.goal)g.guide({...g.goal,walk:true});else g.page('play');return}
 if(a!=='go'&&stories.some(story=>story.id===a)){g.openingRescue=true;visitStory(a);return}
 if(a==='go'){if(s.started)g.start();else openBook(g,'intro')}

 else if(a==='settings'||a==='crew'){g.previous=mode;g.page(a);if(a==='crew'){g.focus=s.pet;g.voice('switch')}}
 else if(a?.startsWith('pet')){
  if(!s.started){s.pet=+a.at(-1);openBook(g,'intro')}else g.choose(+a.at(-1))
 }
 else if(Object.hasOwn(g.pref,a)&&mode==='settings'){
   g.pref[a]=a==='turn'?({1:1.5,1.5:.6,.6:1})[g.pref.turn]:!g.pref[a];g.save();g.fx('tap')
 }
 else if(a==='guide')g.guide()
 else if(a==='repeat'||a==='trail'){g.trail=50;g.page('play');g.face();g.cue(true)}
 else if(a==='roam')g.roam()
 else if(a==='replay'){g.returnPet=s.pet;g.sceneStart('finish')}
 else if(a==='focus')g.choose(g.pending,true)
 else if(a==='bring')g.bring(g.pending)
 else if(a==='home')g.home()
 else if(a==='friends'){g.collect=15;g.page('play');g.say('Here, friends!');g.fx('whistle')}
 else if(a==='stuck'){g.pack.forEach(f=>{f.flight=null;f.high=null});g.show=null;g.restore(s);g.guide()}
 else if(a==='export'){
   const l=document.createElement('a');l.download='my-adventure.json';l.href=URL.createObjectURL(new Blob([JSON.stringify(g.s)],{type:'application/json'}));l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)
 }else if(a==='import')document.querySelector('#file').click()
 else if(a==='replace'&&g.imported)g.restore(g.imported)
 else if(mode==='shape'||mode==='trust'){
   if(mode==='shape'&&a!==g.puzzle.id){g.voice('shape');g.focus=1-g.focus;g.wiggle=g.t;return}
   g.gift=a==='gift';g.page('play');g.complete(g.puzzle)
 }else if(a==='pat'){g.page('play');g.complete(by.pet)}
 else if(a==='sleep'||a==='sit'){g.page('play');g.rest=a;g.auto=null}
 else if(a==='roll'){
   g.page('play')
   if(rolling(p))return
   if(p.flight||p.onRamp||p.high!=null||g.ride){g.say('Find a spot on the ground to roll!');return}
   g.auto=g.contact=g.rest=null
   p.gait=p.speed=p.idle=g.idle=0
   act(p,a);g.fx('snort')
 }
 else if(a==='sniff'||a==='shake'){g.page('play');act(p,a);g.fx('snort')}
 else if(a.startsWith('time')){s.time=+a.at(-1);g.save();g.page('play');g.rest='sleep'}
 else if(a.startsWith('walk')){let [,x,z]=places[+a.slice(4)];g.guide({x,z,walk:true})}
 else if(['map','rest','nap','book','controls'].includes(a))g.page(a)
}
const keys={home:'title',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right',enter:'ok',e:'ok',escape:'pause',' ':'special',h:'help',b:'story',q:'back',r:'restart',tab:'switch',1:'pet0',2:'pet1',3:'pet2',4:'pet3',m:'map'}
export class Input{
 constructor(g,unlock=()=>{}){this.g=g;this.unlock=unlock;this.index=null;this.active=true;this.clear()}
 clear(){
  this.pedals=new Map();this.keys=new Set();this.stick=null;this.pointer=null;this.pressed=[];this.ready=false;this.dir='';this.serial=this.g.serial;this.pad=[0,0,0,0]
 }
 send(a){if(!this.active||!a)return;this.unlock();command(this.g,a);if(this.serial!==this.g.serial)this.clear()}
 key(k,down=true,shift=false){
  k=k.toLowerCase();let a=keys[k];if(!a)return false
  // A scene can finish between input ticks. Clear the old page before storing
  // the very first movement key pressed in the new one.
  if(this.serial!==this.g.serial)this.clear()
  if(!down)this.keys.delete(a)
  else if(!this.keys.has(a)){this.g.device='key';this.keys.add(a)
    this.send(k==='tab'&&!this.g.inPlay&&this.g.mode!=='reader'?(shift?'left':'right'):a)}
  return true
 }
 blur(){this.active=false;this.g.pause();this.clear()}
 wake(){this.active=true;this.clear()}
 tick(dt,pad){
  let g=this.g
  if(!this.active)return
  if(this.serial!==g.serial)this.clear()
  if(!pad?.connected&&this.index!==null){this.index=null;g.pause();this.clear();return}
  if(pad?.connected){
   if(this.index!==pad.index){this.clear();this.index=pad.index}
   let v=pad.axes.slice(0,4).map(dead),down=i=>!!pad.buttons[i]?.pressed
   let press=[0,1,2,3,9,12,13,14,15].map(down)
   if(!this.ready){
    // A menu may appear mid-stride. Latch held inputs, but let a fresh
    // button press work even if the player hasn't centered both sticks.
    if(g.rally)this.ready=!(press.some(Boolean)||v.some(Boolean)||[6,7].some(i=>pad.buttons[i]?.value>.08))
    else if(!g.inPlay&&g.mode!=='film'){
     this.pressed=press
     this.dir=Math.max(Math.abs(v[0]),Math.abs(v[1]))>.25?'held':''
     this.ready=true
    }else this.ready=!(press.some(Boolean)||v.some(Boolean))
   }
   else{
    this.pad=v
    if(v.some(Boolean)||press.some(Boolean))g.device='pad'
    let driving=g.rally?.phase==='drive'&&!g.rally.paused
    let swap=g.pref.swap&&(g.inPlay||g.rally)
    let actions=[swap?'special':'ok','back',swap?'ok':'special','switch','pause',g.inPlay||driving?'help':'up','down','left','right']
    for(let i=0;i<press.length;i++)if(press[i]&&!this.pressed[i]){this.pressed=press;this.send(actions[i]);return}
    this.pressed=press
    let d=Math.max(Math.abs(v[0]),Math.abs(v[1]))>.45?Math.abs(v[0])>Math.abs(v[1])?v[0]<0?'left':'right':v[1]<0?'up':'down':''
    if(!g.inPlay&&!driving&&d&&!this.dir)this.send(d)
    if(d||Math.max(Math.abs(v[0]),Math.abs(v[1]))<.25)this.dir=d
   }
  }
  let k=a=>+this.keys.has(a),x=k('right')-k('left')+this.pad[0]+(this.stick?.u||0),y=k('up')-k('down')-this.pad[1]+(this.stick?.v||0)
  if(g.rally){
   if(pad?.connected&&!this.ready)return
   for(const a of this.pedals.values()){x+=+(a==='right')-+(a==='left');y+=+(a==='up')-+(a==='down')}
   if(this.ready&&pad){
    const value=i=>pad.buttons[i]?.value||+!!pad.buttons[i]?.pressed
    x+=value(15)-value(14);y+=value(7)-value(6)-value(13)
    if(value(7)||value(6))g.device='pad'
   }
  }
  g.update(dt,x,y,this.pad[2],this.pad[3])
 }
 bind(canvas){
  let g=this.g
  addEventListener('keydown',e=>{if(g.mode==='reader'&&e.key==='Tab')return
   if(g.mode==='reader'&&e.key===' '&&e.target.tagName==='BUTTON')return
   if(!e.ctrlKey&&!e.altKey&&!e.metaKey){
     if(e.repeat){if(e.key==='Tab')e.preventDefault();return}
     if(this.key(e.key,true,e.shiftKey))e.preventDefault()
   }})
  addEventListener('keyup',e=>this.key(e.key,false))
  addEventListener('blur',()=>this.blur());addEventListener('focus',()=>this.wake())
  document.addEventListener('visibilitychange',()=>document.hidden?this.blur():this.wake())
  document.querySelector('#file').onchange=async e=>{
    let f=e.target.files[0];if(!f)return
    g.imported=f.size<32000&&decode(await f.text());e.target.value=''
    if(g.imported)g.page('replace');else{g.page('play');g.say('That save needs another try.')}
  }
  const pos=e=>({x:e.clientX*g.W/innerWidth,y:e.clientY*g.H/innerHeight,id:e.pointerId})
  canvas.onpointerdown=e=>{
   if(e.button!==0)return
   if(this.serial!==g.serial)this.clear()
   this.unlock();canvas.setPointerCapture(e.pointerId);g.device=e.pointerType==='touch'?'touch':'key'
   const p=pos(e),a=g.buttons.find(b=>Math.abs(b.x-p.x)<=b.w/2&&Math.abs(b.y-p.y)<=b.h/2)
   if(g.rally?.phase==='drive'&&!g.rally.paused&&['left','right','up','down'].includes(a?.a)){this.pedals.set(p.id,a.a);return}
   if(a){this.send(a.a);return}
   if((g.inPlay||g.rally?.phase==='drive')&&p.x<g.W*.46&&p.y>g.H*.27){this.stick=p;return}
   this.pointer=p
  }
  canvas.onpointermove=e=>{
   let p=pos(e),b=this.stick
   if(b?.id===p.id){b.u=clamp((p.x-b.x)/63,-1,1);b.v=clamp((b.y-p.y)/63,-1,1)}
   if(this.pointer?.id===p.id){
    let dx=(p.x-this.pointer.x)*.008*g.pref.turn,dy=(p.y-this.pointer.y)*.006
    if(g.inPlay){g.yaw+=dx;g.pitch=clamp(g.pitch-dy,-.31,.39);g.lookWait=3;g.idle=0}
    else g.orbit+=dx
    this.pointer=p
   }
  }
  canvas.onpointercancel=canvas.onpointerup=e=>{this.pedals.delete(e.pointerId);if(this.stick?.id===e.pointerId)this.stick=null;if(this.pointer?.id===e.pointerId)this.pointer=null}
 }
}
