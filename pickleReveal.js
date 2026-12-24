// One clock for both stems. Instantiate once on the existing, unlocked context.
// Outputs should be the Music and Voice buses, downstream of any bed-only duck.
export function pickleReveal(ctx,{music=ctx.destination,voice=ctx.destination}={}){
 const clips={}, playing=[]
 const ready=Promise.all(['finale','crier'].map(async name=>{
   try{
     const r=await fetch(new URL('./assets/sunroom/'+name+'.wav',import.meta.url))
     if(!r.ok)throw Error(String(r.status))
     clips[name]=await ctx.decodeAudioData(await r.arrayBuffer())
   }catch(e){console.warn('Sunroom audio unavailable',name,e)}
 }))
 let start=-Infinity, live=false
 function stop(){
   live=false
   for(const {src,gain} of playing.splice(0)){
     src.onended=null
     try{src.stop()}catch{}
     src.disconnect();gain.disconnect()
   }
 }
 function play({quiet=false,musicOn=true,voiceOn=true}={}){
   if(live||quiet||ctx.state!=='running')return false
   const speaking=!!(voiceOn&&clips.crier)
   start=ctx.currentTime+.012
   function add(key,bus,seconds,level){
     const src=ctx.createBufferSource(),gain=ctx.createGain()
     src.buffer=clips[key]
     src.connect(gain).connect(bus)
     gain.gain.setValueAtTime(level,start)
     const track={src,gain,key}
     playing.push(track)
     src.onended=()=>{
       const i=playing.indexOf(track)
       if(i>=0)playing.splice(i,1)
       src.disconnect();gain.disconnect()
     }
     src.start(start+seconds)
     return gain.gain
   }
   if(musicOn&&clips.finale){
     const f=add('finale',music,0,.78)
     if(speaking){
       f.setValueAtTime(.78,start+.32)
       f.linearRampToValueAtTime(.22,start+.58)
       f.setValueAtTime(.22,start+3.05)
       f.linearRampToValueAtTime(.78,start+4.38)
     }
   }
   if(speaking)add('crier',voice,.60,1.18)
   live=playing.length>0
   return live
 }
 function tick({quiet=false,musicOn=true,voiceOn=true}={}){
   if(!live)return false
   if(quiet||ctx.state!=='running'||ctx.currentTime-start>=11){stop();return false}
   for(const {src,key} of playing){
     if((key==='crier'&&!voiceOn)||(key==='finale'&&!musicOn))src.stop()
   }
   return live
 }
 return {ready,play,tick,stop,get elapsed(){return live?Math.max(0,ctx.currentTime-start):null}}
}
