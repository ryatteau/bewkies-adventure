import {Stack,shapes} from './rockStack.js'

export function rockPlay(g,hud,sound,clear){
 sound.preload()
 let game,stop,first=false
 function reset(){
  stop?.();stop=null;first=false;clear()
  game=new Stack(v=>g.sound('stone',Math.min(.14,v*.036)),()=>{
   first=g.awardPick();g.save()
   if(!g.s.quiet)stop=sound.guitar(0)
  })
 }
 reset()
 function leave(){
  stop?.();clear();root.remove();g.rocks=null;g.changed()
 }
 function pause(on){
  stop?.();stop=null
  if(!on&&game.phase==='won'&&game.beat<8&&!g.s.quiet)stop=sound.guitar(game.beat)
 }
 function input(a){
  const s=game.phase
  if(s==='won'){
   if(a==='back')leave()
   else if(a==='ok'){
    if(game.beat<8){stop?.();stop=null;game.beat=8}
    else reset()
   }
  }else if(a==='back'){
   if(s==='hold'){const i=game.held.i;game.retry();game.selected=i}
   else leave()
  }else if(a==='hint'&&['choose','hold'].includes(s))game.suggest()
  else if(a==='ok'){
   if(s==='choose')game.pickup()
   else if(s==='hold')game.place()
   else if(s==='spill')game.retry()
  }else if(a==='left'||a==='right'){
   const d=a==='left'?-1:1
   if(s==='choose')game.choose(d)
   else game.aim(.04*d,0)
  }else if(a==='talk'||a==='rb')game.aim(0,a==='talk'?-.09:.09)
 }
 const root=document.createElement('div')
 root.id='rockGame';hud.append(root)
 root.innerHTML='<header><strong></strong><div></div></header><footer></footer>'
 const bar=root.querySelector('footer'),title=root.querySelector('strong'),info=root.querySelector('header div')
 function button(parent,label,click){
  const b=document.createElement('button')
  b.setAttribute('aria-label',label);b.onclick=()=>{sound.wake();click()};parent.append(b);return b
 }
 const stones=shapes.map(({name},i)=>{
  const b=button(root,name,()=>{if(game.phase==='choose'&&game.loose.includes(i)){game.selected=i;game.hint=null;game.pickup()}})
  b.className='loose';b.hidden=true;return b
 })
 const controls={}
 for(const a of ['back','hint','left','talk','ok','rb','right']){
  controls[a]=button(bar,a,()=>input(a))
 }
 controls.ok.className='primary'
 function ui(pad,swap){
  const s=game.phase,hold=s==='hold',win=s==='won',choose=s==='choose',done=game.beat>=8
  const label=(a,v)=>{
   const b=controls[a];b.hidden=!v
   if(v&&v!==b.textContent){b.textContent=v;b.setAttribute('aria-label',v)}
  }
  label('back',(pad?'B ':'Q ')+(hold?'Put back':win?'Back to trail':'Leave'))
  label('hint',(hold||choose)&&(pad?swap?'A 💡':'X 💡':'H 💡'))
  label('left',(hold||choose)&&'←');label('right',(hold||choose)&&'→')
  label('talk',hold&&(pad?'LB ↻':'Z ↻'));label('rb',hold&&(pad?'RB ↺':'C ↺'))
  const go=choose?'Pick up':hold?'Place':s==='spill'?'Try again':win?done?'Stack again':'Skip':''
  label('ok',go&&(pad?swap?'X ':'A ':'E ')+'🐾 '+go)
  const n=game.layers.length
  const headline=win?'YOU ROCK!':s==='balance'?'Hold steady…':s==='spill'?'Oops! Try again':game.hint?
   game.hint.i===game.selected?'Match the golden outline':'Try '+shapes[game.hint.i].name+' instead':
   hold?(pad?'Slide ↔ · Turn with LB / RB':'Slide ↔ · Turn with Z / C'):game.spills>=2?'Try the flat side down.':'Stack 5 rocks. Keep them up for 3 seconds!'
  if(title.textContent!==headline)title.textContent=headline
  root.classList.toggle('rockWin',win)
  const paws=Math.floor(game.balance/120)
  const progress=(win&&first?'Guitar pick earned!':'●'.repeat(n)+'○'.repeat(5-n))+'　'+'🐾'.repeat(paws)+'◌'.repeat(3-paws)
  if(info.textContent!==progress)info.textContent=progress
 }
 return {get game(){return game},reset,leave,pause,input,ui,stones,drag(dx){game.aim(dx*(this.scale||.005),0)}}
}
