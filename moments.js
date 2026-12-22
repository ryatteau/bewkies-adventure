import {by,fresh,record} from './trail.js'
import {ease,clamp,mix,bump} from './roster.js'
import {sill} from './solids.js'

// The first two shots are a clue and its consequence. Do not rush the cut.
export const scenes={
 turn:['Wake the garden',6.5,[[0,'Give the wheel a push!'],[2.27,'Here comes the water!'],[4.42,'The garden wakes up.']]],
 leaves:['The little stream',4.6,[[0,'Draco, clear the leaves!'],[2.35,'A trickle of water!']]],
 petal:['The windmill',5.5,[[0,'One golden petal is missing.'],[2.38,'Watch the windmill spin!']]],
 feedHens:['Feed the chickens',5.6,[[0,'A handful of corn!'],[2,'Peck, peck, peck!'],[4.7,'All gone!']]],
 hens:['The hens',5.3,[[0,'Here come the hens!'],[2.73,'Two little hops!']]],
 porch:['The porch chime',5.4,[[0,'Chester, ring the bell!'],[2.51,'Here she comes.']]],
 lead:['The dry path',5.3,[[0,'Follow Draco through the gate.'],[2.81,'Almost there.']]],
 wave:['Over here!',4.6,[[0,'Look, Kiki! Our friend!'],[2.34,'She can see us!']]],
 ramp:['The ramp',4.9,[[0,'Kiki, pull the ring!'],[2.63,'Everyone can come up.']]],
 canopy:['Rain shelter',5.2,[[0,'Pull the blue cord.'],[2.52,'A shelter from the rain.']]],
 peg:['Hook the loop',4.4,[[0,'Chester, catch the loop!'],[2.13,'The roof is tied down.']]],
 scent:['The trail',3.9,[[0,'What can Draco smell?'],[2.05,'A fresh trail!']]],
 dry:['Under the shelter',3.9,[[0,'Sniff the dry path.'],[2.06,'Bewkie is close!']]],
 dig:['The buried bone',4.2,[[0,'Dig, Draco!'],[2.06,'A bone!']]],
 wheel:['The soft wheel',5.4,[[0,'Nudge the wheel, Draco!'],[3.46,'One wheel back in place!']]],
 carry:['The squeaker',4.1,[[0,'Pick up the squeaker.'],[2.12,'Wait for our friend.']]],
 evening:['A little rest',4.2,[[0,'Time for a nap.'],[2.16,'Follow the little lights.']]],
 nest:['The treehouse',8.8,[[0,'Two toys in the treehouse!'],[4.2,'Follow the flour prints!']]],
 scout:['The high path',6.8,[[0,'Follow the boards above the yard.'],[3.4,'Wind chimes! Can you ring them?']]],
 chimes:['Wind chimes',4.6,[[0,'Listen to the wind chimes.'],[2.1,'A little blue bow!']]],
 awning:['Behind the bakery',5.2,[[0,'Look beside the baker.'],[2.4,'Who left all those muddy prints?']]],
 chute:['Chester’s ball',7.2,[[0,'Chester, tap the red ball!'],[2.1,'Down the chute it goes…'],[4.64,'Right into the basket!']]],
 shelf:['Chester’s acorn',7.6,[[0,'Can Chester reach the acorn?'],[2.2,'One little tap…'],[4.48,'Plop! An acorn for the squirrel.']]],
 race:['The sailboat race',8.2,[[0,'Ready, little boats?'],[1.55,'Go! Look for the frog!'],[5.97,'The frog wins by a nose!']]],
 boat:['The little sailboat',6.4,[[0,'Set the green boat free.'],[2.85,'Follow it to the stepping stones.']]],
 geese:['Watch the ripples',5,[[0,'See the ripples?'],[2.3,'Follow the goose along the bank.']]],
 bell:['Draco finds Bewkie',7.4,[[0,'Draco hears the bell!'],[2.78,'Found you, Bewkie!'],[5.2,'Run for shelter!']]],
 trust:['Toys for the puppies',8,[[0,'Sit quietly with the old dog.'],[3.74,'Puppies! The toys were gifts.']]],
 basket:['Home together',7,[[0,'Everyone into the basket!'],[3.28,'Warm, safe and together.']]],
 trade:['A shiny trade',6.9,[[0,'A shiny lid for our friends.'],[3.18,'They found a windmill by the barn!']]],
 treasure:['The raccoons’ treasure',6.6,[[0,'Three shiny things!'],[2.67,'The raccoons love their treasures!']]],
 mud:['A muddy clue',5.5,[[0,'Who left that muddy print?'],[2.55,'Look at those paws!']]],
 possum:['The apple visitor',5.8,[[0,'Shh… stay very still.'],[3.56,'Just checking the apple.']]],
 prism:['The ribbon',5.2,[[0,'Watch Chester reach for the ribbon.'],[2.5,'The side gate slides open!']]]
}
const names={squeak:'The missing ball',flap:'The blue door',tiny:'Sally’s big bark',swing:'The tire swing',finish:'Home, sweet home',picnic:'The picnic surprise',cart:'The red wagon',robot:'The vacuum ride',scent:'A fresh trail'}
export const sceneTitle=id=>scenes[id]?.[0]||names[id]||by[id].text
export const sceneDurations=Object.fromEntries(Object.entries(scenes).map(([id,[,d]])=>[id,d]))
export const voiceBeats={flap:2.29,tiny:.86,swing:2.85,squeak:1.09,picnic:2.14,...Object.fromEntries(Object.entries(scenes).map(([id,[,,beats]])=>[id,beats.at(-1)[0]]))}
export function subtitle(id,t){
 const beats=scenes[id]?.[2]
 return beats?beats.filter(([at])=>at<=t).at(-1)?.[1]:t>(voiceBeats[id]??.4)?by[id]?.after:''
}
// Keep the original takeoffs, landings and footsteps. Add observation time to the holds.
export function shotClock(id,t){
 const timing={bell:[.74,5,6.3],trust:[.52,5,7.15],basket:[.52,5,6.1],trade:[.72,5,6.17],mud:[.68,3,4.3],possum:[.32,4,4.86],treasure:[.39,5,5.9]}[id]
 if(id==='prism')return clamp(t-.76,0,3)
 if(!timing)return t
 const [start,original,stop]=timing
 return original*clamp((t-start)/(stop-start))
}
// A replay uses the flags at that point in the story, including early discoveries.
// This state is only painted. It is never passed to the save writer.
export function playbackState(source,id){
 const s=fresh()
 s.started=true;s.pet=source.pet;s.settings=source.settings
 for(const k of Object.keys(source.flags)){
   record(s,k)
   if(k===id)break
 }
 if(source.flags[id]&&!s.flags[id])s.flags[id]=true
 s.parts=s.parts.map((n,i)=>s.flags['flower'+i]?i+2:0)
 return s
}
export const raceStart=1.55,raceFinish=5.96
export function regatta(t,lane){
 // The frog overtakes just before the line. Ease out beyond the finish.
 const u=clamp((t-raceStart)/(raceFinish-raceStart))
 const d=u<.12?u*u/.24:u-.06
 const lead=[.362*Math.sin(Math.PI*u),.154*u,.22*u-.146*Math.sin(Math.PI*u)][lane]
 const coast=clamp((t-raceFinish)/1.3)
 return 7.24-11.1*d+lead-[1.29,1.05,1.02][lane]*(2*coast-coast*coast)
}
export function chutePath(t){
 // One radius above the sloping track, then over the lip into a lined basket.
 const u=clamp((t-1.94)/2.1),v=clamp((t-4.04)/.43),b=clamp((t-4.47)/.38)
 return {x:15.21+1.82*u*u+.367*v,y:.792-.334*u*u-.058*v-.192*v*v+.234*b*(1-b),z:30.86,roll:-14*u*u-3*v}
}
// After the catch, both paws and the acorn share the same rim position.
export function squirrelCatch(t){
 const hop=ease(4.36,4.91,t),lift=bump(t,4.96,5.46,6.39,6.97)
 const yaw=-2.39-.53*lift
 return {x:mix(36.05,35.809,hop),z:mix(30.86,30.58,hop),
   y:.02+.268*hop+.188*Math.sin(Math.PI*hop),yaw,hop,lift}
}
export function acornPath(t){
 const u=clamp((t-2.12)/1.55),v=clamp((t-3.67)/.52),b=clamp((t-4.19)/.35)
 return {x:33.52+1.53*(1-(1-u)**1.43)+.397*v+.15*b,y:.555-.079*v-.29*v*v+.386*b*(1-b),z:30.35-.043*u,roll:-.39*Math.sin(6*u)-2.22*v-.79*b}
}
// Position the paw and the handle from one angle. Let the wheel coast after release.
export function gardenBeat(t){
 const press=clamp((t-1.28)/.75),u=press*press
 const coast=clamp((t-2.03)/2.56)
 const angle=.89*u+3.04*coast*(2-coast)
 const handle=3.59+angle
 return {angle,handle,gripX:23+.352*Math.cos(handle),gripY:.68+.352*Math.sin(handle),
  lift:bump(t,.46,1.18,1.99,2.62),push:bump(t,.61,1.26,1.992,2.42),
  stream:ease(2.12,3.54,t),flowers:ease(3.4,5.46,t)}
}
// The squirrel runs across the porch, compresses, then lands on the sill.
// The arc starts at deck height and reaches the actual board height on contact.
export function windowHop(t){
 const approach=ease(8.88,9.59,t),u=clamp((t-9.83)/.61)
 const load=bump(t,9.49,9.74,9.77,9.89),land=bump(t,10.37,10.49,10.52,10.81)
 const x=mix(-.39,-.978,approach)-.79*u
 const y=mix(.107,sill.y+.005,u)+1.93*u*(1-u)
 return {x,y,z:mix(.931,sill.z+.144,ease(.436,1,u)),load,land,u,
   yaw:-1.73+.675*ease(10.47,11.18,t),
   kind:t<9.5?'run':u>0&&u<1?'leap':t>10.94?'look':'perch'}
}
export function henStep(t,index){
 const start=1.08+1.51*index,u=clamp((t-start)/.61)
 const load=bump(t,start-.32,start-.1,start,start+.1)
 const land=bump(t,start+.5,start+.65,start+.68,start+.93)
 const flight=4*u*(1-u)
 return {u,load,land,flight,y:.03+(.28+.044*index)*flight,
   spread:Math.sin(Math.PI*u)*(.76-.24*Math.cos(u*Math.PI*6)),
   step:ease(.1,.79,t)*.2+.39*u+.15*ease(start+.85,start+1.28,t)}
}
export function sailboatX(t){return 8.96+4.26*ease(.95,5.54,t)}
