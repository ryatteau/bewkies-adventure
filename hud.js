import {brush} from './interface.js'
import {options} from './input.js'
import {by,petNames,book,places,range,bearing,wrap,chapters,times,all,available} from './trail.js'
import {nearest,high,route,ground,paths,trees,walls} from './routes.js'
import {clamp,mix} from './roster.js'
const ink='#102f3b',teal='#0a6862',gold='#ffc453',paper='#fff6df',white='#fffdf5',tau=Math.PI*2
const headers={switch:'Choose a friend',pause:'A little break',help:'Need a paw?',settings:'Make it yours',book:'Our little adventures',shape:'Find the match',nap:'A perfect place to rest',rest:'What sounds good?',map:'Our neighborhood',trust:'Make a friend',end:'Home, sweet home',controls:'How to play',replace:'Replace your adventure?',far:'Go or call?'}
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
  let fill=on||primary?gold:paper
  box(x,y+5,w,h,h*.37,'#092632af')
  if(on)box(x,y,w+9,h+9,h*.42,white)
  box(x,y,w,h,h*.37,fill,ink,3)
  if(im)sticker(im,x-w/2+h*.57,y,h*.485)
  label(txt,x+(im?h*.221:0),y+1,primary?38:Math.min(28,h*.474),ink,0,'',0,w-(im?h*1.16:27))
  hit(a,x,y,w,h)
 }
 function pill(txt,x,y,w,h=49,bg=ink,col=white){
  box(x,y,w,h,h*.479,bg);label(txt,x,y+1,h*.475,col,880,'',0,w-23)
 }
 const list=options(g)
 if(mode==='title'||mode==='crew'){
  let midX=port?mid:W*.263
  if(mode==='title'){
    logo(midX,port?H*.121:H*.218,port?1.36:1.47)
    title('A Little Dog. A Big World.',midX,port?H*.219:H*.38,port?33:35,white,W*.77)
    pill('ADVENTURE EDITION',midX,port?H*.268:H*.466,242,35,teal,white)
    let y=port?H*.721:H*.61
    g.cols=1
    list.forEach((o,i)=>button(o,midX,y+[0,86,151][i],i?277:340,i?49:72,i===g.focus,i===0))
  }else{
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
 }else if(mode==='play'){
   const near=g.target(),guide=g.auto||goal,loud=g.hint>=2||g.trail>0||pref.trail
   let rad=large?43:36,top=rad+23,bottom=H-rad-36
   // Project paw marks on the solved ground path, including corners behind the camera.
   if(guide){
    if(g.t>(g.crumbTime||0)||g.crumbGoal!==guide.id||!g.crumbs){
     g.crumbs=route(p,guide,s,p.i);g.crumbTime=g.t+.37;g.crumbGoal=guide.id
    }
    let points=[p,...g.crumbs],dist=0
    if(loud||!near)for(let i=1;i<points.length&&dist<13;i++){
     let a=points[i-1],b=points[i],d=range(a,b),n=Math.ceil(d/.72)
     for(let j=1;j<=n;j++){
      let x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n);dist+=d/n
      if(dist<2.05||dist>(loud?13:3.8)||d<.82)continue
      let u=project(x,ground(x,z)+.1,z)
      if(!u.front)continue
      let h=clamp(81/(dist+1),11,27)
      c.save();c.translate(u.x,u.y);c.rotate(-wrap(bearing(a,b)-g.yaw));c.scale(1,.73)
      c.globalAlpha=loud?.98:.71;icon('paw',0,0,h+6,ink);icon('paw',0,0,h,Math.sin(dist*2-t*5)>0?paper:gold);c.restore()
     }
    }
    let dest=project(guide.x,p.high!=null?p.y+1:1.2+wave*.075,guide.z)
    let u=clamp(dest.x,90,W-90),v=clamp(dest.y,131,H-182)
    let off=!dest.front||dest.x<24||dest.x>W-24
    if(off){let a=wrap(bearing(p,points[1]||guide)-g.yaw);u=a>0?54:W-54;v=H*.419;icon(a>0?'prev':'next',u+(a>0?-31:31),v,24,paper)}
    if((!near||near.id!==guide.id)&&range(p,guide)>2){
     c.save();c.shadowColor='#76451b88';c.shadowBlur=11
     dot(u,v,30+wave*2,ink);dot(u,v,26+wave*2,gold);sticker(guide.icon||'paw',u,v,32);c.restore()
    if(!off)icon('down',u,v+37,21,white,5)
    }
   }
   for(let o of all){
     if(o===goal||o===near||o.chapter>0&&o.chapter!==s.chapter||!available(s,o)||range(p,o)>4.85)continue
     let u=project(o.x,.81,o.z)
     if(u.front&&u.y>110&&u.y<H-142){dot(u.x,u.y,19,'#fff7dbeb',teal,2);sticker(o.icon,u.x,u.y,21)}
   }
   let spot=nearest(high,p)
   if(p.i===1&&(range(p,spot)<3||p.high!=null)){
     let q=high[(p.high??-1)+1]||spot;if(p.high==null)q=spot
     let u=project(q.x,q.y+.05,q.z)
     if(u.front){dot(u.x,u.y,23+wave*3,'#9affcfb0',paper,4);icon('paw',u.x,u.y,25,ink)}
   }
   badge('switch','@'+p.i,rad+24,top,rad,pad?'Y':touch?'':'Tab',gold)
   badge('pause','Ⅱ',W-rad-24,top,rad,pad?'☰':touch?'':'Esc')
   if(!port)badge('map','🗺️',rad*3+44,top,rad-5,touch||pad?'':'M')
   badge('help','💡',W-rad-24,top+2*rad+23,rad,pad?'↑':touch?'':'H',g.hint>1?gold:paper)
   let current=near||goal,text=g.t<g.until?g.msg:current?.text||places[s.landmark][0]
   let w=Math.min(W-(port?235:448),Math.max(208,text.length*14.5+104))
   box(mid,50,w,63,31,ink);dot(mid-w/2+34,50,25,paper);sticker(current?.icon||'paw',mid-w/2+34,50,31)
   label(text,mid+25,52,large?29:27,white,0,'',0,w-94)
   if(g.hint>=3||g.auto)button(g.auto?['stop','✋','Stop']:['guide','🐾','Show me'],mid,123,219,54,true)
   else if(g.teach===2&&goal?.id==='swing'&&g.age<8){
     let x=touch?108:mid,y=touch?H-(port?151:114):130
     if(!touch)pill(pad?'Left stick     ↑     Walk':'W     ↑     Walk',mid,y,232,51,teal)
     else {dot(x,y+wave*28,27,gold,ink,3);icon('up',x,y+wave*28,26,ink)}
   }else if(g.flash&&g.t-g.flash.time<1.42){
     let q=g.t-g.flash.time
     dot(mid,133,33,teal,paper,2);icon('check',mid,133,29+6*Math.sin(Math.PI*q),paper,4)
   }
   if(touch||input.stick){
     let z=input.stick||{x:106,y:H-(port?151:114)};dot(z.x,z.y,72,'#082c395e','#fff5cfb0',3)
     dot(z.x+43*(z.u||0),z.y-43*(z.v||0),32,'#fff3dcca')
   }
   let action=g.rest?'Wake up':near?near.text:'Hop'
   if(near&&near.pet>=0&&near.pet!==p.i)action=petNames[near.pet]+'  •  '+action
   if(near||g.rest||!s.flags.squeak)button(['ok',near&&near.pet>=0?'@'+near.pet:'paw',(touch?'':key+'   ')+action],mid,H-47,Math.min(366,W-(port?273:484)),large?64:54,true)
   if(near&&!pref.motion)dot(W-rad-36,bottom-8,rad+19+wave*6,'#fffad033','#fffbd685',3)
   badge('ok','paw',W-rad-36,bottom-8,rad+10,touch?'':key,gold)
   badge('special','@'+p.i,port?W-rad-34:W-3*rad-65,port?bottom-2*rad-36:bottom-4,rad,touch?'':skill)
   if(!port||touch)badge('camera','🎥',W-rad-32,port?bottom-4*rad-57:bottom-2*rad-39,rad-6,pad?'B':touch?'':'Q')
   if(!touch&&!port)pill(pad?'Left stick   Walk    R   Look':'W A S D   Walk     Drag   Look',175,H-45,292,38,'#102f3bcd')
   if(pref.captions&&audio.caption?.until>t)pill(audio.caption.text,mid,H-138,207,38)
 }else if(mode==='film'){
   let {id,t:q}=g.show,txt=by[id]?.after
   if(txt&&q>.4)pill(txt,mid,H-56,Math.min(W-74,txt.length*14+64),49,'#102f3bed')
   if(pref.captions&&id!=='finish'&&audio.caption?.until>t)pill(audio.caption.text,mid,H-123,202,39)
   if(id!=='finish'||q<2.5)button(['skip','⏭','Skip'],W-107,52,159,47)
 }else{
   c.fillStyle='#0626378e';c.fillRect(0,0,W,H)
   if(mode==='map'){
    let sc=Math.min((W-105)/56,(H-152)/47),cx=mid-13*sc,cy=H*.49-15*sc
    let xx=x=>cx+x*sc,zz=z=>cy+z*sc
    let mw=56*sc,mh=47*sc
    box(mid,H*.49,mw,mh,35,'#f8e6be',ink,6)
    box(mid,H*.49,mw-23,mh-23,27,'#adc978','#e4d5a2',4)
    c.save();c.beginPath();c.roundRect(mid-mw/2+12,H*.49-mh/2+12,mw-24,mh-24,27);c.clip()
    for(let [x,z] of trees){dot(xx(x),zz(z),sc*.91,'#719850');dot(xx(x-.3),zz(z-.3),sc*.81,'#7da053')}
    c.lineCap='round'
    line(xx(-9),zz(35.2),xx(13),zz(35.2),'#4aafb2',sc*2.51)
    for(let path of paths)for(let i=1;i<path.length;i++){
     let [x,z]=path[i-1],[u,v]=path[i];line(xx(x),zz(z),xx(u),zz(v),'#ffe9b1',sc*1.26)
    }
    for(let w of walls)if(w.gate&&!s.routes.includes(w.gate)&&!s.flags[w.gate])sticker('🔒',xx(w.x),zz(w.z),17)
    c.restore()
    title('Our neighborhood',mid,40,39)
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
    let u=xx(p.x),v=zz(p.z);dot(u,v,10+wave,ink,white,3);dot(u,v,5,'#ef6946')
    button(list.at(-1),mid-137,H-41,165,48,g.focus===12)
    let step=list[g.focus]
    if(step&&g.focus<12)button([step[0],'paw',step[2]],mid+85,H-41,255,48,true)
    return
   }
   let n=list.length,cols=g.cols=n>5?2:1,rows=Math.ceil(n/cols)
   let wide=cols===2,cardW=Math.min(W-44,wide?876:584),h=Math.min(72,(H-178)/rows-14),top=(H-rows*(h+14))/2+49
   let heading=headers[mode]||'Adventure'
   if(mode==='far')heading=petNames[g.pending]+'  •  '+places[g.nearPlace(g.pack[g.pending])][0]
   if(mode==='book'||mode==='controls')top=H*.847
   let y=mode==='book'||mode==='controls'?H*.105:top-67
   title(heading,mid,y,Math.min(49,H*.071),paper,cardW)
   if(mode==='shape')sticker(g.puzzle.icon,mid+cardW*.43,y,61+7*wave)
   if(mode==='book'){
    book.forEach(([id,im],i)=>{
     let x=mid+((i%4)-1.5)*Math.min(147,W*.225),y=H*(.342+.271*Math.floor(i/4)),on=s.book.includes(id)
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
   if(mode==='controls')for(let [i,txt] of ['Walk     Left stick   /   WASD   /   arrows','Look     Right stick   /   drag','Paw     '+(pref.swap?'X':'A')+'   /   E   /   Enter','Skill     '+(pref.swap?'A':'X')+'   /   Space','Friends     Y   /   Tab   /   1 – 4','Help     ↑   /   H     •     Camera     B   /   Q','Pause     Menu   /   Escape'].entries())title(txt,mid,H*(.24+i*.079),31,white,W-56)
   list.forEach((o,i)=>{
    let w=cardW/cols-21,y=top+Math.floor(i/cols)*(h+14)+h/2,x=mid+((i%cols)-(cols-1)/2)*(w+21)
    if(mode==='map'&&!s.seen.includes(i)&&i<12&&!(i===4&&s.flags.nest))o[2]='?  '+o[2]
    button(o,x,y,w,h,i===g.focus)
   })
 }
 if(g.db.temporary)pill('Temporary play • Save a copy',mid,107,322,35,'#8a3425')
}
