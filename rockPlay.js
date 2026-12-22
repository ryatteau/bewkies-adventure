import {Stack,shapes,stackName} from './rockStack.js'

const key='bewkie.rockStack.v1'
export function rockPlay(g,hud,sound,clear,scores){
 let records=[]
 try{
   const rows=JSON.parse(g.db.getItem(key)||'[]')
   if(Array.isArray(rows)&&rows.every(r=>r&&['wins','points','ms','spills','best','clean','hints'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)))records=rows
 }catch{g.temporary=true}
 sound.preload()
 let game,stop,first=false
 function reset(number=game?.number??records.length+1){
  stop?.();stop=null;first=false;clear()
  game=new Stack(v=>g.sound('stone',Math.min(.14,v*.036)),()=>{
   const old=records[number-1]
   game.newBest=old&&game.points>old.points
   records[number-1]={
    wins:(old?.wins??0)+1,clean:(old?.clean??0)+Number(!game.spills),
    points:Math.max(old?.points??0,game.points),best:Math.max(old?.best??0,game.best),
    ms:Math.min(old?.ms??Infinity,Math.round(game.finished*1000)),
    spills:Math.min(old?.spills??Infinity,game.spills),hints:Math.min(old?.hints??Infinity,game.hints)
   }
   try{g.db.setItem(key,JSON.stringify(records))}catch{g.temporary=true}
   first=g.awardPick();g.save()
   if(!g.s.quiet)stop=sound.guitar(0)
  },number)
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
   else if(a==='hint')reset()
   else if(a==='ok'){
    if(game.beat<8){stop?.();stop=null;game.beat=8}
    else reset(game.number+1)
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
 const trophy=button(bar,'My scores',scores)
 trophy.textContent='🏆';trophy.hidden=true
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
  trophy.hidden=!records.length||!(win||choose)
  label('back',(pad?'B ':'Q ')+(hold?'Put back':win?'Back to trail':'Leave'))
  label('hint',win?(pad?swap?'A Replay':'X Replay':'H Replay'):(hold||choose)&&(pad?swap?'A 💡':'X 💡':'H 💡'))
  label('left',(hold||choose)&&'←');label('right',(hold||choose)&&'→')
  label('talk',hold&&(pad?'LB ↻':'Z ↻'));label('rb',hold&&(pad?'RB ↺':'C ↺'))
  const go=choose?'Pick up':hold?'Place':s==='spill'?'Try again':win?done?'Next level':'Skip':''
  label('ok',go&&(pad?swap?'X ':'A ':'E ')+'🐾 '+go)
  const n=game.layers.length
  const message=win?game.newBest?'NEW BEST!':'YOU ROCK!':s==='balance'?'Hold steady…':s==='spill'?'Oops! Try again':game.hint?
   game.hint.i===game.selected?'Match the golden outline':'Try '+shapes[game.hint.i].name+' instead':
   hold?(pad?'Slide ↔ · Turn with LB / RB':'Slide ↔ · Turn with Z / C'):game.spills>=2?'Try the flat side down.':'Stack 5 rocks. Keep them up for 3 seconds!'
  const headline='Lv '+game.number+' · '+(choose&&!game.hint&&!game.spills?stackName(game.number):message)
  if(title.textContent!==headline)title.textContent=headline
  root.classList.toggle('rockWin',win)
  const paws=Math.floor(game.balance/120)
  const progress=win?(first?'Guitar pick earned! · ':'')+game.points+' pts · '+game.finished.toFixed(1)+' s · Spills '+game.spills:
   '●'.repeat(n)+'○'.repeat(5-n)+'　'+(choose&&!n?'Stack 5 · Hold 3 s':'🐾'.repeat(paws)+'◌'.repeat(3-paws))
  if(info.textContent!==progress)info.textContent=progress
 }
 return {records,get game(){return game},reset,leave,pause,input,ui,stones,drag(dx){game.aim(dx*(this.scale||.005),0)}}
}
