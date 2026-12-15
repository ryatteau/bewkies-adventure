import {clamp} from './roster.js'
import {places,petNames,book,times,by} from './trail.js'
import {skill,act} from './pack.js'
import {decode} from './store.js'
const dead=x=>Math.abs(x)>.19?(x-.19*Math.sign(x))/.81:0
export function options(g){
 let mode=g.mode,p=g.pref,s=g.s
 let back=['back','↩','Back']
 switch(mode){
 case 'title':return [['go','▶',s.started?'Continue':'Play'],['crew','🐾','Meet the crew'],['settings','⚙️','Settings']]
 case 'crew':case 'switch':return petNames.map((name,i)=>['pet'+i,'@'+i,name]).concat([back])
 case 'pause':return [['back','▶','Back to my adventure'],['home','🏡','Take me home'],['friends','🐾','Find my friends'],['stuck','🛟',"I’m stuck"],['map','🗺️','Picture map'],['book','📖','Scrapbook'],['rest','🌿','Pet activities'],['settings','⚙️','Settings'],['crew','🐈','Meet the crew'],['title','⭐','Title screen'],...(s.flags.finish?[['replay','🎬','Watch again']]:[])]
 case 'help':return [['guide','🐾','Show me'],['repeat','🔊','Repeat clue'],['trail','💡','Paw trail'],['controls','🎮','Controls'],back]
 case 'far':return [['focus','📍','Go to '+petNames[g.pending]],['bring','🐾','Come here'],back]
 case 'settings':return [['quiet','🔈','Quiet'],['voice','💬','Story voice'],['captions','🔔','Captions'],['motion','🍃','Less motion'],['large','🔍','Big buttons'],['auto','🎥','Auto camera'],['trail','🐾','Always guide'],['thunder','🌦️','Thunder'],['low','🌱','Low detail'],['swap','🎮','Swap A / X'],['turn','↻','Turn speed'],['export','💾','Save a copy'],['import','📂','Load a copy'],back].map(([a,b,c])=>[a,b,c+(Object.hasOwn(p,a)?'  '+(a==='turn'?p.turn+'×':p[a]?'✓':'—'):'')])
 case 'replace':return [back,['replace','📂','Use this save']]
 case 'end':return [['roam','🐾','Keep exploring'],['replay','🎬','Watch again'],['crew','⭐','Meet the crew']]
 case 'shape':return [['round','🔵','Circle'],['star','⭐','Star'],back]
 case 'trust':return [['sit','❤️','Sit together'],['gift','🎾','Give a ball'],back]
 case 'rest':return [['sit','🐕','Sit'],['nap','💤','Nap'],['roll','🌱','Roll'],['sniff','👃','Sniff'],['shake','💧','Shake'],['pat','🤚','Pet Bewkie'],back]
 case 'nap':return [['sleep','💤','Lie down'],...times.slice(0,s.flags.trade?4:s.flags.evening?3:s.flags.nest?2:1).map((v,i)=>['time'+i,['☀️','🌤️','🌇','🌙'][i],v]),back]
 case 'map':return places.map(([n,x,z,ic],i)=>['walk'+i,ic,n]).concat([back])
 case 'book':return [back]
 default:return [back]
 }
}
export function command(g,a){
 let {mode,s,lead:p}=g
 if(!a)return
 if(mode==='film'){
  if(a==='pause')g.pause()
  else if(['ok','back','skip'].includes(a)&&g.age>.28)g.endScene()
  return
 }
 if(mode==='play'){
  if(a==='pause'){g.pause();return}
  if(a==='help'){g.help();return}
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
 if(a==='pause')a='back'
 if(a==='back'){
   if(mode==='title')return
   if(mode==='pause'&&g.rescue){g.home(true);return}
   if(mode==='pause')g.page(g.resume||'play')
   else if(mode==='settings'||mode==='crew')g.page(g.previous||'title')
   else if(['book','map','rest','nap'].includes(mode))g.page('play')
   else if(mode==='replace')g.page('settings')
   else g.page('play')
   return
 }
 if(a==='go')g.start()
 else if(a==='title')g.showTitle()
 else if(a==='settings'||a==='crew'){g.previous=mode;g.page(a);if(a==='crew'){g.focus=s.pet;g.voice('switch')}}
 else if(a?.startsWith('pet'))g.choose(+a.at(-1))
 else if(Object.hasOwn(g.pref,a)&&mode==='settings'){
   g.pref[a]=a==='turn'?({1:1.5,1.5:.6,.6:1})[g.pref.turn]:!g.pref[a];g.save();g.fx('tap')
 }
 else if(a==='guide')g.guide()
 else if(a==='repeat'||a==='trail'){g.trail=50;g.page('play');g.face();g.cue()}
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
 else if(a==='sniff'||a==='roll'||a==='shake'){g.page('play');act(p,a);g.fx('snort')}
 else if(a.startsWith('time')){s.time=+a.at(-1);g.save();g.page('play');g.rest='sleep'}
 else if(a.startsWith('walk')){let [,x,z]=places[+a.slice(4)];g.guide({x,z,walk:true})}
 else if(['map','rest','nap','book','controls'].includes(a))g.page(a)
}
const keys={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right',enter:'ok',e:'ok',escape:'pause',' ':'special',h:'help',q:'back',tab:'switch',1:'pet0',2:'pet1',3:'pet2',4:'pet3',m:'map'}
export class Input{
 constructor(g,unlock=()=>{}){this.g=g;this.unlock=unlock;this.index=null;this.active=true;this.clear()}
 clear(){
  this.keys=new Set();this.stick=null;this.pointer=null;this.pressed=[];this.ready=false;this.dir='';this.serial=this.g.serial;this.pad=[0,0,0,0]
 }
 send(a){if(!this.active||!a)return;this.unlock();command(this.g,a);if(this.serial!==this.g.serial)this.clear()}
 key(k,down=true){
  k=k.toLowerCase();let a=keys[k];if(!a)return false
  if(!down)this.keys.delete(a)
  else if(!this.keys.has(a)){this.g.device='key';this.keys.add(a);this.send(a)}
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
   if(!this.ready)this.ready=!(press.some(Boolean)||v.some(Boolean))
   else{
    this.pad=v
    if(v.some(Boolean)||press.some(Boolean))g.device='pad'
    let swap=g.pref.swap&&g.inPlay
    let actions=[swap?'special':'ok','back',swap?'ok':'special','switch','pause',g.inPlay?'help':'up','down','left','right']
    for(let i=0;i<press.length;i++)if(press[i]&&!this.pressed[i]){this.pressed=press;this.send(actions[i]);return}
    this.pressed=press
    let d=Math.max(Math.abs(v[0]),Math.abs(v[1]))>.45?Math.abs(v[0])>Math.abs(v[1])?v[0]<0?'left':'right':v[1]<0?'up':'down':''
    if(!g.inPlay&&d&&d!==this.dir)this.send(d)
    this.dir=d
   }
  }
  let k=a=>+this.keys.has(a),x=k('right')-k('left')+this.pad[0]+(this.stick?.u||0),y=k('up')-k('down')-this.pad[1]+(this.stick?.v||0)
  g.update(dt,x,y,this.pad[2],this.pad[3])
 }
 bind(canvas){
  let g=this.g
  addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&this.key(e.key))e.preventDefault()})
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
   this.unlock();canvas.setPointerCapture(e.pointerId);g.device=e.pointerType==='touch'?'touch':'key'
   const p=pos(e),a=g.buttons.find(b=>Math.abs(b.x-p.x)<=b.w/2&&Math.abs(b.y-p.y)<=b.h/2)
   if(a){this.send(a.a);return}
   if(g.inPlay&&p.x<g.W*.46&&p.y>g.H*.27){this.stick=p;return}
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
  canvas.onpointercancel=canvas.onpointerup=e=>{if(this.stick?.id===e.pointerId)this.stick=null;if(this.pointer?.id===e.pointerId)this.pointer=null}
 }
}
