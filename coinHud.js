import {choices} from './coinQuest.js'
import {winners,tricks,beds} from './coinRun.js'
import {petNames} from './trail.js'
export function coinHud(c,g,{box,dot,label,line,sticker,button,pill,badge,key,skill,touch,pad,large}){
 const q=g.rally,p=q.cars[0],{W,H}=g,mid=W/2,port=W<H,phase=q.phase
 const ink='#102f3b',paper='#fff5dc',gold='#ffc453',teal='#096964'
 const list=choices(q),confirm=touch?'':key+'   '
 if(list.length){
  const invite=!q.paused&&phase==='invite',result=!q.paused&&phase==='results'
  const row=!q.paused&&phase==='records'&&q.records[q.page-1]
  const title=row?'My scores · Level '+q.page:q.paused?'A little break':invite?'Drive the car?':result?winners(q).length>1?'Shared first place!':petNames[winners(q)[0].id]+' wins!':'Ten paw coins!'
  const sub=row?row.runs+(row.runs===1?' race':' races')+' · '+row.wins+(row.wins===1?' win':' wins')+' · Best '+row.best+' coins':result?'Level '+q.level+' · Best '+q.records[q.level-1].best+' coins'+(g.arcade.temporary?' · Temporary':''):q.paused?(q.manual?'Hold gas to move':'Steer and your car goes!'):invite?'Steer through gold coins. Most coins wins!':q.first?'Brass paw hubcap earned!':'What a drive!'
  const bw=Math.min(W-26,526),bh=large?69:58
  const h=127+list.length*(bh+12)+(result?123:0),y=invite?H-h-16:(H-h)/2
  if(!invite)box(mid,H/2,W,H,0,'#08273177')
  box(mid,y+h/2+8,bw,h,34,'#ad6532');box(mid,y+h/2,bw,h,34,paper,ink,4)
  label(title,mid,y+39,42,ink,0,'',0,bw-32)
  label(sub,mid,y+84,23,teal,900,'',0,bw-33)
  if(result){
    q.cars.forEach((o,i)=>{
     const x=mid+(i-1.5)*bw*.224
     if(i===0)box(x,y+163,bw*.21,108,21,gold)
     sticker('@'+o.id,x,y+142,53)
     label((i===0?'You':petNames[o.id])+' '+o.score,x,y+192,21,ink,900,'',0,bw*.2)
    })
  }
  list.forEach(([a,txt],i)=>button([a,({race:'🏁',solo:'🚗',scores:'🏆',earlier:'◀',later:'▶',repeat:'🔄',return:'↩',advance:'⭐',resume:'▶',exit:'↩',throttle:'🚗',help:'💡',again:'🔄',more:'🚗'})[a],(i===g.focus?confirm:'')+txt],mid,y+112+(result?123:0)+bh/2+i*(bh+12),bw-56,bh,i===g.focus))
  if(invite){
   const best=g.s.bests?.[p.id]
   pill(petNames[p.id]+'  •  '+tricks[p.id]+(best?'  •  Best '+best:''),mid,44,Math.min(W-38,419))
  }
  return
 }
 badge('pause','Ⅱ',W-54,54,34,pad?'Menu':touch?'':'Esc')
 if(['board','return','prize'].includes(phase)){
  button(['skip','⏭',confirm+'Skip'],W-105,H-57,173,55,true)
  if(g.pref.captions)pill(phase==='prize'?'A shiny brass hubcap!':phase==='return'?'Back to the yard':q.time<1.8?'A runaway coin!':'All aboard, '+petNames[p.id]+'!',mid,51,Math.min(328,W-212))
  return
 }
 box(92,51,154,64,27,ink)
 dot(51,51,23,gold,'#fff0a7',3);sticker('paw',51,51,31)
 label(String(p.score),111,52,39,p.happy?gold:paper)
 if(!q.solo){
  const sec=Math.ceil(q.clock)
  pill(Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),mid,51,136,64,sec<=15?'#af3726':ink)
  const first=winners(q)[0],x=port?84:W-192,y=port?126:51
  box(x,y,133,57,23,ink);sticker('@'+first.id,x-36,y,42);label('1st '+first.score,x+22,y,22,paper,900)
 }
 if(!port&&W>940){
   const x=W-122,y=191
   box(x,y,201,166,24,'#10373edd',paper,3)
   for(const [u,l] of beds)dot(x+u*4,y+l*4,18,'#62915d')
   for(const [u,l] of q.pads)dot(x+u*4,y+l*4,5,'#43dfdf')
   for(const a of q.coins)if(!a.wait)dot(x+a.x*4,y+a.z*4,a.bonus?4:2.1,gold)
   for(const o of [...q.cars].reverse()){
    const u=x+o.x*4,l=y+o.z*4
    if(o===p){dot(u,l,13,gold);line(u,l,u+20*Math.sin(p.yaw),l+20*Math.cos(p.yaw),gold,5)}
    sticker('@'+o.id,u,l,o===p?18:15)
   }
 }
 if(phase==='count'||!q.solo&&q.elapsed<.78)pill(phase==='count'?String(3-Math.floor(q.time)):'Go!',mid,H*.31,158,94,gold,ink)
 if(q.dash&&q.clock>9){
  const d=Math.atan2(-p.x,-p.z)-p.yaw
  pill((Math.sin(d)>0?'◀ ':'▶ ')+'Squirrel dash!',mid,port?198:124,238,43,gold,ink)
 }
 const r=large?48:39,x=W-72,y=H-83
 badge('special','@'+p.id,x,y,r,skill==='Space'&&touch?'':touch?'':skill,gold)
 c.beginPath();c.arc(x,y,r+5,-Math.PI/2,Math.PI*(1.5-.2*p.cool));c.strokeStyle=p.cool?paper:gold;c.lineWidth=6;c.stroke()
 pill(p.cool?Math.ceil(p.cool)+' s':tricks[p.id],W-96,y-r-33,177,39)
 badge('ok','paw',W-191,y,r,touch?'':key,gold)
 badge('help','💡',54,port?210:139,32,touch?'':pad?'↑':'H')
 if(touch||g.device==='key'){
  const s=large?84:64
  for(const [i,a] of ['left','right','up','down'].entries())button([a,'',['◀','▶','Gas','Brake'][i]],22+s*.5+i%2*(s+9),H-76-Math.floor(i/2)*(s+9),s,s)
 }
 if((phase==='count'||q.elapsed<5)&&(port||W>760)){
  const info=touch?'Hold arrows to steer • Tap your pet for a trick':pad?'Stick to steer • RT gas • LT brake • '+skill+' trick':'A D steer • W gas • S brake • Space trick'
  pill(info,mid,port?H-303:H-39,Math.min(495,port?W-23:W-530),43)
 }
}
