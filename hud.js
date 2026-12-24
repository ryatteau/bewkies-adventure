import {postMenu} from './crossing.js'
import {coinHud} from './coinHud.js'
import {toyCar} from './coinRun.js'
import {subtitle} from './moments.js'
import {brush} from './interface.js'
import {options} from './input.js'
import {shinies,huntTarget,by,petNames,book,places,range,bearing,wrap,chapters,times,all,available} from './trail.js'
import {nearest,high,route,ground,paths,trees,walls} from './routes.js'
import {clamp,mix} from './roster.js'
const ink='#102f3b',teal='#0a6862',gold='#ffc453',paper='#fff6df',white='#fffdf5',tau=Math.PI*2
import {clue,yards} from './ramble.js'
const headers={volume:'Sound levels',doghouse:'Doghouse games',extras:'Friends & help',library:'Books & movies',againStory:'Restart The Great Escape?',memories:'Replay a scene',switch:'Choose a friend',pause:'A little break',help:'Need a paw?',settings:'Make it yours',book:'Our little adventures',shape:'Find the match',nap:'A perfect place to rest',rest:'What sounds good?',map:'Our neighborhood',trust:'Make a friend',end:'Home, sweet home',controls:'How to play',replace:'Replace your adventure?',far:'Go or call?'}
export function ui(c,g,view,input,audio){
 let {box,dot,label,icon,line,logo,title}=brush(c),{device,s,pref,mode,t,lead:p}=g
 let W=g.W,H=g.H,mid=W/2,port=W/H<1.07,phone=innerHeight<560||innerWidth<600
 let large=pref.large||phone,touch=device==='touch',pad=device==='pad',key=touch?'🐾':pad?pref.swap?'X':'A':'E',skill=pad?pref.swap?'A':'X':'Space'
 let wave=pref.motion?0:Math.sin(t*4),goal=g.goal,project=(x,y,z)=>{let a=view.project(x,y,z);return {...a,x:W*a.x,y:H*a.y}}
 g.buttons=[]
 const sticker=(a,x,y,size)=>{
  if(a.startsWith('@')){
   dot(x,y,size*.57,paper,ink,3);c.save();c.beginPath();c.arc(x,y,size*.537,0,tau);c.clip()
   c.drawImage(view.w.pets[+a[1]].icon,x-size*.52,y-size*.52,size*1.04,size*1.04);c.restore()
  }else if(a==='🎾'){
   dot(x,y,size*.44,'#df372e',ink,1.7)
   c.beginPath();c.arc(x+size*.08,y-size*.057,size*.373,.37,2.8);c.strokeStyle=paper;c.lineWidth=3;c.stroke()
   line(x-size*.13,y-size*.47,x+size*.16,y-size*.47,'#339be0',5)
  }else if(a==='🛞'){
   line(x,y-size*.52,x,y-size*.16,'#a96c34',4);dot(x,y+size*.11,size*.29,'#ffffff00',ink,size*.175)
  }else if(a==='🎀'){
    c.save();c.translate(x,y);c.rotate(-.16)
    for(const d of [-1,1]){
      line(0,0,size*.29*d,size*.36,'#12519a',size*.144)
      c.beginPath();c.ellipse(size*.24*d,0,size*.244,size*.32,.37*d,0,tau);c.fillStyle='#168fce';c.fill()
    }
    dot(0,0,size*.165,'#6ee5ff',ink,1.4);c.restore()
   }else if(a==='paw')icon('paw',x,y,size,ink)
  else{
   c.font=size+'px "Segoe UI Emoji", "Segoe UI Symbol", sans-serif';c.textAlign='center';c.textBaseline='middle'
   c.fillStyle=ink;c.fillText(a,x,y+size*.044)
  }
 }
 function hit(a,x,y,w,h){g.buttons.push({a,x,y,w,h})}
 function badge(a,im,x,y,r,cap='',color=paper){
  hit(a,x,y,2*r,2*r)
  dot(x,y+4,r,'#102c4099');dot(x,y,r,color,ink,3);sticker(im,x,y,r*1.21)
  if(cap){let w=Math.max(31,cap.length*11+15);box(x,y+r-2,w,25,10,ink);label(cap,x,y+r-2,17,white,900)}
 }
 function button([a,im,txt],x,y,w,h,on=false,primary=false){
  let fill=on?gold:paper
  box(x,y+5,w,h,h*.37,'#092632af')
  if(on)box(x,y,w+9,h+9,h*.42,white)
  box(x,y,w,h,h*.37,fill,ink,3)
  if(im)sticker(im,x-w/2+h*.57,y,h*.485)
  label(txt,x+(im?h*.221:0),y+1,primary?38:Math.min(28,h*.474),ink,0,'',0,w-(im?h*1.16:27))
  hit(a,x,y,w,h)
   g.buttons.at(-1).label=txt
 }
 function pill(txt,x,y,w,h=49,bg=ink,col=white){
  box(x,y,w,h,h*.479,bg);label(txt,x,y+1,h*.475,col,880,'',0,w-23)
 }
 if(g.rally)return coinHud(c,g,{box,dot,label,line,sticker,button,pill,badge,key,skill,touch,pad,large})
 if(g.crossing){
   const q=g.crossing
   if(q.phase==='enter')return
   const bw=Math.min(484,W-132)
   const stacked=W<936
   pill('PUPPY POST '+q.level+' • '+q.count+' / 2 TOYS',stacked?mid:mid-264,39,Math.min(324,bw),44,ink,gold)
   pill(q.goal,stacked?mid:mid+137,stacked?92:39,stacked?Math.min(544,W-26):459,45,teal)
   if(q.phase==='run'){
     badge('pause','Ⅱ',W-45,45,29)
     const x=port?mid:W-132,y=H-(port?139:119),r=port?39:32
     for(const [a,txt,dx,dy] of [['left','◀',-1,0],['right','▶',1,0],['up','▲',0,-1],['down','▼',0,1]]){
       const u=x+dx*r*2.25,v=y+dy*r*2.25
       dot(u,v+4,r,ink);dot(u,v,r,paper,ink,3);label(txt,u,v,30,teal,900)
       hit(a,u,v,r*2.19,r*2.19)
     }
     const hint=pad?'D-pad or left stick   •   B pause':touch?'Tap an arrow to hop':'W A S D or arrows   •   Esc pause'
     pill(hint,port?mid:W/2,port?H-286:H-32,Math.min(404,W-24),40)
     if(!port)badge('back','↩',46,H-51,30)
     return
   }
   c.fillStyle='#0a21357d';c.fillRect(0,0,W,H)
   const records=g.arcade.post,list=postMenu(q,records),scores=q.phase==='records',n=scores?q.page:q.level
   const w=Math.min(510,W-34),y=(H-180-list.length*68)/2,r=records[n-1]
   box(mid,H/2,w,H-2*y,34,paper,ink,4)
   label(scores?'My scores · Level '+n:q.goal,mid,y+43,36,ink,900,'',0,w-26)
   const stats=scores?r.runs+(r.runs===1?' run':' runs')+' · Best '+r.best:(q.points?q.points+' points · ':'')+q.t.toFixed(1)+' s · '+q.bumps+' bumps'
   label(stats,mid,y+89,24,teal,900,'',0,w-24)
   label(g.arcade.temporary?'Temporary play':scores?'Fastest '+(r.ms/1000).toFixed(1)+' s · Fewest bumps '+r.bumps:'Level '+n+(r?' · Best '+r.best:''),mid,y+123,21,ink,900,'',0,w-24)
   list.forEach(([a,name],i)=>button([a,({again:'🔄',advance:'⭐',exit:'🏠',resume:'▶',scores:'🏆',earlier:'◀',later:'▶'})[a]||'↩',name],mid,y+184+i*68,w-56,54,g.focus===i))
   return
 }
 const list=options(g)
 if(mode==='title')return
 if(mode==='crew'){
  let midX=port?mid:W*.263
  {
   title('Meet the crew',midX,H*.09,port?52:65)
   let i=g.focus<4?g.focus:s.pet
   let yy=port?H*.181:H*.38
   title(petNames[i],midX,yy,54,gold)
   pill(['Zoomies','Perch','Tap it','Track'][i],midX,yy+59,204,45,teal)
   let size=Math.min(95,W/6.2)
   g.cols=1
   for(let i=0;i<4;i++)badge('pet'+i,'@'+i,mid+(i-1.5)*size*1.42,H*.795,size*.5,petNames[i],g.focus===i?gold:paper)
   button(list[4],mid,H*.94,202,49,g.focus===4)
   if(!port)title('Drag to turn',W*.72,H*.088,27)
  }
 }else if(mode==='play'&&g.ride){
   const {phase,seat,off}=g.ride
   badge('pause','Ⅱ',W-66,66,40,pad?'☰':touch?'':'Esc')
   if(phase==='sway'&&!off){
     const w=Math.min(270,(W-54)/2)
     button(['ok','paw',(touch?'':key+'   ')+'Hop off'],mid-w/2-9,H-72,w,72)
     button(['special','🛞',(touch?'':skill+'   ')+'Higher!'],mid+w/2+9,H-72,w,72,true)
   }else pill(off?'Hop off!':seat?'Hop on!':'Through the tire!',mid,H-70,266,52)
 }else if(mode==='play'&&g.rest==='watch'){
   badge('pause','Ⅱ',W-60,60,35,pad?'Menu':touch?'':'Esc')
   button(['ok','paw',(touch?'':key+'   ')+'Back'],W-115,H-61,183,57,true)
   if(pref.captions)pill('Hello, '+petNames[p.i]+'!',mid,port?135:H-59,Math.min(268,W-44))
 }else if(mode==='play'){
   const hunt=huntTarget(s),near=g.target(),guide=g.trailGoal,loud=g.hint>=2||g.trail>0||pref.trail
   // Route floating prompts beside the glass, including story markers beyond the wall.
   const pane=view.glass
   let left=Infinity,right=-Infinity,topEdge=Infinity,base=-Infinity
   if(pane?.visible){
     const {x,y,z}=pane.position,{width,height}=pane.geometry.parameters
     for(const side of [-1,1])for(const end of [-1,1]){
       const point=project(x,y+side*height/2,z+end*width/2)
       if(!point.front)continue
       left=Math.min(left,point.x);right=Math.max(right,point.x)
       topEdge=Math.min(topEdge,point.y);base=Math.max(base,point.y)
     }
   }
   function clearPane(x,y,r){
     if(x<left-r||x>right+r||y<topEdge-r||y>base+r)return x
     return clamp(x<(left+right)/2?left-r:right+r,r,W-r)
   }
   if(range(p,toyCar)<5&&near!==toyCar){
    const a=project(toyCar.x,.89,toyCar.z)
    if(a.front&&a.y>125&&a.y<H-152){dot(a.x,a.y,25,gold,ink,2);sticker('🚗',a.x,a.y,31)}
   }
   let rad=large?43:36,top=rad+23,bottom=H-rad-36
   // Project paw marks on the solved ground path, including corners behind the camera.
   if(guide){
     let dest=project(guide.x,p.high!=null?p.y+1:(guide.id==='tiny'?1.78:1.2)+wave*.075,guide.z)
    let u=clamp(dest.x,90,W-90),v=clamp(dest.y,131,H-182)
    let off=!dest.front||dest.x<24||dest.x>W-24
    if(off){let a=wrap(bearing(p,g.crumbs?.[0]||guide)-g.yaw);u=a>0?54:W-54;v=H*.419;icon(a>0?'prev':'next',u+(a>0?-31:31),v,24,paper)}
    if(!off)u=clearPane(u,v,44)
    if((!near||near.id!==guide.id)&&range(p,guide)>2){
     c.save();c.shadowColor='#76451b88';c.shadowBlur=11
     dot(u,v,30+wave*2,ink);dot(u,v,26+wave*2,gold);sticker(guide.icon||'paw',u,v,32);c.restore()
    if(!off)icon('down',u,v+37,21,white,5)
    }
   }
   for(let o of g.objects){
     if(g.huntHome&&!shinies.some(item=>item.id===o.id)||o.id===guide?.id||o===goal||o.id===near?.id||o.chapter>0&&o.chapter!==s.chapter||!available(s,o)||range(p,o)>4.85)continue
     let u=project(o.x,.81,o.z)
     u.x=clearPane(u.x,u.y,26)
     if(u.front&&u.y>110&&u.y<H-142){dot(u.x,u.y,19,'#fff7dbeb',teal,2);sticker(o.icon,u.x,u.y,21)}
   }
   let spot=nearest(high,p)
   if(p.i===1&&(range(p,spot)<3||p.high!=null)){
     let q=high[(p.high??-1)+1]||spot;if(p.high==null)q=spot
     let u=project(q.x,q.y+.05,q.z)
     u.x=clearPane(u.x,u.y,34)
     if(u.front){dot(u.x,u.y,23+wave*3,'#9affcfb0',paper,4);icon('paw',u.x,u.y,25,ink)}
   }
   badge('switch','@'+p.i,rad+24,top,rad,pad?'Y':touch?'':'Tab',gold)
   badge('pause','Ⅱ',W-rad-24,top,rad,pad?'☰':touch?'':'Esc')
   if(goal&&goal.chapter===1&&s.flags.squeak&&!s.flags.tiny)badge('story','📚',rad+24,top+2*rad+23,rad-3,touch||pad?'':'B')
   if(!port)badge('map','🗺️',rad*3+44,top,rad-5,touch||pad?'':'M')
   badge('title','🏠',W-rad-24,top+2*rad+23,rad-3)
   badge('help','💡',W-rad-24,top+4*rad+39,rad,pad?'↑':touch?'':'H',g.hint>1?gold:paper)
   let current=goal||near,text=g.taskText()||places[s.landmark][0]
   if(hunt&&!g.playingFlowers&&!g.auto&&g.hint<3){
    const count=shinies.filter(o=>s.flags[o.id]).length
    const place={goldCoin:'Blue cottage',silverKey:'Picnic blanket',blueGem:'Creek',treasure:'Back to the stump'}
    if(!goal){current=hunt;text=hunt.place||place[hunt.id]}
    const width=Math.min(328,W-154)
    box(mid,119,width,49,24,teal)
    sticker(hunt.id==='treasure'?'🦝':hunt.icon,mid-width/2+26,119,29)
    label('Lv '+g.huntLevel+'   '+count+' / 3   '+(goal?(hunt.place||place[hunt.id]):Math.floor(s.huntRun?.seconds||0)+' s'),mid+16,120,22,white,0,'',0,width-64)
   }
   if(near?.id==='hunt'&&!goal)text='Treasure hunt'
   if(g.playingFlowers){
     current=g.practiceGoal||by.flower0
     text=g.lights===3?'All three lit!':'Light the flowers  '+g.lights+' / 3'
     if(!(g.t<g.until)&&g.lights<3)pill('Turn the red dots to the top!',mid,125,Math.min(W-42,418),44,teal)
   }
   if(g.t<g.until&&g.msg&&g.msg!==text)pill(g.msg,mid,H*.277,Math.min(W-48,92+g.msg.length*15),46,teal)
   let w=Math.min(W-(port?235:448),Math.max(208,text.length*14.5+104))
   box(mid,50,w,63,31,ink);dot(mid-w/2+34,50,25,paper);sticker(current?.icon||'paw',mid-w/2+34,50,31)
   label(text,mid+25,52,large?29:27,white,0,'',0,w-94)
   if(g.t<g.againUntil&&!g.playingFlowers&&!g.auto&&g.lastSeen&&!(port&&g.hint>=3)){
    button(['restart','↻',touch?'Replay':pad?'Replay':'R   Replay'],port?mid:W-122,port?128:335,176,53)
   }
   if(!g.playingFlowers&&g.hint>=3||g.auto)button(g.auto?['stop','✋','Stop']:['guide','🐾','Show me'],mid,123,219,54,true)
   else if(g.teach===2&&goal?.id==='swing'&&g.age<8){
     let x=touch?108:mid,y=touch?H-(port?151:114):130
     if(!touch)pill(pad?'Left stick     ↑     Walk':'W     ↑     Walk',mid,y,232,51,teal)
     else {dot(x,y+wave*28,27,gold,ink,3);icon('up',x,y+wave*28,26,ink)}
   }else if(!hunt&&g.flash&&g.t-g.flash.time<1.42){
     let q=g.t-g.flash.time
     dot(mid,133,33,teal,paper,2);icon('check',mid,133,29+6*Math.sin(Math.PI*q),paper,4)
   }
   if(touch||input.stick){
     let z=input.stick||{x:106,y:H-(port?(g.tireReady?201:151):114)};dot(z.x,z.y,72,'#082c395e','#fff5cfb0',3)
     dot(z.x+43*(z.u||0),z.y-43*(z.v||0),32,'#fff3dcca')
   }
   if(g.tireReady){
     const w=Math.min(262,port?(W-54)/2:(W-358)/2)
     const h=large?74:62,y=H-(port?60:56)
     button(['ok','paw',(touch?'':key+'   ')+'Jump through'],mid-w/2-8,y,w,h,true)
     button(['special','🛞',(touch?'':skill+'   ')+'Swing'],mid+w/2+8,y,w,h)
     if(!port)badge('camera','🎥',W-72,H-74,34,pad?'B':touch?'':'Q')
     return
   }
   if(near?.id==='gold'||near?.id==='crossing'||near===toyCar){
     button(['ok','paw',(touch?'':key+'   ')+(near?.id==='gold'?near.text:near===toyCar?toyCar.text:'Doghouse games')],port&&touch?mid+72:mid,H-(port?121:54),Math.min(322,W-196),62,true)
     return
   }
   const short={butterfly:'Greet butterfly',chute:'Tap red ball',shelf:s.flags.shelf?'Play again':'Tap acorn',race:'Race boats',geese:'Watch goose',squeak:'Squeak!',swing:'Look closer',flap:'Open the door',toy:s.toy?'Drop rope':'Take rope',scratch:'Scratch',post:'Scrapbook',tiny:'Say hello',nest:'Look inside',chimes:'Ring',bell:'Ring',trust:'Say hello',cart:'Nudge',boat:'Free boat',porch:'Ring',pet:'Pet Bewkie'}
   let action=g.rest?'Wake up':near?.id==='juke'&&g.retryJukebox?'Open jukebox site':near?short[near.id]||(near.id===goal?.id?near.text.split(' ')[0]:near.text):'Hop'
   if(near?.id.startsWith('flower')){
    const i=+near.id.at(-1)
    action=g.lights===3&&near.practice?'Play again':'Turn '+['pink','yellow','daisy'][i]+'  '+g.wheelTurns[i]+'/'+(i+2)
   }
   if(near&&near.pet>=0&&near.pet!==p.i)action=petNames[near.pet]+'  •  '+action
   if(near||g.rest||!s.flags.squeak)button(['ok',near&&near.pet>=0?'@'+near.pet:'paw',(touch?'':key+'   ')+action],mid,H-47,Math.min(366,W-(port?273:484)),large?64:54,true)
   if(near&&!pref.motion)dot(W-rad-36,bottom-8,rad+19+wave*6,'#fffad033','#fffbd685',3)
   badge('ok','paw',W-rad-36,bottom-8,rad+10,touch?'':key,gold)
   if(!g.huntHome)badge('special','@'+p.i,port?W-rad-34:W-3*rad-65,port?bottom-2*rad-36:bottom-4,rad,touch?'':skill)
   if(!port||touch)badge('camera','🎥',W-rad-32,port?bottom-4*rad-57:bottom-2*rad-39,rad-6,pad?'B':touch?'':'Q')
   if(!touch&&!port&&(!near||W>1040))pill(pad?'Left stick   Walk    R   Look':'W A S D   Walk     Drag   Look',175,H-45,292,38,'#102f3bcd')
   if(pref.captions&&audio.caption?.until>t)pill(audio.caption.text,mid,H-138,207,38)
 }else if(mode==='film'){
   let {id,t:q}=g.show,txt=subtitle(id,q)
   if(txt)pill(txt,mid,H-59,Math.min(W-34,txt.length*14+66),large?57:50,'#102f3bf5')
   if(pref.captions&&id!=='finish'&&audio.caption?.until>t)pill(audio.caption.text,mid,H-123,202,39)
   button(['restart','↻',touch?'Replay':pad?'X   Replay':'R   Replay'],119,54,192,54)
   button(['skip','⏭',pad?'A   Skip':'Skip'],W-101,54,154,54)
 }else{
   c.fillStyle='#0626378e';c.fillRect(0,0,W,H)
   if(['huntWon','huntLobby','huntScores'].includes(mode)){
    const scores=mode==='huntScores',won=mode==='huntWon',last=g.huntResult
    const n=scores?g.scorePage:won?last.level:g.huntLevel
    const records=g.arcade.hunt,row=records[n-1],total=records.reduce((sum,r)=>sum+r.wins,0)
    const width=Math.min(520,W-34),height=239+list.length*72,y=(H-height)/2
    box(mid,H/2,width,height,36,paper,ink,4)
    label((scores?'My scores':won?'Treasure found!':'Treasure Hunt')+'  ·  Level '+n,mid,y+43,34,ink,900,'',0,width-28)
    for(const [i,o] of shinies.entries())sticker(o.icon,mid+(i-1)*62,y+97,43)
    const detail=won?last.points+' points   ·   '+last.seconds.toFixed(1)+' s':scores?row.wins+' wins   ·   '+total+' total':s.flags.hunt?'Keep looking for the treasures':'Find all three and return to the stump'
    label(detail,mid,y+150,25,teal,900,'',0,width-34)
    const best=row?'Best '+row.best+'   ·   Fastest '+(row.ms/1000).toFixed(1)+' s':'Finish faster for bonus points'
    label(g.arcade.temporary?'Temporary scores':best,mid,y+188,22,ink,900,'',0,width-32)
    g.cols=1
    list.forEach((o,i)=>button(o,mid,y+249+i*72,width-58,54,g.focus===i))
    return
   }
   if(mode==='map'){
    let sc=Math.min((W-105)/56,(H-197)/47),cx=mid-13*sc,cy=H*.512-15*sc
    let xx=x=>cx+x*sc,zz=z=>cy+z*sc
    let mw=56*sc,mh=47*sc
    box(mid,H*.512,mw,mh,35,'#f8e6be',ink,6)
    box(mid,H*.512,mw-23,mh-23,27,'#adc978','#e4d5a2',4)
    c.save();c.beginPath();c.roundRect(mid-mw/2+12,H*.512-mh/2+12,mw-24,mh-24,27);c.clip()
    for(let [x,z] of trees){dot(xx(x),zz(z),sc*.91,'#719850');dot(xx(x-.3),zz(z-.3),sc*.81,'#7da053')}
    c.lineCap='round'
    line(xx(-9),zz(35.2),xx(13),zz(35.2),'#4aafb2',sc*2.51)
    for(let path of paths)for(let i=1;i<path.length;i++){
     let [x,z]=path[i-1],[u,v]=path[i];line(xx(x),zz(z),xx(u),zz(v),'#ffe9b1',sc*1.26)
    }
    for(let w of walls)if(w.gate&&!s.routes.includes(w.gate)&&!s.flags[w.gate])sticker('🔒',xx(w.x),zz(w.z),17)
    c.restore()
    title(clue(s,yards),mid,29,29)
    pill('●  You     🐾  Clue     •     Pick a place',mid,72,Math.min(W-50,374),34)
    g.cols=1
    list.slice(0,12).forEach(([a,im,name],i)=>{
     let [,x,z]=places[i],u=xx(x),v=zz(z),on=g.focus===i,done=s.seen.includes(i)||i===4&&s.flags.nest
     if(i===2)u-=24
     if(i===8)v-=23
     if(i===4)v-=16
     if(i===3)v+=4
     let rr=Math.min(29,Math.max(24,sc*2.7))
     if(on)dot(u,v,rr+6,white)
     dot(u,v,rr,on?gold:done?paper:'#d5d8bf',ink,3);sticker(im,u,v,rr*1.28)
     if(done)dot(u+rr*.76,v+rr*.72,7,teal,paper,1)
     hit(a,u,v,rr*2.17,rr*2.17)
    })
    if(goal){let x=xx(goal.x),z=zz(goal.z);dot(x,z-25+wave*4,13,gold,ink,2);icon('paw',x,z-25+wave*4,17,ink)}
    const hunt=huntTarget(s)
    if(hunt){
     const x=xx(hunt.x),z=zz(hunt.z)
     dot(x,z,17,teal,gold,3);sticker(hunt.icon,x,z,23)
    }
    let u=xx(p.x),v=zz(p.z);dot(u,v,10+wave,ink,white,3);dot(u,v,5,'#ef6946')
    button(list.at(-1),mid-137,H-41,165,48,g.focus===13)
    button(list[12],mid,H-104,Math.min(W-30,316),49,g.focus===12)
    let step=list[g.focus]
    if(step&&g.focus<12)button([step[0],'paw',step[2]],mid+85,H-41,255,48,true)
    return
   }
   let n=list.length,cols=g.cols=n>5?2:1,rows=Math.ceil(n/cols)
   let wide=cols===2,cardW=Math.min(W-44,wide?876:584),h=Math.min(72,(H-178)/rows-14),top=(H-rows*(h+14))/2+49
   let heading=headers[mode]||'Adventure'
   if(mode==='memories'&&g.memories.length>8)heading+='   '+(g.reelPage+1)+' / '+Math.ceil(g.memories.length/8)
   if(mode==='far')heading=petNames[g.pending]+'  •  '+places[g.nearPlace(g.pack[g.pending])][0]
   if(mode==='book'||mode==='controls')top=H*.847
   let y=mode==='book'||mode==='controls'?H*.105:top-67
   title(heading,mid,y,Math.min(49,H*.071),paper,cardW)
   if(mode==='againStory'){
    sticker('🔄',mid,y-86,74)
    pill('Your story starts at page 1.',mid,y+46,Math.min(412,W-40),37,teal)
    top+=26
   }
   if(mode==='shape')sticker(g.puzzle.icon,mid+cardW*.43,y,61+7*wave)
   if(mode==='book'){
    if(!s.book.length)pill('Find little adventures to fill these pages.',mid,H*.192,Math.min(W-32,528),40,teal)
    book.forEach(([id,im],i)=>{
     let x=mid+((i%4)-1.5)*Math.min(147,W*.225),y=H*(.374+.271*Math.floor(i/4)),on=s.book.includes(id)
     c.save();c.translate(x,y);c.rotate((i%3-1)*.067);let size=Math.min(125,W*.19)
     box(0,0,size,size*1.17,12,on?paper:'#172e37',white,4)
     let pic=view.memories[id]
     if(on&&pic?.naturalWidth){
       c.drawImage(pic,-.45*size,-.53*size,.9*size,.86*size)
       sticker(im,.31*size,.39*size,.282*size)
     }else sticker(on?im:'paw',0,-7,size*.66)
     if(on)icon('check',0,size*.402,23,teal)
     c.restore()
    })
   }
   if(mode==='controls')for(let [i,txt] of ['Walk     Left stick   /   WASD   /   arrows','Look     Right stick   /   drag','Paw     '+(pref.swap?'X':'A')+'   /   E   /   Enter','Skill     '+(pref.swap?'A':'X')+'   /   Space','Friends     Y   /   Tab   /   1 – 4','Help     ↑   /   H     •     Camera     B   /   Q','Pause     Menu   /   Escape','Bewkie at the tire     Paw to jump   /   Skill to swing'].entries())title(txt,mid,H*(.212+i*.076),31,white,W-56)
   list.forEach((o,i)=>{
    let w=cardW/cols-21,y=top+Math.floor(i/cols)*(h+14)+h/2,x=mid+((i%cols)-(cols-1)/2)*(w+21)
    if(mode==='map'&&!s.seen.includes(i)&&i<12&&!(i===4&&s.flags.nest))o[2]='?  '+o[2]
    button(o,x,y,w,h,i===g.focus)
   })
 }
 if(pref.captions&&audio.spoken&&audio.until>performance.now()&&g.inPlay&&!g.ride&&(audio.spoken!==g.msg||t>=g.until)&&audio.spoken!==g.target()?.text&&audio.spoken!==g.taskText()&&audio.spoken!==goal?.text){
  pill(audio.spoken,mid,H-193,Math.min(W-32,Math.max(222,audio.spoken.length*13+46)),44,teal)
 }
 if(g.db.temporary&&!(g.inPlay&&s.flags.hunt))pill('Temporary play • Save a copy',mid,107,322,35,'#8a3425')
}
