import {levels} from './soundscape.js'
import {lines} from './lines.js'
// No network probes for missing recordings. Each new cue owns its own element
// so a stale media event can never start or stop a later performance.
export function storyteller(catalog=lines,make=()=>new Audio(),now=()=>performance.now()){
 let clip=null,last='',at=-Infinity,playing=false
 function pause(){
   const old=clip
   clip=null;playing=false
   if(old){old.onended=old.onerror=null;old.pause()}
 }
 function play(id,repeat=false){
   if(!id){pause();return false}
   const cue=catalog[id]
   if(id===last&&now()-at<(repeat?450:4500))return false
   pause();last=id;at=now()
   if(!cue?.approved)return true
   try{
     const a=clip=make()
     a.onended=a.onerror=()=>{if(clip===a)pause()}
     a.volume=.91*levels.voice;a.src='./'+cue.file
     Promise.resolve(a.play()).then(()=>{if(clip===a)playing=true;else a.pause()},()=>{if(clip===a)pause()})
   }catch{pause()}
   return true
 }
 return {pause,play,get active(){return playing}}
}
