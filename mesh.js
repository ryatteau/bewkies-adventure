// The public meshes contain the exact game geometry packed for mobile downloads.
let ready=0
export async function readMesh(asset){
 const response=await fetch('./assets/'+asset+'.gz')
 if(!response.ok)throw Error('Missing model '+asset)
 let data=await response.arrayBuffer()
 // Some HTTP hosts already expand a gzip response.
 if(new Uint8Array(data)[0]===31){
   const unpacked=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
   data=await new Response(unpacked).arrayBuffer()
 }
 const bar=document.getElementById('friends')
 if(bar)bar.value=++ready
 return data
}
