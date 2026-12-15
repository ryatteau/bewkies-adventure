// Only speak through a voice reported as local by this browser.
import {lines} from './lines.js'
export function storyteller(){
 let synth, voice, current, pending, expires
 function pause(){
   pending = null
   if(current){
     current = null
     try { synth.cancel() } catch {}
   }
 }
 function play(id){
   pause()
   if(!synth || !lines[id] || document.hidden) return
   if(!voice){
     pending = id
     expires = performance.now()+3000
     return
   }
   try {
     let cue = new SpeechSynthesisUtterance(lines[id])
     cue.voice = voice
     cue.lang = voice.lang
     cue.volume = .91
     cue.rate = .92
     cue.onend = cue.onerror = () => { if (cue===current) current=null }
     current = cue
     synth.speak(cue)
   } catch { current = null }
 }
 function refresh(){
   try {
     const options=synth.getVoices().filter(v=>v.localService && /^en([-_]|$)/i.test(v.lang))
     voice=options.find(v=>v.default) || options.find(v=>/^en[-_]US$/i.test(v.lang)) || options[0]
     if(voice && pending && performance.now()<expires) play(pending)
   } catch { voice = null }
 }
 try {
   synth=window.speechSynthesis
   if(synth && window.SpeechSynthesisUtterance){
     synth.addEventListener('voiceschanged',refresh)
     refresh()
     window.addEventListener('pagehide',pause)
     window.addEventListener('blur',pause)
     document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()})
   }
 } catch { synth=null }
 return {pause,play}
}
