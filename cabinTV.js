import * as T from './vendor/three.module.min.js'
import {channels} from './cabinChannels.js'
import {cabinWalk,nearPickleTree} from './cabinRoom.js'

export const atDoor=g=>g.mode==='play'&&!g.busy&&!g.home&&!g.nav&&Math.abs(g.p.x-6.6)<1.36&&g.p.z>4.46&&g.p.z<6.6

export function movieNight(g,hud,clear,action){
 const outside=g.p
 g.save()
 const c=g.cabin={phase:'walk',t:0,lean:0}
 const p=g.p={x:3.95,z:0,y:0,yaw:-Math.PI/2,gait:0,distance:0}
 const remote=document.createElement('div')
 remote.id='remote'
 remote.innerHTML='<div id="tvTiles"></div><div id="tvNumber"></div><div id="tvCaption" role="status"></div><div id="tvKeys"></div>'
 hud.append(remote)
 const [tiles,number,caption,keys]=remote.children
 const panel=document.createElement('canvas')
 panel.width=960;panel.height=540
 const ctx=panel.getContext('2d'),card=new T.CanvasTexture(panel)
 card.colorSpace=T.SRGBColorSpace
 let matte
 let index=0,state='off',prev='',video,texture,timeout,showUntil=0,awarded=false
 const click=()=>g.sound('remote',.043)
 const atTree=()=>c.phase==='walk'&&nearPickleTree(p.x,p.z)
 const site='https://opickletree.com/'
 const link=document.createElement('a')
 link.href=site;link.target='_blank';link.rel='noopener noreferrer'
 link.textContent='Open Christmas Pickle ↗'
 link.style.cssText='position:absolute;top:23%;left:50%;transform:translateX(-50%);background:#ffc553;color:#39281d;padding:.6em 1em;border-radius:2em;white-space:nowrap;pointer-events:auto;z-index:5'
 link.hidden=true
 link.onclick=()=>{link.hidden=true}
 hud.append(link)
 function visitTree(){
   const tab=window.open('about:blank','_blank')
   link.hidden=!!tab
   if(tab){tab.opener=null;tab.location.replace(site)}
 }
 const label=()=>atTree()?'Christmas Pickle ↗':p.x>3.45&&Math.abs(p.z)<1.4?'Go outside':Math.abs(p.x)<2.72&&p.z>=-1.75&&p.z<.75?'Sit & watch':''
 // Hold one complete Christmas show for replays during this visit.
 let christmasURL,download,progress=''
 function cancelDownload(){
   download?.abort();download=null;progress=''
 }
 async function loadChristmas(v,url){
   const controller=download=new AbortController()
   const reset=()=>{
     clearTimeout(timeout)
     timeout=setTimeout(()=>{if(download===controller)fail()},30000)
   }
   state='loading';progress='Loading show…';reset()
   try{
     const response=await fetch(url,{signal:controller.signal})
     if(!response.ok)throw Error('TV download failed')
     const size=Number(response.headers.get('Content-Length'))
     const reader=response.body.getReader(),chunks=[]
     let bytes=0
     while(true){
       const {done,value}=await reader.read()
       if(download!==controller)return
       if(done)break
       reset();chunks.push(value);bytes+=value.length
       if(size)progress='Loading show '+Math.min(99,Math.floor(100*bytes/size))+'%'
     }
     if(!bytes||(size&&bytes!==size))throw Error('Incomplete show')
     christmasURL=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}))
     download=null;progress='';v.src=christmasURL
     play()
   }catch(err){
     if(download===controller)fail()
   }
 }
 function stop(){
   cancelDownload()
   clearTimeout(timeout)
   if(video){
     video.onended=video.onerror=video.onplaying=video.onwaiting=video.ontimeupdate=null
     video.pause();video.removeAttribute('src');video.load();video.remove()
     video=null
   }
   texture?.dispose();texture=null
   c.lean=0
 }
 function leave(){
   if(christmasURL)URL.revokeObjectURL(christmasURL)
   stop();matte?.removeFromParent();matte?.material.dispose();card.dispose();remote.remove();link.remove();clear()
   g.cabin=null;g.p=outside;g.p.gait=0;g.changed()
 }
 function phase(name){
   c.phase=name;c.t=0;clear()
 }
 function rise(){stop();state='off';phase('rise')}
 function choices(){stop();state='choices';showUntil=0;click()}
 function fail(){stop();state='error'}
 function guard(){
   clearTimeout(timeout)
   timeout=setTimeout(fail,9000)
 }
 function pause(){
   if(video&&['playing','loading'].includes(state)){
     cancelDownload();state='paused';clearTimeout(timeout);video.pause()
   }
 }
 function play(){
   const v=video
   v.volume=.74
   v.muted=g.s.quiet
   state='loading';guard()
   v.play().catch(err=>{
     if(video!==v||state!=='loading')return
     if(err.name==='NotAllowedError')pause()
     else fail()
   })
 }
 function tune(i){
   stop();click()
   index=(i+channels.length)%channels.length
   showUntil=g.t+1.7
   const channel=channels[index]
   if(!channel.available){state='soon';return}
   const v=video=document.createElement('video')
   v.playsInline=true;v.hidden=true;v.disablePictureInPicture=true
   remote.prepend(v)
   v.onerror=fail
   v.onwaiting=()=>{if(state==='playing'){state='loading';guard()}}
   v.onplaying=()=>{
     if(state==='paused'||g.panel){v.pause();return}
     clearTimeout(timeout);state='playing'
     if(!texture){
       if(channel.id==='dog-house')return
       texture=new T.VideoTexture(v)
       texture.colorSpace=T.SRGBColorSpace
     }
   }
   v.onended=e=>{
     if(!e.isTrusted||!v.ended||(!texture&&v.hidden)||v.error||!Number.isFinite(v.duration)||v.currentTime<v.duration-.15)return
     stop();state='ended';awarded=!g.s.moviePatch
     if(awarded){g.s.moviePatch=true;g.save();g.sound('gift')}
   }
   const url='./assets/cabin-tv/'+channel.file
   if(channel.id==='dog-house'){
     v.dataset.program=channel.id
     v.hidden=false
     v.style.cssText='position:absolute;left:0;top:0;width:960px;height:540px;transform-origin:0 0;visibility:hidden;pointer-events:none'
     if(!christmasURL)return loadChristmas(v,url+'?tv=2')
     v.src=christmasURL
   }else v.src=url
   play()
 }
 function input(a){
   if(c.phase==='walk'){
     if(a==='ok'&&atTree())visitTree()
     else if(a==='ok'&&label()==='Go outside')leave()
     else if(a==='ok'&&label()){
       phase(Math.hypot(p.x+.65,p.z+.2)>.64?'approach':'sit')
       p.gait=0
     }
     else if(a==='back')leave()
     return
   }
   if(c.phase!=='watch')return
   if(a==='upOff')rise()
   else if(a==='back')state==='choices'?rise():choices()
   else if(a==='left'||a==='right'){
     const i=(index+(a==='left'?-1:1)+channels.length)%channels.length
     if(state==='choices'){index=i;click()}
     else tune(i)
   }else if(a==='ok'){
     if(state==='playing'||state==='loading')pause()
     else if(state==='paused')video.readyState>=2?play():tune(index)
     else if(state==='soon')choices()
     else tune(index)
   }else if(a.startsWith('tile'))tune(Number(a.slice(4)))
 }
 function tick(dt,x,z){
   g.t+=dt;c.t+=dt
   if(c.phase==='walk'){
     const d=Math.hypot(x,z),step=dt*3.15/Math.max(1,d),ox=p.x,oz=p.z
     if(cabinWalk(p.x+x*step,p.z))p.x+=x*step
     if(cabinWalk(p.x,p.z+z*step))p.z+=z*step
     const dist=Math.hypot(p.x-ox,p.z-oz)
     if(dist)p.yaw=Math.atan2(p.x-ox,p.z-oz)
     p.distance+=dist;p.gait=Math.min(1,dist/(dt*3.15||1))
   }else if(c.phase==='approach'){
     const dx=-.65-p.x,dz=-.2-p.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*3.15)
     p.yaw=Math.atan2(dx,dz);p.x+=dx*step/d;p.z+=dz*step/d
     p.distance+=step;p.gait=1
     if(d-step<.08){p.gait=0;phase('sit')}
   }else if(c.phase==='sit'&&c.t>=3.35){phase('watch');index=0;choices()}
   else if(c.phase==='rise'&&c.t>=1.65){
     Object.assign(p,{x:-.65,z:-.2,yaw:Math.PI,gait:0})
     phase('walk')
   }
   const cue=channels[index].lean
   if(video){
     video.muted=g.s.quiet
     if(cue!=null&&!g.s.less)c.lean=Math.max(0,1-Math.abs(video.currentTime-cue-.65)/.75)
   }
 }
 function button(row,title,a){
   const b=document.createElement('button')
   b.textContent=title;b.onclick=()=>action(a);row.append(b)
   return b
 }
 function drawCard(){
   const gradient=ctx.createLinearGradient(0,0,0,540)
   gradient.addColorStop(0,'#123747');gradient.addColorStop(1,'#127375')
   ctx.fillStyle=gradient;ctx.fillRect(0,0,960,540)
   function text(str,x,y,size,color='#fff4cf',font='Lilita'){
     ctx.fillStyle=color;ctx.font=size+'px '+font;ctx.textAlign='center';ctx.fillText(str,x,y,908)
   }
   if(texture){
     // A separate backing plane keeps a portrait original uncropped.
     ctx.globalAlpha=.23
     for(let i=0;i<8;i++)for(let j=0;j<5;j++)text('🐾',60+i*120,60+j*118+(i%2)*48,49,'#ffeabe','"Segoe UI Emoji", sans-serif')
     ctx.globalAlpha=1
   }else if(state==='choices'){
     text('Movie night',480,93,72)
     channels.forEach(({icon},i)=>{
       const pitch=880/channels.length,x=40+(i+.5)*pitch,active=index===i
       ctx.fillStyle=active?'#ffca53':'#fffae6'
       ctx.beginPath();ctx.roundRect(x-pitch/2+10,137,pitch-20,250,39);ctx.fill()
       text(icon,x,306,110,'#184861','"Segoe UI Emoji", sans-serif')
       text(i+1,x,366,46,'#103942')
     })
     text(channels[index].title,480,477,56)
   }else{
     text(state==='ended'?'⭐':channels[index].icon,480,207,126,'#fff','"Segoe UI Emoji", sans-serif')
     text(({soon:'New movie coming soon!',error:'Oops! Try again',ended:awarded?'You earned a TV patch!':'The end',paused:'Press Play'})[state]||channels[index].title,480,342,59)
   }
   card.needsUpdate=true
 }
 function ui(pad){
   if(!atTree())link.hidden=true
   remote.hidden=c.phase!=='watch'
   if(remote.hidden){prev='';return}
   number.textContent=g.t<showUntil?'CH '+(index+1):''
   const sub=state==='playing'?channels[index].captions.filter(([t])=>t<=video.currentTime).at(-1)?.[1]:
     state==='choices'?(pad?'◀  ▶   D-pad    ·    A  Watch    ·    B  Get up':'←  →  Choose    ·    E  Watch    ·    Q  Get up'):
     state==='loading'?progress||'Tuning…':state==='paused'?'Press Play':''
   if(caption.textContent!==(sub||''))caption.textContent=sub||''
   const key=[state,index,pad].join()
   if(prev===key)return
   prev=key;drawCard()
   tiles.replaceChildren();keys.replaceChildren()
   if(state==='choices'){
     channels.forEach(({title},i)=>button(tiles,title,'tile'+i).setAttribute('aria-pressed',index===i))
   }
   button(keys,'◀','left').ariaLabel='Previous channel'
   const title={paused:'▶ Play',loading:'Ⅱ Pause',playing:'Ⅱ Pause',error:'Try again',ended:'Again',choices:'▶ Watch'}[state]
   if(title)button(keys,title,'ok').className='primary'
   button(keys,'▶','right').ariaLabel='Next channel'
   if(state!=='choices')button(keys,'Channels','back')
   button(keys,'Get up','upOff')
 }
 // The viewing camera is fixed. Composite the native movie onto its screen
 // and redraw the room only when the viewport changes or playback ends.
 let backdrop=''
 function reuseRoom(w,h){
   if(!video||video.hidden){backdrop='';return false}
   const key=w+'x'+h
   if(backdrop===key&&video.style.visibility==='visible')return true
   backdrop=key
   return false
 }
 function projectMovie(screen,camera){
   const w=remote.clientWidth,h=remote.clientHeight
   if(!w||!h)return
   const point=(x,y)=>{
     const p=screen.localToWorld(new T.Vector3(x,y,0)).project(camera)
     return [(1+p.x)*w/2,(1-p.y)*h/2]
   }
   // The camera has pitch but no yaw. The horizontal edges remain parallel.
   const [x,y]=point(-2.8,1.575),[right]=point(2.8,1.575)
   const [left,bottom]=point(-2.8,-1.575),[end]=point(2.8,-1.575)
   const k=(right-x)/(end-left)
   const m=[(right-x)/960,0,0,0,(left*k-x)/540,(bottom*k-y)/540,0,(k-1)/540,0,0,1,0,x,y,0,1]
   video.style.transform='matrix3d('+m.join(',')+')'
   video.style.visibility='visible'
 }
 function paint(screen,camera,after){
   if(!after){
     const map=texture||(state!=='off'?card:null)
     if(screen.material.map!==map){
       screen.material.map=map;screen.material.needsUpdate=true
       const ratio=texture?video.videoWidth/video.videoHeight*9/16:1
       if(Math.abs(ratio-1)>.001&&!matte){
         matte=new T.Mesh(screen.geometry,new T.MeshBasicMaterial({map:card,toneMapped:false}))
         matte.position.copy(screen.position);matte.position.z-=.002
         screen.parent.add(matte)
       }
       if(matte)matte.visible=Math.abs(ratio-1)>.001
       screen.scale.set(Math.min(1,ratio),Math.min(1,1/ratio),1)
     }
     return
   }
   if(video&&!video.hidden)return projectMovie(screen,camera)
   if(state!=='choices')return
   const corner=(x,y)=>screen.localToWorld(new T.Vector3(x,y,0)).project(camera)
   const a=corner(-2.57,.78),b=corner(2.57,-.7)
   Object.assign(tiles.style,{left:(a.x+1)*50+'%',top:(1-a.y)*50+'%',width:(b.x-a.x)*50+'%',height:(a.y-b.y)*50+'%'})
 }
 c.tv={reuseRoom,tick,label,input,paint,ui,leave,pause}
}
