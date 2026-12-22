import {pages} from './doghouse.js'
import {start,step,winners,useTrick,recover} from './coinRun.js'
export function leave(g){
 const q=g.rally
 g.rally=null
 g.page(q.returnTo)
 g.focus=q.focus
}
function phase(g,name){
 const q=g.rally
 q.phase=name;q.time=0;q.partial=0
 g.page('rally')
}
export function enter(g,replay=false){
 if(!replay){g.save();g.arcade.unlock('car')}
 const records=g.arcade.car
 g.rally={...start(g.s.pet,true,Math.random,records.length+1),records,returnTo:g.mode,focus:g.focus,replay,manual:!!g.manualDrive,first:replay}
 phase(g,replay?'prize':'invite')
}
export function pauseDrive(g){
 const q=g.rally
 if(q.paused)return
 q.paused=true;q.old=g.focus;g.page('rally')
}
function cash(g){
 const q=g.rally,s=g.s,c=q.cars[0]
 if(q.paid||q.replay)return
 q.first=q.first||!s.hubcap;q.paid=true;s.hubcap=true
 if(!q.solo){
  g.arcade.record('car',q.level,c.score,winners(q).includes(c),q.elapsed)
  s.bests??=[0,0,0,0]
  q.best=c.score>s.bests[c.id]
  s.bests[c.id]=Math.max(c.score,s.bests[c.id])
  if(winners(q).includes(c)&&!g.firstToot){g.fx('fanfare');g.firstToot=true}
 }
 g.save()
}
function finish(g){
 const q=g.rally
 phase(g,q.first?'prize':'return')
}
export function choices(q){
 if(q.paused&&q.phase!=='drive')return [['resume','Continue'],['exit','Back to my adventure']]
 if(q.paused)return [['resume','Keep driving'],['throttle',q.manual?'Gas • Manual':'Gas • Automatic'],['help','Help me turn around'],['exit','Back to my adventure']]
 const scores=['scores','My scores'],exit=['exit',q.returnTo==='doghouse'?'Doghouse games':'Back']
 switch(q.phase){
 case 'records':return [['repeat','Race this level'],...pages(q.page,q.records),['return','Back']]
 case 'invite':return [['race','Coin Run · Level '+q.level],['solo','Just drive'],...(q.records.length?[scores]:[]),exit]
 case 'results':return [['advance','Next level · '+(q.level+1)],['again','Drive again'],scores,exit]
 case 'ten':return [['more','Keep driving'],['exit','Head back']]
 default:return []
 }
}
export function driveCommand(g,a){
 const q=g.rally,c=q.cars[0],list=choices(q)
 if(a==='pause'&&!q.paused){pauseDrive(g);return}
 if(list.length){
  if(['up','down','left','right'].includes(a)){
    g.focus=(g.focus+list.length+(['left','up'].includes(a)?-1:1))%list.length;g.fx('next');return
  }
  if(a==='ok')a=list[g.focus][0]
  if(a==='pause'||a==='back')a=q.paused?'resume':q.phase==='records'?'return':q.phase==='ten'?'more':'exit'
  if(!list.some(([id])=>id===a))return
  if(a==='scores'){q.from=q.phase;q.page=Math.min(q.level,q.records.length);phase(g,'records');return}
  if(a==='earlier'||a==='later'){q.page+=a==='earlier'?-1:1;phase(g,'records');return}
  if(a==='return'){phase(g,q.from);return}
  if(a==='exit'){
    if(q.replay||q.phase==='invite'||['prize','return'].includes(q.phase))leave(g)
    else{q.paused=false;finish(g)}
  }else if(a==='resume'||a==='help'){
    if(a==='help'&&q.phase==='drive')recover(q,c,true)
    q.paused=false;g.page('rally');g.focus=q.old
  }else if(a==='throttle')g.manualDrive=q.manual=!q.manual
  else if(a==='more')phase(g,'drive')
  else if(['race','solo','again','advance','repeat'].includes(a)){
    const level=a==='repeat'?q.page:q.level+Number(a==='advance')
    g.rally={...start(c.id,a==='solo',Math.random,level),records:q.records,returnTo:q.returnTo,focus:q.focus,manual:q.manual,first:q.first}
    phase(g,['solo','race'].includes(a)?'board':'count')
    if(g.rally.phase==='count')g.fx('bell')
  }
  return
 }
 if(a==='pause'||a==='back'){pauseDrive(g);return}
 if(q.phase==='drive'){
  if(a==='special')useTrick(q,c)
  if(a==='help')recover(q,c,true)
  if(a==='ok')g.fx('honk')
 }else if(a==='ok'||a==='skip'){
  if(q.phase==='board'){phase(g,q.solo?'drive':'count');if(!q.solo)g.fx('bell')}
  else if(['return','prize'].includes(q.phase))leave(g)
 }
}
export function driveTick(g,dt,x,y){
 const q=g.rally
 if(q.paused)return
 const prev=q.time
 q.time+=dt
 switch(q.phase){
 case 'board':
   if(prev<1.4&&q.time>=1.4)g.fx('coin1')
   if(q.time>=5.4)driveCommand(g,'skip')
   break
 case 'count':
   if(q.time>=3){phase(g,'drive');g.fx('zoom')}
   else if(Math.floor(prev)!==Math.floor(q.time))g.fx('bell')
   break
 case 'drive':
   q.partial+=dt
   while(q.partial>=1/60){
    q.partial-=1/60
    step(q,1/60,x,y,q.manual,k=>g.fx(k))
    if(q.done){cash(g);phase(g,'results');g.fx('bell');break}
    if(q.solo&&!q.paid&&q.cars[0].score>=10){cash(g);phase(g,'ten');g.fx('win');break}
   }
   break
 case 'prize':
   if(prev<2.1&&q.time>=2.1)g.fx('honk')
   if(q.time>3.25)phase(g,'return')
   break
 case 'return':if(q.time>1.35)leave(g)
 }
}
