import {all,by,petNames,next,available,record,range,bearing,wrap,places,raining,chapters,times,book} from './trail.js'
import {point,advance,stable,clear,ground,high,nearest,hop,fly,route} from './routes.js'
import {group,skill,friends,act} from './pack.js'
import {clamp,mix} from './roster.js'
export const lengths={squeak:3.45,flap:2.5,tiny:2.7,nest:3.9,robot:8,prism:3,socks:5,picnic:4,race:5,otis:5,possum:4,mirror:3,pet:3.4,trade:3,boat:4,bell:5,trust:5,basket:5,mud:3,finish:12,carry:1.8,evening:2,cart:2.4,scout:2.3,wheel:2.1,awning:2.6,shelf:2.4,geese:3,hens:3,juke:4,chute:2.2,dig:2.5,leaves:2.5,petal:2.6,ramp:2.3,turn:2.44,porch:2.1,dry:1.91,scent:1.98,canopy:2,peg:1.8,lead:1.9,wave:2.1}
export const custom=['round','star','trust']
export class Adventure{
 constructor(db,fx=()=>{},voice=()=>{}){
  this.db=db;this.fx=fx;this.voice=voice;this.s=db.read();this.pack=group(this.s)
  this.t=this.serial=this.orbit=this.pitch=this.yaw=this.idle=this.trail=this.zoom=this.collect=this.rainTime=0
  this.device='key';this.page('title');this.rescue=null;this.lastProgress=1e5;this.nextSave=0
  this.rainTime=raining(this.s)?3:0;this.weather=0;this.hint=0;this.msg='';this.until=0;this.log=[];this.tracks=[];this.step=0
 }
 get lead(){return this.pack[this.s.pet]}
 get pref(){return this.s.settings}
 get goal(){let o=next(this.s);return o?.id==='trade'&&this.s.time<2?{...by.evening,id:'night',text:'Nap until evening'}:o}
 get inPlay(){return this.mode==='play'}
 get scene(){return this.show?.id}
 page(mode){this.serial++;this.mode=mode;this.focus=0;this.buttons=[];this.age=0}
 say(text,d=2.5){this.msg=text;this.until=this.t+d}
 cue(){if(this.goal)this.voice(this.goal.id)}
 save(){
  let p=this.lead,s=this.s
  if(p.high==null&&!p.flight){s.x=p.x;s.z=p.z;s.safe=[p.x,p.z]}
  this.db.save(s);this.nextSave=this.t+4
 }
 pause(){if(this.inPlay||this.mode==='film'){this.save();this.resume=this.mode;this.page('pause')}}
 face(o=this.goal){this.yaw=o?bearing(this.lead,o):this.lead.yaw;this.pitch=0;this.lookWait=0;this.resetCamera=true}
 showTitle(){this.show=null;this.page('title')}
 start(){
  let s=this.s
  if(!s.started){this.pack=group(s);s.started=true;this.teach=1}
  this.page('play');this.save();this.face();this.cue();this.trail=9;this.idle=0
  if(this.db.recovered)this.say('Found your backup 🐾')
 }
 restore(s){this.s=s;this.pack=group(s);this.show=null;this.auto=null;this.save();this.start()}
 bring(i){
  let p=this.pack[i],a=this.lead
  if(i!==this.s.pet){p.job=stable(point(a.x+1.4,a.z+.6),this.s,i);act(p,'come',-5)}
  this.collect=8;this.page('play')
 }
 choose(i,force=false){
  const p=this.pack[i]
  if(this.s.started&&!force&&range(p,this.lead)>7){this.pending=i;this.page('far');return}
  this.s.pet=i;this.auto=null;this.trail=6;this.idle=0;this.rest=null;this.zoom=0;this.show=null
  if(!this.s.started)this.pack=group(this.s)
  this.save();this.start();this.say(petNames[i]+'  •  '+places[this.nearPlace(p)][0],1.65)
 }
 nearPlace(p){return nearest(places.map(([,x,z],i)=>({x,z,i})),p).i}
 target(){
  let p=this.lead,o=this.goal
  if(p.flight)return
  if(o&&range(o,p)<1.85)return o
  if(p.high!=null)return
  return nearest(all.filter(x=>available(this.s,x)&&range(x,p)<1.38&&clear(p,x,this.s,p.i,.015)),p)||
    nearest(all.filter(x=>available(this.s,x)&&range(x,p)<1.16),p)
 }
 help(){this.trail=50;this.face();this.voice('help');this.page('help')}
 guide(obj=this.goal){
  this.page('play');this.rest=null;this.trail=50;this.idle=0;this.hint=0
  if(!obj){this.say('Explore with friends!');return}
  this.auto=obj;this.path=[];this.pathAge=0;this.face(obj);this.s.assistance++;this.voice(obj.id in by||obj.id==='night'?obj.id:'walk')
 }
 hop(){
  let p=this.lead
  if(p.flight)return
  if(p.high!=null){hop(p,stable(point(p.x+1.4,p.z-.3),this.s,p.i));return}
  let a=this.yaw,d=point(p.x+Math.sin(a)*1.35,p.z+Math.cos(a)*1.35)
  if(clear(p,d,this.s,p.i))hop(p,{...d,y:ground(d.x,d.z)})
  else{act(p,'look');this.fx('tap')}
 }
 use(o=this.target(),assist=false){
  let p=this.lead,s=this.s
  if(this.rest){this.rest=null;return}
  if(!o){if(p.high!=null)skill(this);else if(p.i===1&&range(nearest(high,p),p)<2.6)skill(this);else this.hop();return}
  if(range(p,o)>1.88&&!assist){this.guide(o);return}
  let {id}=o
  if(id==='nap'){this.page('nap');return}
  if(id==='night'){s.time=2;this.cue();this.save();return}
  if(id==='post'){this.page('book');return}
  if(id==='toy'){s.toy=!s.toy;s.bed=false;this.fx('squeak');this.save();return}
  if(id==='butterfly'){this.rest='watch';act(p,'look');return}
  if(id==='scratch'){act(p,'scratch');this.fx('paw');return}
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
  if(!record(s,id))return
  this.auto=null;this.idle=0;this.hint=0;this.lastProgress=1e5;this.trail=8
  let actor=o.pet<0?p:this.pack[o.pet]
  if(actor!==p){actor.job=point(o.x-.74,o.z-.12);actor.wait=0}
  act(actor,id);this.fx(fx);p.speed=0
  if(range(p,o)>.12)p.yaw=bearing(p,o)
  this.flash={x:o.x,z:o.z,pet:actor.i,time:this.t,icon:o.icon}
  if(id==='panel')this.rainTime=0
  if(old!==s.chapter)this.log.push({from:old,to:s.chapter,time:this.t})
  if(id==='finish')this.returnPet=s.pet
  this.save()
  if(lengths[id]){
    this.sceneStart(id,old!==s.chapter);return
  }
  if(after)this.say(after)
  if(old!==s.chapter)this.arrive()
  else if(o.chapter>0)this.cue()
 }
 arrive(){
  this.say((this.s.chapter<11?chapters[this.s.chapter-1]:'Keep exploring'),2.9)
  this.fx('choose');this.cue()
 }
 sceneStart(id,change=false){
  this.show={id,t:0,change,lead:this.s.pet,who:this.s.pet,beat:0}
  this.page('film');this.auto=null
 }
 endScene(){
  let {id,change}=this.show
  this.show=null;this.resetCamera=true;this.page('play');this.trail=7;this.idle=0
  for(let a of this.pack)if(a.act===id)a.age=5
  if(id==='finish'){
   this.page('end');return
  }
  if(id==='bell'){this.collect=6;this.zoom=0}
  if(id==='ramp'&&this.lead.high!=null)hop(this.lead,point(32,25.7))
  if(id==='squeak'){this.teach=2;this.walkPrompt=this.t+3}
  if(id==='trust')this.s.toy=false
  if(change)this.arrive()
  else if(by[id].chapter>0)this.cue()
  this.face();this.save()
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
  this.age+=dt
  if(['title','crew'].includes(this.mode)){this.t+=dt;this.orbit+=lx*dt*2;return}
  if(!this.inPlay&&this.mode!=='film')return
  this.t+=dt
  if(this.mode==='film'){
   let sh=this.show,id=sh.id,old=sh.t,t=sh.t+=dt
   for(let [n,k] of ({finish:[[4.55,'snore'],[6.7,'snort'],[9.7,'tap']],tiny:[[1.42,'squeak']],squeak:[[1.3,'paw']],bell:[[3.2,'pant']],pet:[[1.34,'huff']]}[id]||[]))if(old<n&&t>=n)this.fx(k)
   if(t>=lengths[id])this.endScene()
   return
  }
  const s=this.s,p=this.lead,goal=this.goal,look=Math.abs(lx)+Math.abs(ly)>.01
  let force=Math.min(1,Math.hypot(mx,my)),angle=force?this.yaw-Math.atan2(mx,my):p.yaw
  if(force||look)this.rest=null
  if(force){this.auto=null;this.path=[];if(this.teach===2)this.teach=0}
  if(this.walkPrompt&&this.walkPrompt<this.t){
   this.walkPrompt=0
   if(this.teach===2&&goal?.id==='swing'&&!this.auto)this.voice('walk')
  }
  this.zoom-=dt;this.lookWait=(this.lookWait||0)-dt;this.trail-=dt
  if(look){
    this.yaw-=lx*dt*2.4*s.settings.turn;this.pitch=clamp(this.pitch+ly*dt*1.15,-.31,.39);this.lookWait=2.4
  }
  if(this.auto&&!p.flight){
    const b=this.auto
    if(p.high!=null)hop(p,stable(point(p.x+.86,p.z-.86),s,p.i))
    else if(range(p,b)<(b.walk?.54:1.05)){
      this.auto=null;p.speed=0
      if(!b.walk)this.use(b,true)
      return
    }else{
      if((this.pathAge-=dt)<=0||!this.path.length){this.path=route(p,b,s,p.i);this.pathAge=.82}
      while(this.path.length>1&&range(p,this.path[0])<.11)this.path.shift()
      let a=this.path[0]
      if(!a||range(a,p)<.058){this.auto=null;this.say('Try the other side');return}
      angle=bearing(p,a);force=clamp(range(p,a)*1.56,.2,.88)
    }
  }
  if(p.flight)fly(p,dt,s)
  else if(p.high!=null){
   p.gait=0;p.idle+=dt
   if(force>.46&&p.idle>.3){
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
