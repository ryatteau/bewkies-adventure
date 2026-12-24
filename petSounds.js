// Small local recordings decoded once per live game audio context.
export function petSounds(ctx,out,mixer){
 const clips=new Map()
 const names=['mew','cat','bark','mama','whine','snore','sniff','pant']
 for(const name of mixer?[]:names){
   clips.set(name,fetch('./assets/pet-'+name+'.mp3').then(r=>{
     if(!r.ok)throw Error(name)
     return r.arrayBuffer()
   }).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>null))
 }
 let previous=0
 return (key,pet=0,volume=1)=>{
   const voice=['bark','mew','cat','bark'][pet]
   const name=({call:voice,mew:pet===2?'cat':'mew',woof:'bark',snort:'sniff',huff:'pant'})[key]||key
   if(!names.includes(name))return false
   const start=ctx.currentTime
   const pitch=name==='bark'&&pet===3?.84:name==='whine'?1.09:name==='mama'?.92:1
   const rate=pitch*(previous++%2?.978:1.018)
   if(mixer){
     const gain=volume*({snore:.17,sniff:.16,whine:.21,pant:.18,mama:.36}[name]??.38)
     mixer.play('pet-'+name,{gain,rate,group:key==='call'?'lead':'film',priority:5})
     return true
   }
   clips.get(name).then(buffer=>{
     if(!buffer||ctx.currentTime-start>.4||ctx.state==='closed')return
     const source=ctx.createBufferSource(),gain=ctx.createGain()
     source.buffer=buffer;source.playbackRate.value=rate
     gain.gain.value=volume*({snore:.17,sniff:.11,whine:.21,pant:.18,mama:.36}[name]??.38)
     source.connect(gain).connect(out);source.start()
   })
   return true
 }
}
