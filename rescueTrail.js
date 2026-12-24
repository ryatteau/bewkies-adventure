import {discover,hollow} from './ramble.js'
import {Rapids,course} from './rapids.js'
import {GardenFetch} from './gardenFetch.js'
import {clamp,mix,ease,jumpHeight,airborne} from './roster.js'
export const pets=['Bewkie','Kiki','Chester','Draco']
export const skills=['Follow a scent','Climb up high','Squeeze through','Move heavy things']
export const chapters=['A red collar','The lookout','Camp mischief','Across the creek','After the rain','Firefly hollow','A brave little friend','Together again']
export const awards=['collar','feather','bunny','scarf','chimes','lantern','flower','medal']
export const prizes={
 collar:['Lagoon collar','collar'],feather:['Jay feather','keepsake'],bunny:['Blue bunny','toy'],
 scarf:['Sunbeam scarf','collar'],chimes:['Wind chimes','decor'],lantern:['Firefly lamp','decor'],
 pick:['You Rock! guitar pick','pick'],flower:['Wild rose','ear'],medal:['Rescue star','medal'],ball:['Berry ball','toy'],mushroom:['Toadstool','decor'],pine:['Pine cone','keepsake']
}
export const finds=[['ball',-1.5,11],['mushroom',-1.8,24],['pine',-1,43]]
// A clue always requires a deliberate action, including when using a paw trail.
export const steps=[]
function task(ch,id,x,z,specialist,label,action,hint,choices,correct){
 steps.push({ch:ch-1,id,x,z,specialist,label,action,hint,choices,correct})
}
task(1,'collar',0,5,0,'Sniff the red collar','sniff','Follow the little gold paws. Smell the red collar on the path.')
task(1,'fork',-2,7,0,'Find the puppy tracks','sniff','A puppy has four toes and a soft pad.',['Bird prints','Paw prints','Boot prints'],1)
task(1,'scent',-4,9,0,'Sniff the wildflowers','sniff','Look for a tuft of golden fur by the flowers.')
task(2,'bark',-5,12,1,'Find the scratched bark','paw','Look for three fresh scratches in the bark.')
task(2,'stump',-6,14,1,'Climb the first stump','jump','Press the paw to leap onto the low stump.')
task(2,'perch',-6,15,1,'Leap to the lookout','jump','Jump once more to reach the top.')
task(2,'camp',-6,16,1,'Spot the campsite','sit','A row of tents is just past the trees.',['Tents','Boats','Beehives'],0)
task(3,'pack',-4,18,2,'Peek in the pack','sniff','Look for the blue zipper pull on the orange pocket.')
task(3,'zip',-2,20,2,'Unfasten the tent','paw','Pull the tab that matches the backpack’s blue zipper pull.',['Red tab','Gold tab','Blue tab'],2)
task(3,'crawl',0,19.85,2,'Crawl under the canvas','crawl','Walk through the green shelter or press the gold button at the circle.')
task(3,'toy',2,23,2,'Find the chewed toy','sniff','Long ears and a fluffy tail. Which toy is it?',['Blue bunny','Tennis ball','Sock'],0)
task(4,'log',5,26,3,'Brace against the log','push','Push from the marked side to roll the log.')
task(4,'roll',5,27,3,'Roll it a little farther','push','One more shove will clear the trail.')
task(4,'board',3,29,3,'Pick a bridge plank','sniff','The gap is long. Find a board that spans it.',['Short stick','Long plank','Round stone'],1)
task(4,'mend',0,31,3,'Set down the plank','paw','Line it up at the start of the footbridge.')
task(4,'cross',0,31.35,-1,'Cross together','run','Meet your friends at the start of the bridge and select Cross together.')
task(5,'boat',4.7,39.35,0,'Check the red canoe','sniff','What is that beside the canoe?')
task(5,'mud',1.2,40.6,0,'Sniff the muddy print','sniff','The rain washed away the scent. Look for the little brown paw.')
task(5,'trail',-1.7,41.6,0,'Pick the matching print','sniff','The little dog has four toes.',['Two toes','Three toes','Four toes'],2)
task(5,'listen',-4,42,0,'Listen by the ferns','sit','Sit very still. Look for the sound rings.')
task(6,'hollow',-6,45,2,'Inspect the hollow log','sniff','Look for the round hole at the end of the log.')
task(6,'tunnel',-6,45,2,'Squeeze through','crawl','Walk through the log or press the gold button at the entrance.')
task(6,'glow',-4,49,1,'Jump for a firefly','jump','The trail is easier to see from the low rock.')
task(6,'dry',-1,51,1,'Choose a dry trail','sniff','The fireflies float above the dry moss.',['Deep puddle','Glowing moss','Slippery stones'],1)
task(7,'whimper',2,53,0,'Follow the little whimper','sniff','Slow down. Look between the tall ferns.')
task(7,'calm',4,54,-1,'Help her feel safe','sit','Sit down quietly and give her time.',['Bark loudly','Chase her','Sit quietly'],2)
task(7,'offer',4.5,54.6,-1,'Offer her blue bunny','paw','Put her favorite toy on the soft grass.')
task(7,'friend',4.5,54.6,-1,'Wait for a nose touch','nuzzle','Stay still and let her come to you.')
task(8,'escort',5.5,58,-1,'Walk with the puppy','wag','The puppy follows you. She will wait when you stop.')
task(8,'call',3,60,3,'Call across the meadow','sit','Call gently. Listen for Mama’s answer.')
task(8,'tag',1,62,0,'Return the little collar','paw','The little red collar belongs to your new friend.')
task(8,'family',0,64,-1,'Bring her to Mama','nuzzle','Lead her to the clearing for a family cuddle.')
export const byId=Object.fromEntries(steps.map((s,i)=>[s.id,i]))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const bearing=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const key='bewkie.rescue.v1'
export const houseKey='bewkie.home.v1'
const riverKey='bewkie.rapids.v1'
export function riverRecords(json){
 const rows=JSON.parse(json||'[]')
 if(!Array.isArray(rows)||!rows.every((r,i)=>r&&
    [r.runs,r.perfect,r.gates,r.streak,r.bumps,r.ms].every(n=>Number.isSafeInteger(n)&&n>=0)&&
    r.runs>0&&r.perfect<=r.runs&&r.ms>0&&r.streak<=r.gates&&r.gates<=Math.min(26,16+i*2)))throw Error('Invalid canoe records')
 return rows
}
const fresh=()=>({version:1,stars:0,index:0,x:0,z:1,pet:0,moviePatch:false,started:false,pending:-1,finds:[],low:false,less:false,quiet:false,guide:true,large:false,swap:false})
const base=()=>({version:1,earned:[],equipment:[[],[],[],[]],placed:[],toy:''})
const items=a=>Array.isArray(a)&&a.every(k=>Object.hasOwn(prizes,k))
const valid=(k,v)=>v?.version===1&&Object.keys(v).every(field=>Object.hasOwn(k===key?fresh():base(),field))&&(k===key?
 Number.isInteger(v.index)&&v.index>=0&&v.index<=steps.length&&Math.abs(v.x)<=12&&Number.isFinite(v.x)&&v.z>=0&&v.z<=68&&Number.isFinite(v.z)&&pets[v.pet]!==undefined&&Number.isInteger(v.pet)&&Number.isInteger(v.pending)&&v.pending>=-1&&v.pending<=8&&
 (v.pending===-1||v.pending===pagesWon(v)&&(!v.index||steps[v.index-1].ch<v.pending))&&
 items(v.finds)&&v.finds.every(id=>finds.some(f=>f[0]===id))&&
 (v.stars===undefined||Number.isInteger(v.stars)&&v.stars>=0&&v.stars<16)&&
 Object.keys(fresh()).every(field=>field==='stars'||typeof v[field]===typeof fresh()[field]):
 items(v.earned)&&items(v.placed)&&v.placed.every(id=>v.earned.includes(id)&&prizes[id][1]==='decor')&&
 Array.isArray(v.equipment)&&v.equipment.length===4&&v.equipment.every(list=>items(list)&&list.every(id=>v.earned.includes(id)&&['collar','ear','medal','pick'].includes(prizes[id][1])))&&
 (v.toy===''||v.earned.includes(v.toy)&&prizes[v.toy][1]==='toy'))
export function decode(k,s){try{let v=JSON.parse(s);if(k===key&&v&&v.moviePatch===undefined)v.moviePatch=false;return valid(k,v)?v:null}catch{return null}}
export const pagesWon=s=>s.index===steps.length?8:steps[s.index].ch
export const homeProps=[...[-4,4].map(x=>({x,z:-27.46,w:2,d:.74,h:1.55})), {x:-4,z:-20.2,w:2,d:1.1,h:1.5},{x:4,z:-20.2,w:2,d:1,h:1.5},{x:0,z:-16.2,w:12,d:3.8,h:4}]
export const homeSpots=[['dress','Dress up',-4,-21.2],['toys','Play fetch',4,-21.2],['hunt','Gold Ring Chase',-4,-26],['books','Storybooks',4,-26],['cuddle','Pet a friend',0,-20]]
export const loadDur=[5.7,4.7,5.1,5.6,9.6,4.9,5,6.4,8]
export class Rescue{
 constructor(db,walls=[],sound=()=>{}){
   this.db=db;this.sound=sound;this.walls=walls
   this.s={...fresh(),...this.read(key)};this.base={...base(),...this.read(houseKey)}
   this.records=[]
   try{this.records=riverRecords(db.getItem(riverKey))}
   catch{
     try{this.records=riverRecords(db.getItem(riverKey+'.backup'));this.recovered=true}
     catch{this.temporary=true}
   }
   this.t=0;this.mode='title';this.home=false;this.panel='';this.yaw=0;this.pitch=0;this.revision=0
   this.reset();this.sync()
 }
 read(k){
   try{const a=this.db.getItem(k),b=this.db.getItem(k+'.backup'),v=decode(k,a)
     if(a&&!v)this.recovered=true
     return v||decode(k,b)
   }catch{this.temporary=true}
 }
 write(k,v){
   try{
    const old=this.db.getItem(k),data=JSON.stringify(v)
    if(!valid(k,v))throw Error()
    this.db.setItem(k+'.backup',decode(k,old)?old:data)
    this.db.setItem(k,data)
   }catch{this.temporary=true}
 }
 sync(){
   const items=[...new Set([...this.base.earned,...awards.slice(0,pagesWon(this.s)),...this.s.finds])]
   if(items.length!==this.base.earned.length){this.base.earned=items;this.write(houseKey,this.base)}
 }
 save(){
   if(!this.cabin&&!this.home&&this.mode==='play'&&!this.act&&!this.film){
     this.s.x=this.p.x;this.s.z=this.p.z
   }
   this.write(key,this.s);this.sync()
 }
 get pet(){return this.s.pet}
 get step(){return steps[this.s.index]}
 get stage(){return this.film?Math.max(0,this.film.id-1):this.step?.ch??7}
 get up(){return !this.home&&['perch','camp'].includes(this.step?.id)}
 get busy(){return !!this.panel||!!this.act||!!this.film}
 get goal(){
   if(this.home){
     const [id,label,x,z]=homeSpots.slice().sort((a,b)=>this.dist(a[2],a[3])-this.dist(b[2],b[3]))[0]
     return {id,label,x,z}
   }
   return this.step
 }
 dist(x,z){return Math.hypot(x-this.p.x,z-this.p.z)}
 get find(){return !this.home&&finds.find(([id,x,z])=>!this.base.earned.includes(id)&&this.dist(x,z)<1.48)}
 // Follow the actual stair treads, porch boards and the two lookout stumps.
 floor(x,z){
   if(this.home)return 0
   if(Math.abs(x+4.63)<.66&&z>25.22&&z<27.87)return .14
   const dx=Math.abs(x-6.6)
   if(dx<3.21&&z>=5.94&&z<6.53)return .428
   if(dx<1.735&&z>=5.02&&z<5.94)return .131+.117*Math.min(2,Math.floor((z-5.02)/.313))
   if(this.s.index>byId.camp){
     for(const [center,height] of [[16,1.26],[15,.63]]){
       if(Math.hypot(x+6,z-center)<.55)return height
     }
   }
   return 0
 }
 get canopyOpen(){return !this.home&&this.s.index>byId.zip}
 // Inside an opening, keep the action button and guide pointed at the exit.
 get passageExit(){
   if(this.home)return
   const {x,z}=this.p
   if(this.step?.id==='tunnel'&&Math.abs(x+6)<.4&&z>=45.4&&z<47.87)return 48.16
   if(this.step?.id==='crawl'&&this.canopyOpen&&Math.abs(x)<.7&&z>=20.28&&z<21.72)return 22.38
 }
 get ready(){
   if(this.passageExit)return true
   const goal=this.goal
   if(goal?.id==='tunnel')return Math.abs(this.p.x+6)<.52&&Math.abs(this.p.z-45)<.76
   if(goal?.id==='crawl')return this.dist(goal.x,goal.z)<.76
   return goal&&this.dist(goal.x,goal.z)<(this.home?1.94:1.64)
 }
 get byBed(){return !this.home&&!this.up&&Math.abs(this.p.x+4.63)<.83&&this.p.z>23.84&&this.p.z<28}
 get actionLabel(){
   if(this.byBed&&!this.nav)return 'Take a nap'
   if(this.find)return 'Collect '+prizes[this.find[0]][0]
   if(this.ready)return this.goal.label
   return this.home?'Pet a friend':this.step?'Follow paws':'Go home'
 }
 get gear(){return this.base.equipment.map(list=>Object.fromEntries(list.map(id=>[id,true])))}
 reset(){
   const s=this.s
   this.nav=null;this.act=this.film=null;this.panel='';this.toast='';this.wait=0
   this.p={x:s.x,z:s.z,y:this.floor(s.x,s.z),yaw:0,distance:0,gait:0}
   if(this.up){Object.assign(this.p,{x:-6,z:this.step.id==='perch'?15:16,y:this.step.id==='perch'?.63:1.26})}
   else if(Math.abs(s.x)<1.61&&s.z>20.28&&s.z<21.72&&(!this.canopyOpen||Math.abs(s.x)>=.7)){
     // Older checkpoints could be saved inside the invisible shelter.
     Object.assign(this.p,{x:0,z:s.index<=byId.crawl?19.85:22.42})
   }
   else if(this.step?.id==='cross'&&s.z>31.67)Object.assign(this.p,{x:0,z:31})
   else if(!this.free(s.x,s.z))Object.assign(this.p,{x:0,z:1})
   this.face();this.changed()
 }
 changed(){this.revision++}
 note(text,time=2.65){this.toast=text;this.wait=time;this.changed()}
 face(){this.lookFree=false;this.yaw=!this.passageExit&&this.goal&&!this.home&&distance(this.p,this.goal)>.2?bearing(this.p,this.goal):0;this.pitch=0}
 menu(name){if(name&&this.fetching)this.act.holder=null;this.nav=null;this.panel=name;this.changed()}
 restartStory(){
   // The garden, equipment and side-game awards live outside trail progress.
   this.s={...this.s,index:0,x:0,z:1,pending:-1,started:false,finds:[]}
   this.start()
 }
 start(){
   this.home=false;this.mode='play';this.reset()
   if(!this.s.started){this.s.started=true;this.s.pending=0;this.save()}
   if(this.s.pending>=0)this.scene(this.s.pending)
 }
 goHome(){
   if(this.mode==='play')this.save()
   this.home=true;this.mode='play';this.reset()
   Object.assign(this.p,{x:0,z:-26,y:0,yaw:0});this.yaw=0
 }
 change(i){
   if(!pets[i]||this.act||this.film)return
   this.s.pet=i;this.menu('');this.save();this.sound('switch')
   this.note(pets[i]+'  ·  '+skills[i],1.7)
 }
 awardPick(){
   if(this.base.earned.includes('pick'))return false
   this.base.earned.push('pick');this.base.equipment[this.pet].push('pick')
   this.write(houseKey,this.base);this.changed();return true
 }
 equip(id){
   if(!this.base.earned.includes(id))return
   const b=this.base,slot=prizes[id][1],toggle=list=>list.includes(id)?list.filter(k=>k!==id):[...list,id]
   if(slot==='decor')b.placed=toggle(b.placed)
   else if(slot==='toy')b.toy=id
   else if(slot!=='keepsake'){
     const current=b.equipment[this.pet]
     b.equipment[this.pet]=toggle(current).filter(k=>k===id||prizes[k][1]!==slot)
   }
   this.write(houseKey,b);this.changed();this.sound('gift')
 }
 // Test a swept shoulder against the fences, terrain props and the banks.
 free(x,z,pad=.32){
   if(this.home){if(Math.abs(x)>8.43||z< -31||z> -17)return false}
   else{
     if(Math.abs(x)>11.48||z<.12||z>67.34)return false
     if(z>31.67&&z<37.37&&(Math.abs(x)>1.39||this.s.index<=byId.cross))return false
     // The side panels already have their own barriers. Only the closed flap
     // blocks the middle. Keep the route open on all later visits.
     if(!this.canopyOpen&&Math.abs(x)<1.52&&z>20.28&&z<21.72)return false
     if(this.s.index<=byId.camp&&Math.abs(x+6)<.89&&z>14.17&&z<16.82)return false
     if(this.s.index>byId.roll&&Math.abs((x-7.59)*.65-(z-29.51)*.76)<1.56&&Math.abs((x-7.59)*.76+(z-29.51)*.65)<.68)return false
     if(this.s.index<=byId.roll&&Math.abs(x-5)<1.65&&Math.abs(z-(this.step?.id==='roll'?28:27))<.65)return false
   }
   return !(this.home?homeProps:this.walls).some(w=>Math.abs(x-w.x)<w.w/2+pad&&Math.abs(z-w.z)<w.d/2+pad)
 }
 path(goal=this.goal,reach=1.16,start=this.p){
   if(!goal)return []
   if(goal.id==='crawl'||goal.id==='tunnel')reach=Math.min(reach,.38)
   const grid=.5,Q=[],seen=new Set(),pt=(x,z,parent)=>({x,z,parent})
   function add(q){const k=q.x+100*q.z;if(!seen.has(k)){seen.add(k);Q.push(q)}}
   const cx=Math.round(start.x/grid)*grid,cz=Math.round(start.z/grid)*grid
   if(this.free(cx,cz))add(pt(cx,cz))
   else{
     // The closest grid point can be inside a tent pole or backpack.
     for(const dx of [-grid,0,grid])for(const dz of [-grid,0,grid]){
       const x=cx+dx,z=cz+dz
       if(this.free(x,z)&&this.free((x+start.x)/2,(z+start.z)/2))add(pt(x,z))
     }
     Q.sort((a,b)=>distance(a,start)-distance(b,start))
   }
   for(let i=0;i<Q.length&&i<18000;i++){
     const q=Q[i]
     if(distance(q,goal)<=reach){
       let a=q,out=[]
       while(a){out.unshift({x:a.x,z:a.z});a=a.parent}
       return out
     }
     for(const [a,b] of [[0,1],[-1,0],[1,0],[0,-1],[-1,1],[1,1],[1,-1],[-1,-1]]){
       let x=q.x+grid*a,z=q.z+grid*b
       if(!seen.has(x+100*z)&&this.free(x,z)&&this.free((q.x+x)/2,(q.z+z)/2)&&
          (start===this.p||!a||!b||this.escortClear(q,{x,z})))add(pt(x,z,q))
     }
   }
   return []
 }
 // The rescued puppy uses the same obstacles as the lead, even during
 // a sideways move into the family pose. Only replan when sight is blocked.
 escortClear(a,b){
   const n=Math.max(1,Math.ceil(distance(a,b)/.09))
   for(let j=1;j<=n;j++)if(!this.free(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
   return true
 }
 escortStep(dog,goal,dt,stop){
   let target=goal
   if(!this.escortClear(dog,goal)){
     if((dog.replan=(dog.replan||0)-dt)<=0){
       dog.route=this.path(goal,.45,dog);dog.replan=.4
     }
     while(dog.route?.length&&distance(dog,dog.route[0])<.06)dog.route.shift()
     target=dog.route?.[0]
     if(!target||!this.escortClear(dog,target))return 0
     stop=0
   }else dog.replan=0
   const d=distance(dog,target)
   if(d<=stop)return 0
   const step=Math.min(4*dt,d-stop)
   dog.x+=(target.x-dog.x)*step/d
   dog.z+=(target.z-dog.z)*step/d
   return step
 }
 walk(goal=this.goal,reach){
   if(this.up){this.note('Use the gold button to keep climbing!');return}
   this.nav=this.path(goal,reach)
   if(!this.nav.length){this.nav=null;this.note('Try the path beside it.')}
   this.changed()
 }
 scene(id,replay=false){
   this.nav=null;this.film={id,t:0,replay,pet:this.pet};this.menu('');this.sound('page')
 }
 endFilm(){
   if(!this.film)return
   const {id,replay}=this.film
   this.film=null;this.p.gait=0;this.face()
   if(replay){this.menu('memories');return}
   if(id===4){Object.assign(this.p,{x:0,y:0,z:38.9,yaw:0});this.face()}
   this.s.pending=-1;this.save()
   if(id)this.menu(id===8?'won':'award')
   else this.note('Follow the paws to the red collar.')
 }
 doAction(){
   if(this.busy)return
   if(this.byBed&&!this.nav){
     this.act={id:'nap',duration:8,t:0}
     this.sound('rustle');this.changed();return
   }
   if(this.nav&&!this.ready&&!this.find){this.nav=null;this.changed();return}
   if(this.find){
     this.nav=null;const [id]=this.find;this.s.finds.push(id);this.save();this.sound('gift');this.note('Found the '+prizes[id][0]+'!');return
   }
   if(this.home){
     if(!this.ready||this.goal.id==='cuddle')this.cuddle()
     else this.menu(this.goal.id)
     return
   }
   if(!this.step){this.goHome();return}
   if(!this.ready){this.walk();return}
   this.nav=null
   if(this.step.choices){this.menu('choice');return}
   this.perform()
 }
 answer(i){
   if(this.panel!=='choice')return
   if(i!==this.step.correct){this.sound('soft');this.note(this.step.hint,6);return}
   this.wait=0;this.menu('');this.perform()
 }
 cuddle(){this.menu('');this.act={id:'cuddle',action:'sit',duration:2,t:0};this.sound('happy')}
 get river(){return this.act?.id==='rapids'?this.act:null}
 get nextRiver(){return this.records.length+1}
 launchCanoe(route=course(this.nextRiver)){
   this.act=new Rapids(route);this.menu('');this.wait=0
 }
 finishCanoe(){
   const a=this.river
   if(!a||a.recorded||a.z<a.route.finish)return
   a.recorded=true
   const i=a.route.number-1,old=this.records[i],ms=Math.round((a.t-2)*1000)
   if(old)a.newBest=a.score>old.gates?'gates':a.best>old.streak?'streak':
     a.hits<old.bumps?'fewest bumps':ms<old.ms?'time':''
   const previous=JSON.stringify(this.records)
   this.records[i]={
     runs:(old?.runs??0)+1,perfect:(old?.perfect??0)+Number(a.score===a.route.gates.length),
     gates:Math.max(a.score,old?.gates??0),streak:Math.max(a.best,old?.streak??0),
     bumps:Math.min(a.hits,old?.bumps??Infinity),ms:Math.min(ms,old?.ms??Infinity)
   }
   try{
     this.db.setItem(riverKey+'.backup',previous)
     this.db.setItem(riverKey,JSON.stringify(this.records))
   }catch{this.temporary=true}
   this.sound('gift');this.menu('riverFinish')
 }
 leaveCanoe(){this.act=null;this.menu('')}
 get fetching(){return this.act?.id==='fetch'?this.act:null}
 fetch(id){
   if(!this.home||this.act||!this.base.earned.includes(id)||prizes[id]?.[1]!=='toy')return
   this.equip(id);this.menu('');this.wait=0
   this.act=new GardenFetch(this)
 }
 endFetch(){
   if(!this.fetching)return
   this.p=this.act.previous;this.act=null;this.menu('')
 }
 perform(){
   const o=this.step
   if(!o||this.busy||!this.ready)return
   const p=this.p
   const target={cross:[0,0,31.35],stump:[-6,.63,15],perch:[-6,1.26,16],camp:[-5,0,17.55],tunnel:[-6,0,48.16],crawl:[0,0,22.38],log:[5,0,26.92],roll:[5,0,27.85]}[o.id]
   const duration=o.id==='call'?2.85:o.id==='cross'?Math.max(.18,this.dist(o.x,o.z)/2.6):target?o.id==='tunnel'?2.45:1.54:1.28
   // Specialists perform their own moves a little faster. Everyone can do them.
   const bonus=this.pet===o.specialist
   this.act={...o,t:0,duration:duration*(bonus?.88:1),from:{...p},target}
   this.nav=null;this.p.gait=0
   if(o.id!=='cross'&&o.id!=='call')this.sound(({listen:'whine',whimper:'whine',family:'whine'})[o.id]||o.action)
   this.changed()
 }
 finishAction(){
   const a=this.act;this.act=null;this.p.gait=0
   if(a.id==='nap'){
     Object.assign(this.p,{x:-4.75,z:24.36,y:0,yaw:Math.PI})
     this.yaw=Math.PI;this.pitch=0;this.note('Rested and ready!');this.save();return
   }
   if(this.home){this.sound('happy');this.note('That’s the spot!');return}
   if(a.id==='zip'||a.id==='mend')this.sound(a.id==='zip'?'taskZip':'taskMend')
   const stage=this.stage
   this.s.index++
   if(this.stage!==stage||!this.step){
     this.s.pending=stage+1;this.save();this.scene(stage+1)
   }else{
     this.save();this.sound('found');this.face();this.changed()
   }
 }
 tick(dt,side=0,forward=0,look=0,vertical=0){
   if(this.panel)return
   this.t+=dt
   if(this.mode!=='play'&&!this.film)return
   if(this.wait>0&&(this.wait-=dt)<=0)this.changed()
   const p=this.p
   if(this.film){
     const f=this.film,old=f.t;f.t+=dt
     for(const [at,sound] of cues[f.id])if(old<at&&f.t>=at)this.sound(sound)
     if(f.t>=loadDur[f.id])this.endFilm()
     return
   }
   if(this.act){
     const a=this.act
     if(this.river){a.tick(this,dt,side,forward);return}
     if(this.fetching){a.tick(this,dt,side,forward);return}
     const old=a.t
     a.t+=dt;const u=clamp(a.t/a.duration)
     if(a.id==='call'){
       for(const [at,key] of [[.36,'call'],[1.21,'mama'],[1.91,'whine']]){
         if(old<at&&a.t>=at)this.sound(key)
       }
     }
     if(a.id==='nap'&&(this.pet===0||this.pet===3)){
       for(const at of [3,5.33])if(old<at&&a.t>=at)this.sound('snore')
     }
     if(a.from){
       const jump=a.action==='jump'||a.id==='camp',q=jump?airborne(u):ease(0,1,u)
       const turn=a.id==='call'?bearing(a.from,{x:.2,z:65}):a.target?Math.atan2(a.target[0]-a.from.x,a.target[2]-a.from.z):distance(a.from,a)>.15?bearing(a.from,a):a.from.yaw
       p.yaw=a.from.yaw+wrap(turn-a.from.yaw)*ease(0,.28,u)
       if(a.target){
         const [x,y,z]=a.target
         const through=a.id==='crawl'||a.id==='tunnel'
         p.x=mix(a.from.x,x,through?ease(0,.36,u):q)
         p.z=mix(a.from.z,z,q);p.y=mix(a.from.y,y,q)
         if(through)p.yaw*=1-ease(.18,.4,u)
         p.distance=a.from.distance+distance(a.from,p)
         p.gait=jump?0:Math.sin(u*Math.PI)*.84
       }
       if(jump)p.y=(a.target?p.y:a.from.y)+(a.id==='glow'?.69:.584)*jumpHeight(u)
     }
     if(u>=1)this.finishAction()
     return
   }
   if(!this.home&&!this.rocks&&!this.river&&!this.cabin&&!this.fetching){
     const prize=discover(this.s,p,hollow)
     if(prize){this.save();this.sound('gift');this.note(prize,3)}
   }
   if(!this.ready&&!this.find)this.lookFree=false
   else if(look||vertical)this.lookFree=true
   this.yaw-=look*dt*2.14;this.pitch=clamp(this.pitch+.93*vertical*dt,-.42,.49)
   // Steer up the lookout using the same jumps as the paw button.
   const climb=!this.home&&!this.nav&&forward>.55&&Math.abs(side)<.5&&
     (this.step?.id==='perch'||this.step?.id==='stump'&&Math.abs(p.x+6)<.55&&p.z>13.87&&p.z<14.5&&Math.cos(this.yaw)>.6)
   if(climb){this.perform();return}
   if(this.up)return
   let power=Math.min(1,Math.hypot(side,forward)),a=this.yaw-Math.atan2(side,forward)
   if(power>.06)this.nav=null
   if(this.nav){
     while(this.nav.length&&distance(this.nav[0],p)<.16)this.nav.shift()
     if(!this.nav.length){
       this.nav=null;this.changed();power=0
       if(!this.home&&this.step?.id==='crawl'&&this.ready){this.yaw=0;this.pitch=0;p.yaw=0}
     }
     else{a=bearing(p,this.nav[0]);power=.93
       if(!this.s.less)this.yaw+=wrap(a-this.yaw)*(1-Math.exp(-dt*3))}
   }
   const prev={x:p.x,z:p.z}
   if(power>.06){
     const d=3.65*dt*power,x=p.x+d*Math.sin(a),z=p.z+d*Math.cos(a)
     if(this.free(x,p.z))p.x=x
     if(this.free(p.x,z))p.z=z
     p.yaw+=clamp(wrap(a-p.yaw),-8*dt,8*dt)
     p.distance+=distance(prev,p)
   }
   if(!this.home){
     const floor=this.floor(p.x,p.z)
     p.y+=clamp(floor-p.y,-dt*5,dt*4)
   }
   const crossed=(x,width,start,end)=>Math.abs(p.x-x)<width&&
      ((prev.z<end&&p.z>=end)||(prev.z>start&&p.z<=start))
   if(!this.home&&!this.nav&&(
      this.step?.id==='crawl'&&crossed(0,.8,20.28,21.72)||
      this.step?.id==='tunnel'&&crossed(-6,.34,45.15,47.87))){
     // Passing the far edge on foot is equivalent to the assisted crawl.
     // Keep the player's heading and stride, including on a reverse crossing.
     this.s.index++;this.save();this.sound('found');this.changed()
   }
   const moved=distance(prev,p)
   p.gait=mix(p.gait,clamp(moved/(dt*3.4||1)),1-Math.exp(-dt*18))
   if(this.nav&&moved<.00001){this.nav=null;this.changed()}
   if((this.timer=(this.timer||0)+dt)>3){this.timer=0;this.save()}
 }
 update(dt,...input){while(dt>1e-6){let d=Math.min(.025,dt);this.tick(d,...input);dt-=d}}
}
export const cues=[[[1,'rustle'],[2.22,'tag'],[4.1,'whine']],[[1.31,'sniff'],[3,'found']],[[1.5,'climb'],[3.23,'chirp']],[[1.42,'rustle'],[2.8,'squeak'],[4.25,'happy']],[[.24,'call'],[1.32,'rustle'],[4.56,'splash'],[6.86,'found']],[[1.3,'rain'],[3.17,'whine']],[[1.5,'rustle'],[3.59,'chirp']],[[1,'whine'],[3.75,'happy'],[5.24,'whine']],[[.15,'call'],[1.14,'mama'],[2.29,'whine'],[3.82,'happy'],[5.6,'gift']]]
