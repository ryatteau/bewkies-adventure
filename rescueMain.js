import {levels,labels,cycle} from './soundscape.js'
import {clue,hollow} from './ramble.js'
import {arcade} from './doghouse.js'
import {nearRocks,stackName} from './rockStack.js'
import {rockPlay} from './rockPlay.js'
import {movieNight,atDoor} from './cabinTV.js'
import {stories,cover,directPlay,visitStory,restartReminder} from './stories.js'
import {pictureMap} from './forestMap.js'
import {launchFlight,reviewPet} from './goldPlay.js'
import {Rescue,pets,skills,chapters,prizes,awards,pagesWon,loadDur,homeSpots,finds} from './rescueTrail.js'
import {course} from './rapids.js'
import {walls,burrow} from './forest.js'
import {caption} from './rescueCinema.js'
import {pages} from './rescueBook.js'
import {pages as first,recap} from './book.js'
import {story} from './trail.js'
import {Saves} from './store.js'
import {audio} from './rescueAudio.js'
import {view} from './rescueView.js'

const $=id=>document.getElementById(id),canvas=$('scene'),shade=$('shade'),card=$('card'),hud=$('hud')
let db
try{db=localStorage}catch{}
const g=new Rescue(db,walls,(k,v)=>sound.play(k,v)),sound=audio(g)
if(!g.s.started&&matchMedia('(prefers-reduced-motion: reduce)').matches)g.s.less=true
const prior=new Saves(db).read()
const games=arcade(db,prior)
const request=new URL(location.href).searchParams.get('doghouse')
const visiting=games.open.has(request)&&['river','rocks','toys','movie'].includes(request)
function stack(){games.unlock('rocks');clear();drag=null;g.rocks=rockPlay(g,hud,sound,clear,rockScores)}
function cinema(){games.unlock('movie');clear();drag=null;movieNight(g,hud,clear,action)}
const rockSwap=()=>!!(prior.settings?.swap||g.s.swap)
const original=first.slice(0,4).map(([id,title,a,b])=>({title,text:a+' '+b,art:'./assets/book/'+id+'.webp'}))
for(let i=0;i<10;i++)if(story.some(o=>o.chapter===i+1&&prior.flags[o.id])&&prior.chapter>i){
 const r=recap(prior,i)
 original.push({title:r.heading,text:r.memory,art:'./assets/book/'+r.image+'.webp'})
}
let recordLevel=1
let gameView,active=true,pad=false,buttons=[],page=0,book=[],previous='',readerOrigin='',backAction,dirty=true
const keys=new Set(),stick=[0,0]
function clear(){keys.clear();stick.fill(0);$('stick').firstElementChild.style.transform=''}
const greeting=new Audio()
function rockScores(){
 recordLevel=Math.min(g.rocks.records.length,g.rocks.game.number)
 panel('rockRecords')
}
function canBoard(){
 return g.mode==='play'&&!g.home&&!g.busy&&!g.nav&&g.p.z>37.18&&g.dist(Math.max(3,Math.min(7,g.p.x)),37.9)<2.6
}
function canTalk(){
 return g.mode==='play'&&!g.home&&!g.busy&&!g.nav&&g.dist(burrow.x,burrow.z)<2.95
}
function panel(name){g.rocks?.pause(!!name);if(name)g.cabin?.tv.pause();greeting.pause();clear();g.menu(name);dirty=true}
function close(){panel('')}
function start(){clear();g.start();dirty=true}
function home(){clear();g.goHome();dirty=true}
function storyHome(){
 if(g.mode==='play')g.save()
 g.mode='title';g.home=false;g.reset();panel('title')
}
function playTrail(){if(g.s.started)start();else panel('starter')}
let restartOrigin='title'
function restart(){restartOrigin=g.panel;panel('againStory')}
const pictures={
 'Restart run':'🔄','Celebrate at home':'🎉','Explore the clearing':'🌳','Keep playing':'▶️','Home · Stories':'🏠','Garden':'🌷','Return to trail':'🌲','Picture map':'🗺️',
 'Play together':'🧸','Start over':'🔄','Keep my place':'🔖','Restart 2':'🔄','Settings':'⚙️',
 'Storybooks':'📚','Replay scenes':'🎬','Dress up':'🎀','Play fetch':'🎾','Decorate':'🌻','Gold Ring Chase':'🎈',
 'Pet a friend':'❤️','Back':'↩️','Watch from start':'⏪','Skip scene':'⏭️','Read my page':'📖',
 'Watch again':'🎬','Keep going':'▶️','Next page':'➡️','Previous':'⬅️','Close book':'📕',
 'Nap in the teal tent':'⛺','Walk me there':'🐾','Got it':'👍','Quiet':'🔇','Big buttons':'🔍',
 'Less motion':'🍃','Low detail':'🌱','Gold paws':'🐾','Bewkie':'🐶','Kiki':'🐱','Chester':'🐈','Draco':'🐕',
 'Tents':'⛺','Boats':'🛶','Beehives':'🐝','Look again':'👀','Launch canoe':'🛶','Race again':'🔄','Next level':'🛶','My scores':'🏆','Earlier':'◀','Later':'▶',
 'Go home':'🌷','Stay ashore':'↩️','See you later!':'👋','Finish fetch':'🏁','Done':'✅'
}
function pick(i){g.change(i);dirty=true}
function shelf(){panel('books')}
function read(list,n=0){book=list;page=n;panel('read');sound.play('page')}
// Keep the menu cursor independent of browser focus and pointer hover.
let cursor=0
function select(i,focus=true){
 if(!buttons.length)return
 if(focus&&cursor!==(i+buttons.length)%buttons.length)sound.play('next')
 cursor=(i+buttons.length)%buttons.length
 buttons.forEach((button,j)=>button.classList.toggle('selected',j===cursor))
 const target=buttons[cursor]
 if(focus){
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
function moveMenu(direction){
 const sign=direction==='left'||direction==='up'?-1:1
 if(direction==='up'||direction==='down'){
  // Flex rows change with the screen width and the big buttons setting.
  const rects=buttons.map(b=>b.getBoundingClientRect())
  const current=rects[cursor]
  const rows=[...new Set(rects.map(r=>r.top))]
  if(rows.length>1){
   const top=rows[(rows.indexOf(current.top)+sign+rows.length)%rows.length]
   let distance=Infinity,next=cursor
   rects.forEach((r,i)=>{
    const delta=Math.abs(r.left+r.width/2-current.left-current.width/2)
    if(r.top===top&&delta<distance){distance=delta;next=i}
   })
   select(next)
   return
  }
 }
 select(cursor+sign)
}
function showMenu(){
 dirty=false
 const m=g.panel,s=g.s,n=pagesWon(s),b=g.base
 if(previous!==m)restartReminder(m==='againStory',s.quiet)
 shade.hidden=!m;hud.hidden=!!m
 document.body.classList.toggle('large',s.large)
 $('warning').textContent=g.temporary?'Temporary play • Cannot save here':g.recovered?'Recovered from a damaged save':''
 const keep=m===previous&&['settings','dress','decor','choice'].includes(m)
 const initial=keep?cursor:m==='title'?stories.findIndex(x=>x.id==='rescue2'):(m==='friends'||m==='starter')?g.pet:0
 buttons=[]
 if(!m)return
 card.replaceChildren()
 card.classList.toggle('storyHome',m==='title')
 card.classList.toggle('tiles',m==='pause'||m==='activities')
 shade.className=m==='title'?'shelf':m==='choice'?'question':''
 card.classList.toggle('reader',m==='read')
 const add=(tag,msg,root=card)=>{const el=document.createElement(tag);el.textContent=msg;root.append(el);return el}
 const box=add('div','')
 const heading=(title,tag='Fern Hollow')=>{add('small',tag,box);add('h1',title,box)}
 const line=text=>add('p',text,box)
 const nav=document.createElement('nav')
 function btn(label,fn,primary=false){
  if(visiting&&['Back to trail','Return to trail','Stay ashore','Outside','Finish fetch','Done'].includes(label))label='Doghouse games'
  const el=add('button',label,nav)
  const icon=pictures[label]||pictures[label.split(' · ')[0]]
  if(icon){el.dataset.pic=icon;el.setAttribute('aria-label',label)}
  const index=buttons.length
  el.onfocus=()=>select(index,false)
  el.onclick=()=>{select(index,false);sound.wake();sound.play('confirm');dirty=true;fn()}
  if(primary)el.className='primary'
  buttons.push(el)
  return el
 }
 backAction=close
 const back=(fn=close,label='Back')=>{backAction=fn;btn(label,fn)}
 const pause=()=>panel('pause'),settings=()=>panel('settings')
 const memories=()=>panel('memories')

 switch(m){
 case 'title':
  heading('Choose a story','Bewkie’s Adventures')
  {const link=document.createElement('a');link.href='./progress/';link.textContent='Back up or restore progress';card.append(link)}
  stories.forEach((story,i)=>{
   const local=story.id==='rescue2'
   const button=btn(story.name,local?playTrail:()=>visitStory(story.id))
   cover(button,i,local?s.started:prior.started)
  })
  btn('Storybooks',shelf);btn('Garden',home);btn('Settings',settings)
  if(s.started)btn('Restart 2',restart)
  backAction=()=>{}
  break
 case 'againStory':
  heading('Restart The Missing Puppy?','🔄  Story 2')
  line('Back to page 1. Your garden and prizes stay yours.')
  back(()=>panel(restartOrigin),'Keep my place')
  btn('Start over',()=>{clear();g.restartStory()})
  break
 case 'activities':
  heading('Play together','Garden')
  btn('Decorate',()=>panel('decor'))
  for(const [id,label] of homeSpots)if(id!=='books')btn(label,()=>id==='cuddle'?g.cuddle():panel(id))
  back(pause)
  break
 case 'riverStart':{
  const route=course(g.nextRiver)
  heading(route.name,'Level '+route.number+' · Louie’s red canoe')
  line(pad?'Steer with the left stick. Tap A to paddle.':'Steer with the arrows, WASD or the circle. Tap Paddle or press Space for speed.')
  line('Help Louie through '+route.gates.length+' gates and '+route.falls.length+' drops. Dodge the rocks!')
  btn('Launch canoe',()=>{clear();g.launchCanoe(route)},true)
  if(g.records.length)btn('My scores',()=>{recordLevel=g.records.length;panel('riverRecords')})
  back(close,'Stay ashore')
  break
 }
 case 'rockRecords':{
  const {records}=g.rocks,r=records[recordLevel-1]
  const total=records.reduce((sum,row)=>sum+row.wins,0)
  heading(stackName(recordLevel),'Level '+recordLevel+' · '+total+(total===1?' tower':' towers')+' overall')
  line('🏆 '+r.points+' pts · Fastest '+(r.ms/1000).toFixed(1)+' s')
  line('Wins '+r.wins+' · No spills '+r.clean+' · Best streak '+r.best)
  line('Fewest spills '+r.spills+' · Fewest hints '+r.hints)
  btn('Stack again',()=>{g.rocks.reset(recordLevel);close()},true)
  if(recordLevel>1)btn('Earlier',()=>{recordLevel--;panel(m)})
  if(recordLevel<records.length)btn('Later',()=>{recordLevel++;panel(m)})
  back(close)
  break
 }
 case 'riverRecords':{
  const route=course(recordLevel),r=g.records[recordLevel-1]
  const total=g.records.reduce((sum,row)=>sum+row.runs,0)
  const runs=n=>n+(n===1?' run':' runs')
  heading(route.name,'Level '+recordLevel+' · '+runs(total)+' overall')
  line('🏁 '+runs(r.runs)+'   ·   ⭐ '+r.perfect+' perfect')
  line('Best gates '+r.gates+' / '+route.gates.length+'   ·   Fastest '+(r.ms/1000).toFixed(1)+' s')
  line('Longest streak '+r.streak+'   ·   Fewest bumps '+r.bumps)
  btn('Race again',()=>{clear();g.launchCanoe(route)},true)
  if(recordLevel>1)btn('Earlier',()=>{recordLevel--;panel(m)})
  if(recordLevel<g.records.length)btn('Later',()=>{recordLevel++;panel(m)})
  back(()=>panel('riverStart'))
  break
 }
 case 'riverFinish':{
  const {number,name,gates}=g.river.route
  heading(g.river.score===gates.length?'Perfect run!':'Made it ashore!','Level '+number+' · '+name)
  line(g.river.score+' / '+gates.length+' gates · '+(g.river.t-2).toFixed(1)+' s')
  line('Streak '+g.river.best+' · Bumps '+g.river.hits)
  const record=g.records[number-1]
  line('🏆 Best gates '+record.gates+' · Fastest '+(record.ms/1000).toFixed(1)+' s')
  if(g.river.newBest)line('⭐ New best for '+g.river.newBest+'!')
  btn('Next level · '+(number+1),()=>{clear();g.launchCanoe(course(number+1))},true)
  btn('Race again',()=>{clear();g.launchCanoe(g.river.route)})
  back(()=>{clear();g.leaveCanoe()},'Return to trail')
  break
 }
 case 'porcupine':
  shade.className='question'
  if(g.returnPanel===''){
   shade.classList.add('greeting')
   heading('Porcupine')
   line("Look but don't touch. I'm a hugger but only from a safe distance.")
   back(close,'See you later!')
   break
  }
  heading('Wildflower porcupine','Fern Hollow')
  btn('Next view',()=>{g.angle=(g.angle+1)%5})
  back(()=>panel(g.returnPanel))
  break
 case 'starter':case 'friends':
  heading('Choose a friend')
  line('Choose any friend for the whole trail. Each has a special talent.')
  nav.className='friendChoices'
  pets.forEach((name,i)=>{
   const button=btn(name+' · '+skills[i],()=>{pick(i);if(m==='starter')start()},s.pet===i)
   delete button.dataset.pic
   button.prepend(gameView.models[i].icon)
  })
  back(m==='starter'&&!g.home?()=>panel('title'):close)
  break
 case 'map':
  heading('Picture map',g.home?'Home garden':clue(g.s,hollow))
  pictureMap(g,box,btn,close)
  line('Blue dot · You     Gold ring · Clue     🔒 · Across the bridge')
  back()
  break
 case 'pause':
  heading(g.rocks?'Stack rocks':g.cabin?'Movie night':g.film?'Story time':g.home?'In the garden':'Trail break')
  btn('Keep playing',close,true)
  if(g.rocks){
   btn('Start over',()=>{g.rocks.reset();close()})
   if(g.rocks.records.length)btn('My scores',rockScores)
   btn('Back to trail',()=>{g.rocks.leave();close()})
   btn('Settings',settings)
  }else if(g.cabin){
   btn('Settings',()=>panel('settings'))
   btn('Outside',()=>{close();g.cabin.tv.leave()})
  }else if(g.river){
   btn('Restart run',()=>{clear();g.launchCanoe(g.river.route)})
   btn('Return to trail',()=>{clear();g.leaveCanoe()})
  }else if(g.fetching){
   btn('Finish fetch',()=>g.endFetch())
  }else if(g.film){
   btn('Watch from start',()=>g.scene(g.film.id,g.film.replay))
   btn('Skip scene',()=>{close();g.endFilm()})
   btn('Home · Stories',storyHome)
  }else if(!g.act){
   btn('Home · Stories',storyHome)
   btn(g.home?'Return to trail':'Garden',g.home?playTrail:home)
   btn('Picture map',()=>panel('map'))
   if(g.home)btn('Play together',()=>panel('activities'))
   else btn('Storybooks',shelf)
   if(s.started)btn('Start over',restart)
  }
  break
 case 'settings':
  heading('How to play')
  line('Walk with WASD, arrows or the left stick. Drag the circle to walk. Drag the view or use the right stick to look.')
  line('E or A • Paw     F or Y • Friends     H or X • Hint')
  line('Q or B • Face the trail     Esc or Menu • Pause')
  line('Use the D-pad or left stick to choose. Press A to select. Press B to go back.')
  for(const [id,label] of Object.entries({quiet:'Quiet',low:'Low detail',less:'Less motion',large:'Big buttons',guide:'Gold paws'})){
   btn(label+' · '+(s[id]?'On':'Off'),()=>{s[id]=!s[id];g.save()})
  }
  for(const k in levels)btn(labels[k]+' · '+levels[k]*100+'%',()=>{cycle(k);g.changed()})
  back(g.mode==='title'?()=>panel('title'):pause)
  break
 case 'hint':
  heading(g.home?'Around the garden':g.step?.label||'Together again')
  if(g.home)for(const [,label,x,z] of homeSpots)btn(label,()=>{close();g.walk({x,z})})
  else if(g.step){
   line(g.step.hint)
   if(g.step.specialist===g.pet)line('This is one of '+pets[g.pet]+'’s special talents!')
   btn('Nap in the teal tent',()=>{close();g.walk({x:-4.75,z:24.4},.32)})
   if(!g.ready)btn('Walk me there',()=>{close();g.walk()},true)
  }
  else {
   const missing=finds.filter(([id])=>!b.earned.includes(id))
   line(missing.length?'Walk back to a surprise, then collect it.':'You found every surprise!')
   for(const [id,x,z] of missing)btn('Find '+prizes[id][0],()=>{close();g.walk({x,z})})
  }
  back(close,'Got it')
  break
 case 'choice':
  heading(g.step.label,chapters[g.stage])
  line(g.wait>0&&g.toast===g.step.hint?g.toast:'Which one?')
  g.step.choices.forEach((c,i)=>btn(c,()=>g.answer(i)))
  back(close,'Look again')
  break
 case 'award':case 'won':
  heading(m==='won'?'You brought her home!':chapters[n-1], 'Page '+n+' of 8')
  line('You earned the '+prizes[awards[n-1]][0]+'!')
  btn(m==='won'?'Celebrate at home':'Keep going',m==='won'?home:close,true)
  btn('Read my page',()=>{readerOrigin=m;read(pages.slice(0,n),n-1)})
  btn('Watch again',()=>g.scene(n,true))
  if(m==='won')btn('Explore the clearing',close)
  break
 case 'books':
  heading('Storybooks')
  btn('1 · The Great Escape',()=>{readerOrigin=m;read(original)})
  if(n)btn('2 · The Missing Puppy · '+n+'/8',()=>{readerOrigin=m;read(pages.slice(0,n))},true)
  else line('Finish the first trail to unlock a puppy page.')
  if(s.started)btn('Replay scenes',memories)
  back(g.mode==='title'?()=>panel('title'):close)
  break
 case 'read':{
  const entry=book[page],img=document.createElement('img')
  img.src=entry.art;img.alt=entry.title;card.prepend(img)
  heading(entry.title,'Page '+(page+1)+' of '+book.length)
  line(entry.text)
  if(page<book.length-1)btn('Next page',()=>read(book,page+1),true)
  if(page)btn('Previous',()=>read(book,page-1))
  back(()=>panel(readerOrigin),'Close book')
  break
 }
 case 'memories':
  heading('Replay a scene')
  for(let i=0;i<=n;i++)btn(i?chapters[i-1]:'The squirrel',()=>{g.scene(i,true)})
  back(shelf,'Storybooks')
  break
 case 'dress':case 'toys':case 'decor':{
  heading(m==='dress'?'Dress '+pets[g.pet]:m==='toys'?'Fetch!':'Our garden')
  const list=b.earned.filter(id=>({toy:'toys',decor:'decor',keepsake:'decor'}[prizes[id][1]]||'dress')===m)
  if(m==='toys'&&list.length)line(pad?'Fake with X. Hold A and move the left stick to aim. Release A to throw.':'Fake with H. Hold E and use the arrows, or drag the toy. Release to throw.')
  if(!list.length)line('Find surprises along the trail and earn a gift with each page.')
  for(const id of list){
   const [name,slot]=prizes[id]
   if(slot==='keepsake')line('On display · '+name)
   else btn((g.gear[g.pet][id]||b.placed.includes(id)?'✓ ':'')+name,()=>m==='toys'?(games.unlock('toys'),g.fetch(id)):g.equip(id))
  }
  back(close,'Done')
  break
 }
 }
 box.append(nav)
 const hint=add('div','D-pad or left stick  ·  A Select'+(m==='title'?'':'  ·  B Back'),box)
 hint.className='padGuide'
 card.scrollTop=0
 select(initial)
}
function action(a,source){
 if(!active)return
 sound.wake()
 if(g.panel){
  if(previous!==g.panel||dirty)ui()
  if(['left','right','up','down'].includes(a))moveMenu(a)
  else if(a==='ok')buttons[cursor]?.click()
  else if(a==='back'||a==='pause'){backAction?.();dirty=true}
  return
 }
 if(g.rocks){
   if(a==='pause')panel('pause')
   else if(a==='map'&&g.rocks.records.length)rockScores()
   else g.rocks.input(a)
   return
 }
 if(a==='ok'&&nearRocks(g)){stack();return}
 if(g.cabin){
   if(a==='pause')panel('pause')
   else if(a==='friends'&&g.cabin.phase==='walk')panel('friends')
   else if(/^[1-4]$/.test(a)&&g.cabin.phase==='walk')pick(+a-1)
   else g.cabin.tv.input(a)
   return
 }
 if(a==='ok'&&atDoor(g)){cinema();return}
 if(a==='stories'&&!g.act&&!g.film){storyHome();return}
 if(a==='talk'&&canBoard()){games.unlock('river');panel('riverStart')}
 else if(a==='talk'&&canTalk()){
  g.angle=0;g.watchTime=0;g.returnPanel=''
  panel('porcupine')
  if(!g.s.quiet){
   if(!greeting.src)greeting.src='./assets/porcupine-greeting.mp3'
   greeting.volume=levels.voice;greeting.currentTime=0
   greeting.play().catch(()=>{}) // The full line remains visible if audio is unavailable.
  }
 }else if(a==='pause')panel('pause')
 else if(g.act?.id==='nap'){if(a==='ok'||a==='back')g.finishAction()}
 else if(g.river){
  if(a==='back')panel('pause')
  if(a==='ok')g.river.paddle(g.sound)
 }else if(g.fetching){
  if(a==='back')g.endFetch()
  if(a==='hint')g.fetching.tease()
  if(a==='ok')g.fetching.hold(source)
 }else if(!g.busy){
  if(a==='map')panel('map')
  if(a==='ok')g.doAction()
  if(a==='friends')panel('friends')
  if(a==='hint')panel('hint')
  if(a==='back')g.face()
  if(/^[1-4]$/.test(a))pick(+a-1)
 }
}
function ui(){
 if(g.panel==='hunt'){
   close()
   fly(g.pet)
 }
 $('stories').hidden=$('map').hidden=!!(g.act||g.film||g.cabin||g.rocks)
 const mapText=pad?'🗺️ View':'🗺️ M'
 if($('map').textContent!==mapText)$('map').textContent=mapText

 if(previous!==g.panel||dirty){showMenu();previous=g.panel}
 if(g.panel)return
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
 if(g.rocks){
   hud.className='seated'
   $('talk').hidden=true;text('toast','');g.rocks.ui(pad,rockSwap())
   return
 }
 if(g.cabin){
   $('talk').hidden=$('hint').hidden=true
   const walking=g.cabin.phase==='walk'
   hud.className=walking?'cabin':'cabin seated'
   text('chapter','Movie night')
   text('goal',g.s.moviePatch?'TV patch earned!':'Watch a show at the cabin')
   text('toast','')
   text('friend',(pad?'Y · ':'')+pets[g.pet])
   $('paw').hidden=!g.cabin.tv.label()
   text('paw',(pad?'A · ':'E · ')+g.cabin.tv.label())
   g.cabin.tv.ui(pad)
   return
 }
 const boat=canBoard()
 $('talk').hidden=!canTalk()&&!boat
 text('talk',(pad?'LB':'T')+(boat?' · Ride the rapids':' · Talk to the porcupine'))
 if(g.river){
   const a=g.river,{number,gates,finish,name}=a.route
   hud.className='river'
   $('hint').hidden=true;$('paw').hidden=false
   text('chapter','Lv '+number+' · '+a.score+' / '+gates.length+' gates · '+Math.ceil(finish-a.z)+' m left')
   text('goal',a.t<2?name+' · Louie':Math.round(a.speed*3.6)+' km/h · '+(a.t-2).toFixed(1)+' s')
   text('toast',a.notice?a.message:'')
   text('friend',pad?'B · Pause':'Pause')
   text('paw',pad?'A · Paddle':'Paddle')
   return
 }
 const play=g.fetching
 $('hint').hidden=$('paw').hidden=!!play&&play.phase!=='ready'
 hud.className=g.film?'movie':play?'fetch':g.act?.id==='nap'?'nap':''
 if(play){
   const aiming=!!play.holder,ready=play.phase==='ready'
   text('chapter',pets[g.pet]+' · Fetch'+(play.rounds?' · '+play.rounds+' returned':''))
   text('goal',ready?(aiming?(pad?'Left stick to aim · Release A':'Drag or use arrows · Release to throw'):
     (pad?'X to fake · Hold A to aim':'H to fake · Hold E or drag Throw')):
     ({chase:'Go get it!',pickup:'Got it!',return:'Bring it back!',give:'Good job!'})[play.phase])
   text('toast','')
   text('friend',pad?'B · Done':'Done')
   text('hint',pad?'X · Fake':'Fake')
   text('paw',ready?(aiming?'Release':pad?'Hold A':'Throw'):'…')
   return
 }
 if(g.act?.id==='nap'){
   text('chapter','Camp · Nap time');text('goal',g.act.t<2.72?'Getting cozy…':g.act.t<7.1?'Zzz…':'Good morning!')
   text('toast','');text('paw',pad?'A · Wake up':'Wake up')
   return
 }
 const f=g.film
 const alpha=f&&!g.s.less?Math.min(1,.18+Math.min(f.t,loadDur[f.id]-f.t)*4):1
 canvas.style.opacity=alpha
 text('chapter',g.home?'Home garden':g.step?(g.stage+1)+' / 8 · '+chapters[g.stage]:'Rescue complete')
 text('goal',g.home?(g.ready?g.goal.label:'Explore · Tap Hint for places'):g.step?.label||'Explore with your friends')
 text('toast',g.film?caption(g.film):g.wait>0?g.toast:'')
 text('friend',(pad?'Y · ':'')+pets[g.pet])
 text('hint',pad?nearRocks(g)&&rockSwap()?'A · Hint':'X · Hint':'Hint')
 text('paw',g.act?'…':(pad?nearRocks(g)&&rockSwap()?'X · ':'A · ':'')+(nearRocks(g)?'Stack rocks':atDoor(g)?'Enter cabin':g.nav&&!g.ready?'Stop':g.actionLabel))
}

const actions={Home:'stories',KeyM:'map',KeyT:'talk',Enter:'ok',Space:'ok',KeyE:'ok',KeyH:'hint',KeyF:'friends',Escape:'pause',KeyQ:'back',Digit1:'1',Digit2:'2',Digit3:'3',Digit4:'4'}
const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(g.rocks&&!g.panel&&['ArrowLeft','ArrowRight','KeyZ','KeyC'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat){keys.add(e.code);action(arrows[e.code]||(e.code==='KeyZ'?'talk':'rb'))}
   return
 }
 const a=actions[e.code]||((g.panel||g.cabin?.phase==='watch')&&arrows[e.code])
 if(a){e.preventDefault();if(!e.repeat)action(a,e.code)}
 else if(!g.panel&&!e.repeat)keys.add(e.code)
})
addEventListener('keyup',e=>{keys.delete(e.code);g.fetching?.release(e.code,g)})
for(const [id,a] of Object.entries({stories:'stories',map:'map',talk:'talk',menu:'pause',paw:'ok',friend:'friends',hint:'hint'}))$(id).onclick=()=>{
 if(g.fetching&&id==='paw')return
 action((g.fetching||g.river)&&id==='friend'?'back':a)
}
const joy=$('stick')
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joy.onpointermove(e)}
joy.onpointermove=e=>{
 if(!joy.hasPointerCapture(e.pointerId))return
 const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const d=Math.max(Math.hypot(x,y),r.width*.32)
 stick[0]=x/d;stick[1]=-y/d
 joy.firstElementChild.style.transform='translate('+x/d*65+'%,'+y/d*65+'%)'
}
joy.onlostpointercapture=clear
let drag,throwDrag
function startThrow(e){
 if(!active||g.panel||!g.fetching||e.button!==0)return
 action('ok',e.pointerId)
 if(g.fetching.holder!==e.pointerId)return
 e.currentTarget.setPointerCapture(e.pointerId)
 throwDrag=e
}
function aimThrow(e){
 if(!throwDrag||g.fetching?.holder!==e.pointerId)return
 g.fetching.aim((e.clientX-throwDrag.clientX)*10/innerWidth,(throwDrag.clientY-e.clientY)*6/innerHeight)
 throwDrag=e
}
for(const el of [canvas,$('paw')]){
 el.onpointerup=e=>{
   if(throwDrag?.pointerId!==e.pointerId)return
   g.fetching?.release(e.pointerId,g);throwDrag=null
 }
 el.addEventListener('lostpointercapture',e=>{
   if(throwDrag?.pointerId!==e.pointerId)return
   if(g.fetching?.holder===e.pointerId)g.fetching.holder=null
   throwDrag=null
 })
}
$('paw').onpointerdown=startThrow
$('paw').onpointermove=aimThrow
canvas.onpointerdown=e=>{
 if(g.fetching)return startThrow(e)
 sound.wake();canvas.setPointerCapture(e.pointerId);drag=e
}
canvas.onpointermove=e=>{
 if(g.fetching)return aimThrow(e)
 if(!drag||g.busy||g.cabin)return
 if(g.rocks){g.rocks.drag(e.clientX-drag.clientX);drag=e;return}
 if(g.ready||g.find)g.lookFree=true
 g.yaw-=(e.clientX-drag.clientX)*.007;g.pitch=Math.max(-.42,Math.min(.49,g.pitch+(e.clientY-drag.clientY)*.004));drag=e
}
canvas.onlostpointercapture=()=>drag=null
let held=[],connected=false,stickDir=''
function blur(){
 if(flying)return
 restartReminder(false);greeting.pause();active=false;clear();drag=null;held=[];connected=false;stickDir='';g.nav=null
 if(!g.panel)panel('pause')
 sound.tick(false)
 if(g.mode==='play')g.save()
}
addEventListener('blur',blur)
addEventListener('focus',()=>active=true)
addEventListener('pagehide',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();else active=document.hasFocus()})
function axis(x=0,y=0){
 const n=Math.hypot(x,y),scale=n>.18?Math.min(1,(n-.18)/.82)/n:0
 return [x*scale,y*scale]
}
function update(dt){
 const gp=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')
 if(pad!==!!gp){
  pad=!!gp
  card.classList.toggle('gamepad',pad)
  if(!pad&&!g.panel){g.nav=null;panel('pause')}
  if(g.panel&&buttons.length)select(cursor)
 }
 const [x,y]=axis(gp?.axes[0],gp?.axes[1]),[u,v]=axis(gp?.axes[2],gp?.axes[3])
 const down=i=>!!gp?.buttons[i]?.pressed
 const input=[0,1,2,3,9,12,13,14,15,4,8,5].map(down)
 const direction=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
 const strength=Math.max(Math.abs(x),Math.abs(y))
 // One step per tilt. Require a release before a held stick can move a new menu.
 const tilt=strength>.5?direction:strength<.28?'':stickDir
 if(pad&&connected){
  if(held[0]&&!input[0])g.fetching?.release('pad',g)
  const press=input.findIndex((down,i)=>down&&!held[i])
  const swap=!g.panel&&(g.rocks||nearRocks(g))&&rockSwap()
  if(press>=0)action([swap?'hint':'ok','back',swap?'ok':'hint','friends','pause','up','down','left','right','talk','map','rb'][press],'pad')
  else if((g.panel||g.cabin?.phase==='watch')&&tilt&&!stickDir)action(tilt)
 }
 stickDir=tilt;held=input;connected=pad
 const k=(a,b)=>+(keys.has(a)||keys.has(b))
 if(g.rocks){
   if(!g.panel){
    g.t+=dt
    g.rocks.game.tick(dt,x+k('ArrowRight')-k('ArrowLeft')+down(15)-down(14),k('KeyC')-k('KeyZ')+down(5)-down(4))
   }
   return
 }
 if(g.cabin){
   if(!g.panel)g.cabin.tv.tick(dt,x+stick[0]+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y-stick[1]-k('KeyW','ArrowUp')+k('KeyS','ArrowDown'))
   return
 }
 g.update(dt,x+stick[0]+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),-y+stick[1]+k('KeyW','ArrowUp')-k('KeyS','ArrowDown'),u,v)
}
function fail(e){
 console.error(e);shade.hidden=false;card.textContent='The forest could not open. Try Chrome or Edge with WebGL 2 and graphics acceleration enabled.'
}
let flying=false
function fly(i){
 if(flying)return
 games.unlock('gold');flying=true;clear();sound.tick(false)
 launchFlight(gameView.models,i,{...g.s,equip:g.gear[i],swap:prior.settings?.swap||g.s.swap},'Back to garden',()=>{
   flying=false;clear();connected=false;dirty=true
 })
}
try{
 gameView=await view(canvas)
 if(visiting){
  // Use the saved trail position, without starting or consuming a pending chapter.
  if(request==='toys'){g.goHome();panel('toys')}
  else{
   g.mode='play'
   if(request==='river')panel('riverStart')
   if(request==='rocks')stack()
   if(request==='movie')cinema()
  }
 }else if(directPlay())playTrail();else panel('title')
 if(reviewPet()!=null)fly(reviewPet())
 let last=0,raf,was=''
 new ResizeObserver(()=>{if(g.panel==='choice')gameView.draw(g)}).observe(card)
 function frame(now){
  try{
   const dt=last?Math.min(.11,(now-last)*.001):0;last=now
   if(flying){raf=requestAnimationFrame(frame);return}
   if(visiting&&!g.panel&&!g.rocks&&!g.act&&!g.cabin){
    location.replace('./index.html?doghouse=1');return
   }
   if(active)update(dt)
   if(active&&g.panel==='porcupine')g.watchTime+=dt
   if(g.s.quiet&&!greeting.paused)greeting.pause()
   if(sound.mix){
     const c=gameView.camera,e=c.matrixWorld.elements
     sound.mix.listener={x:c.position.x,z:c.position.z,yaw:Math.atan2(-e[8],-e[10])}
   }
   sound.tick(active,!greeting.paused);ui()
   if(g.panel!=='title'&&(!g.panel||was!==g.panel||g.panel==='porcupine'&&active))gameView.draw(g)
   was=g.panel;raf=requestAnimationFrame(frame)
  }catch(e){fail(e)}
 }
 frame(performance.now())
}catch(e){fail(e)}
