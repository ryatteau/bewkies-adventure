import {story,chapters,petNames,range,by} from './trail.js'

import {lines} from './lines.js'
export const skills=['Bewkie nudges the cart.','Kiki climbs up high.','Chester bats the wheel.','Draco follows a scent.']
export const lessons=['Repeat clue tells you what to look for.','Paw trail lights up the way. You do the walking.','Show me walks and helps with the action. Move to take over.']
export const pages=[
 ['ball','Bewkie and the Red Ball','Bewkie put one paw on the little red ball.','SQUEAK! Two little ears popped up by the gate.','Make the ball squeak.','Bewkie lifting his paw over a red ball with a blue button.'],
 ['chase','A flash of fur','The squirrel rolled the ball right out the gate!','“Wait for me!” Bewkie followed the prints.','Follow the paw prints to the tire swing.','A squirrel with a blue ribbon races through a white gate.'],
 ['swing','There you are!','The ball was under the swing. The squirrel was in it.','Then the hedge rustled. What was on the other side?','Walk up to the swing. Look for the gold paw.','Bewkie watching a squirrel balancing inside a tire.'],
 ['friends','Four friends, one trail','Kiki could climb. Chester could bat things loose.','Draco sniffed. Where did that squirrel go next?','Choose a friend to help find the next clue.','Kiki, Bewkie, Chester and Draco sit together on a sunny path.'],
 ['','Need a paw?','Look for the lightbulb. Choose Show me for a little help.','Start walking when you want to take over again.','There’s no timer. Stop and sniff whenever you like.','']
]
const recaps=[
 ['squeak','A squeak sent a squirrel running through the gate.','The squirrel went through the hedge. Can you find the little door?'],
 ['prints','Tiny flour prints led the friends to a pair of bows.','The two bows matched. A trail led to the high boards.'],
 ['scout','Kiki looked up at a trail above the fences.','Kiki rang the chimes and lowered a ramp by the bakery.'],
 ['chute','The friends helped return the baker’s toys.','Someone left a muddy pawprint behind the cart.'],
 ['evening','The light changed. A shiny lid glinted on the path.','The raccoons traded the lid for a clue about a windmill.'],
 ['boat','A green sailboat pointed toward a little village.','Three turning flowers opened a passage to the garden.'],
 ['canopy','Rain rattled on the new shelter.','Draco rang the bell. Bewkie was safe!'],
 ['petal','The windmill was missing a petal.','The old dog brought the toys to the puppies!'],
 ['wave','A friend saw the wave from the garden.','The puppies settled into a warm basket together.'],
 ['ready','Everyone was ready to go home.','Four friends raced back to a sunny porch.']
]
export function recap(s,n){
 const done=story.filter(o=>o.chapter===n+1&&s.flags[o.id])
 const [flag,early,end]=recaps[n]
 let memory=done.length?done.at(-1).after:''
 if(s.chapter>n+1&&s.flags[flag])memory=end
 else if(done.length===1&&s.flags[flag])memory=early
 if(n===0&&s.flags.swing&&!s.flags.flap)memory=end
 if(n===0&&s.flags.nest)memory='The friends found a blue bow, two toys and flour on the paws.'
 if(n===7&&!s.flags.trust)memory=s.flags.turn?'Water flowed again in the forgotten garden.':s.flags.petal?'The windmill turned again.':'The windmill needed a little help.'
 return {heading:chapters[n],memory:memory||'Four friends set out together.',image:s.flags[flag]?'chapter-'+(n+1):'friends'}
}
export function openBook(g,kind='story'){
 const progress=g.s.flags
 const last=progress.swing?3:progress.squeak?(range(g.lead,by.swing)<3?2:1):0
 const seen=recaps.flatMap((_,i)=>story.some(o=>o.chapter===i+1&&progress[o.id])&&i+1<=g.s.chapter?[i+5]:[])
 const order=[...Array.from({length:kind==='intro'?last+1:4},(_,i)=>i),4,...seen]
 const index=kind==='recap'?seen.at(-1)??last:kind==='help'?4:kind==='intro'||!g.s.started?0:last
 g.reader={kind,index,order,origin:g.mode,focus:g.focus,choice:null,revision:0}
 g.page('reader');read(g)
}
function read(g){
 const r=g.reader,n=r.index
 const memory=n>=5?recap(g.s,n-5).memory:''
 g.voice(n>=5?Object.values(lines).find(l=>l.caption===memory)?.id:n===0&&!g.s.flags.squeak?'first':n===2&&!g.s.flags.swing?'perch':'page'+(n+1),true)
}
function turn(g,index){
 Object.assign(g.reader,{index,choice:null,revision:g.reader.revision+1})
 g.focus=0;g.age=0;g.voice(null);g.fx('page');read(g)
}
export function bookCommand(g,a){
 const r=g.reader,order=r.order,k=order.indexOf(r.index),l=g.bookActions||[]
 if(a==='ok')a=l[g.focus]||'resumeBook'
 if(['left','up','down','right','switch'].includes(a)){
  g.focus=(g.focus+(['left','up'].includes(a)?-1:1)+l.length)%Math.max(1,l.length)
  return
 }
 if(a==='nextPage'||a==='prevPage'){turn(g,order[k+(a==='nextPage'?1:-1)]);return}
 if(a==='overview'){turn(g,4);return}
 if(a==='again'){r.revision++;g.age=0;r.lesson=r.choice=null;read(g);return}
 if(a==='back'||a==='pause'||a==='resumeBook'||a==='jumpIn'||a==='skip'||a==='tryPet'){
   let pet=r.choice
   g.reader=null
   if(a==='tryPet'&&pet!=null){g.choose(pet,true);return}
   if((a==='back'||a==='pause')&&['title','crew'].includes(r.origin)){g.page(r.origin);g.focus=r.focus;return}
   if(r.origin==='title'||!g.s.started){g.start();return}
   g.page(g.resume==='film'&&g.show?'film':'play')
   return
 }
 if(a.startsWith('demo')||a.startsWith('pet')&&r.index===3){
   r.choice=+a.at(-1);g.age=0;r.revision++;g.voice('skill'+r.choice,true);return
 }
 if(a.startsWith('lesson')){
   r.lesson=+a.at(-1);r.revision++;g.age=0;if(!r.lesson&&g.goal)g.cue(true)
   else g.voice(['repeatLesson','trailLesson','guideLesson'][r.lesson],true)
 }
}
export const inputTable=(swap)=>[
 ['Walk','Arrows or WASD','Left stick','Drag on left'],['Look','Drag with mouse','Right stick','Drag on right'],
 ['Use the paw','E or Enter',swap?'X':'A','Gold paw'],['Use a skill','Space',swap?'A':'X','Pet by paw'],
 ['Switch pets','Tab or 1 to 4','Y, pick, A','Top portrait'],['Get help','H','D-pad up','Lightbulb'],
 ['Face clue','Q','B','Camera'],['Pause','Escape','Menu','Two bars']]
export function bookText(g){
 const n=g.reader.index
 if(n>=5){
   const a=recap(g.s,n-5)
   return [a.image,a.heading,a.memory,'',g.taskText()||'Keep exploring with your friends.',a.heading]
 }
 const row=pages[n].slice()
 if(n===0&&!g.s.flags.squeak||n===2&&!g.s.flags.swing)row[3]=''
 if(n===2&&g.s.flags.swing&&!g.s.flags.flap)row[4]='Can you find the little door?'
 return row
}
export function readerUI(input,view){
 const root=document.createElement('section')
 root.id='storybook';root.hidden=true;root.setAttribute('aria-label','Storybook')
 document.body.append(root)
 let prev='',buttons=[],focus=-1,preview,descriptor
 const prints='<i>🐾</i><i>🐾</i><i>🐾</i><i>🐾</i>'

 const names=['Repeat clue','Paw trail','Show me']
 const devices=['Keyboard','Xbox','Touch']
 function render(g){
   const r=g.reader
   root.hidden=g.mode!=='reader'
   if(root.hidden){if(prev){prev='';root.replaceChildren();g.bookActions=null}return}
   const n=r.index,d=g.device==='pad'?1:g.device==='touch'?2:0,k=r.order.indexOf(n),isHelp=n===4
   const key=[n,r.revision,g.device,g.pref.large,g.pref.swap].join('/')
   if(prev!==key){
     prev=key;focus=-1
     const [img,h,first,second,clue,alt]=bookText(g)
     const ctrl=inputTable(g.pref.swap)
     const hint=ctrl[n===1?0:n===3?4:2][d+1]
     const btn=(id,txt,cls='')=>'<button type="button" data-book="'+id+'" class="'+cls+'">'+txt+'</button>'
     const skill=n===3&&r.choice!=null
     const primary=btn('resumeBook',g.s.started?'Resume':'Play','main')
     root.className=(isHelp?'guide ':'')+(g.pref.large?'large ':'')+(skill?'sample ':'')+(n===3?'friends':'')
     const art=img?'<div class="art"><img alt="'+alt+'" src="assets/book/'+img+'.webp">'+(skill?'<canvas width="440" height="286" aria-hidden="true"></canvas>':'')+'</div>':''
     const ref='<table><thead><tr><th>Try this</th>'+devices.map((v,i)=>'<th class="'+(i===d?'active':'')+'">'+v+'</th>').join('')+'</tr></thead><tbody>'+ctrl.map(row=>'<tr>'+row.map((v,i)=>'<td class="'+(i===d+1?'active':'')+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
     const demos=petNames.map((name,i)=>btn('demo'+i,'<img alt="" src="'+view.w.pets[i].icon.toDataURL()+'">'+name,r.choice===i?'active':'')).join('')
     const lesson=isHelp?'<div aria-hidden="true" class="example lesson'+r.lesson+(g.pref.motion?' still':'')+'"><strong>💡</strong><div>'+prints+'<img alt="" src="'+view.w.pets[g.s.pet].icon.toDataURL()+'"></div><strong>'+(g.goal?.icon||'🏡')+'</strong></div>':''
     const body='<article><h1>'+h+'</h1><p>'+first+(second?'<br>'+second:'')+'</p>'+
       (n===3?'<div class="portraits">'+demos+'</div>':'')+
       (isHelp?lesson+'<div class="lessons">'+names.map((v,i)=>btn('lesson'+i,v,i===r.lesson?'active':'')).join('')+'</div><p class="tip">'+(r.lesson===0?(g.taskText()||clue):lessons[r.lesson]||clue)+'</p>':
       '<div class="cue"><b>'+(skill?skills[r.choice]:clue)+'</b><span>'+(skill?btn('tryPet','Try '+petNames[r.choice]):n>4?'Next step':devices[d]+' · '+hint)+'</span></div>')+'</article>'
     root.innerHTML='<header><span>🐾 &nbsp; BEWKIE’S GREAT ESCAPE</span><b>'+(n<5?(n+1)+' &nbsp; / &nbsp; 5':'Our story so far · '+(n-4))+'</b></header><div class="spread">'+(isHelp?ref:art)+body+'</div><footer>'+
       (k>0?btn('prevPage','‹ Previous'):'')+btn('again','Read again')+(isHelp?'':btn('overview','How to play'))+
       (k<r.order.length-1?btn('nextPage','Next ›'):'')+(r.kind==='intro'?btn('skip','Skip'):'')+primary+'</footer>'
     buttons=Array.from(root.querySelectorAll('button'))
     const firstButton=buttons.find(b=>b.dataset.book==='resumeBook')
     buttons=[firstButton,...buttons.filter(b=>b!==firstButton)]
     g.bookActions=buttons.map(b=>b.dataset.book)
     if(g.focus>=buttons.length)g.focus=0
     buttons.forEach((button,i)=>{
      button.onclick=e=>{e.preventDefault();g.focus=i;input.send(button.dataset.book)}
      button.onfocus=()=>{g.focus=i}
     })
     descriptor=h+'. '+first+' '+second+' '+(skill?skills[r.choice]:isHelp?r.lesson===0?g.taskText()||clue:lessons[r.lesson]||clue:n>4?clue:clue+' '+hint)
     preview=root.querySelector('canvas')
   }
   if(focus!==g.focus){
     focus=g.focus;buttons[focus]?.focus({preventScroll:true})
     buttons.forEach((b,i)=>b.classList.toggle('selected',i===focus))
     buttons[focus]?.scrollIntoView({block:'nearest'})
   }
   if(preview){
     const ctx=preview.getContext('2d'),i=r.choice,t=g.pref.motion?1.5:Math.min(3,g.age),v=Math.min(1,t/2)
     ctx.clearRect(0,0,440,286)
     view.w.paint(ctx,{x:177+v*24,y:241-(i===1?Math.min(1,v*1.4)*65:0),unit:168,pitch:.08,t,i,stage:false,action:t,reduce:false,orbit:.45})
     ctx.font='66px "Segoe UI Emoji"';ctx.fillText(['🛒','🪵','🛞','🐾'][i],295+Math.min(60,v*60),i===1?204:250)
   }
   return descriptor+'. '+buttons[g.focus]?.textContent
 }
 return render
}
