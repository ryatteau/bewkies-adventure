import {levels} from './soundscape.js'
// Both adventures use the same cover order. No storage changes on the shelf.
export const stories=[
 {id:'go',name:'The Great Escape',art:'book/ball',url:'index.html'},
 {id:'rescue2',name:'The Missing Puppy',art:'rescue-book/collar',url:'rescue.html'}
]
export function visitStory(id){
 const story=stories.find(s=>s.id===id)
 if(story)location.assign('./'+story.url+'?play=1')
}
export function directPlay(){
 const url=new URL(location.href)
 if(url.searchParams.get('play')!=='1')return false
 url.searchParams.delete('play')
 history.replaceState(null,'',url)
 return true
}
export function cover(button,i,started){
 const story=stories[i]
 button.classList.add('storyCover')
 const img=document.createElement('img')
 img.alt='';img.src='./assets/'+story.art+'.webp'
 const number=document.createElement('b')
 number.textContent=i+1
 const name=document.createElement('strong')
 name.textContent=story.name
 const play=document.createElement('span')
 play.textContent=started?'▶  Continue':'▶  Play'
 button.replaceChildren(img,number,name,play)
 button.setAttribute('aria-label',story.name+(started?' · Continue':' · Play'))
}
export function firstHome(g,input,options){
 const root=document.createElement('main')
 root.id='firstHome';root.hidden=true
 root.innerHTML='<section class="storyHome"><small>Bewkie’s Adventures</small><h1>Choose a story</h1><nav></nav><div class="controls"></div><div class="personal"><a href="./progress/">Back up or restore progress</a></div></section>'
 document.body.append(root)
 const nav=root.querySelector('nav')
 let last=-1,focus=-1
 return function render(){
  if(g.mode!==root.dataset.mode){
   root.dataset.mode=g.mode
   restartReminder(g.mode==='againStory',g.pref.quiet||!g.pref.voice)
  }
  root.hidden=g.mode!=='title'
  if(root.hidden)return
  if(last!==g.serial){
   last=g.serial;focus=-1;nav.replaceChildren();g.cols=1
   const list=options(g)
   g.buttons=list.map(([a,icon,label],i)=>{
    const el=document.createElement('button')
    if(i<stories.length)cover(el,i,i===0?g.s.started:g.secondStarted)
    else{el.textContent=label;el.dataset.pic=icon;el.setAttribute('aria-label',label)}
    el.onfocus=()=>{g.focus=i}
    el.onclick=()=>input.send(a)
    nav.append(el)
    return {a,label}
   })
  }
  root.classList.toggle('big',g.pref.large)
  root.querySelector('.controls').textContent=g.device==='pad'?'D-pad  ·  A Select':g.device==='touch'?'':'←  →   ·   Enter'
  if(focus!==g.focus){
   focus=g.focus
   Array.from(nav.children).forEach((b,j)=>b.classList.toggle('selected',j===focus))
   nav.children[focus]?.scrollIntoView({block:'nearest'})
  }
 }
}

let reminder
export function restartReminder(open,quiet){
 if(!open||quiet){reminder?.pause();return}
 reminder??=new Audio('./assets/restart-story.mp3')
 reminder.currentTime=0
 reminder.volume=levels.voice
 reminder.play().catch(()=>{})
}
