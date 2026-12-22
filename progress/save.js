import {KEY,decode} from '../store.js'
import {key,houseKey,riverRecords,decode as rescue} from '../rescueTrail.js'

const ring='bewkie.goldRingChase.v1'
const dog='bewkie.doghouse.v1',river='bewkie.rapids.v1',rocks='bewkie.rockStack.v1'
function scores(rows,fields){
 return Array.isArray(rows)&&rows.every(row=>row&&Object.keys(row).length===fields.length&&
   fields.every(field=>Number.isSafeInteger(row[field])&&row[field]>=0))
}
const names={[KEY]:'The Great Escape',[key]:'The Missing Puppy',[houseKey]:'Garden',[ring]:'Gold Ring Chase',[dog]:'Doghouse games',[river]:'Red Canoe',[rocks]:'Stack Rocks'}
const keys=Object.keys(names)
function valid(k,raw){
 if(typeof raw!=='string'||raw.length>64000)return false
 if(k===KEY)return !!decode(raw)
 if(k===key||k===houseKey)return !!rescue(k,raw)
 try{
  const v=JSON.parse(raw)
  if(k===ring)return v?.wing===true&&[0,1,2,3].includes(v.pet)&&
   Object.keys(v).every(field=>['wing','pet','records'].includes(field))&&
   (!('records' in v)||scores(v.records,['wins','points','rings','streak','ms','bumps']))
  if(k===river)return Array.isArray(v)&&!!riverRecords(raw)
  if(k===rocks)return scores(v,['wins','points','ms','spills','best','clean','hints'])
  if(k===dog)return Object.keys(v).length===4&&Array.isArray(v.open)&&
   v.open.every(id=>['post','car','gold','river','rocks','toys','movie','hunt'].includes(id))&&
   ['car','post','hunt'].every(id=>scores(v[id],['runs','wins','best','ms','bumps']))
  return false
 }catch{return false}
}
export function collect(db){
 const saves={}
 for(const k of keys){
  const a=db.getItem(k),b=k===ring?null:db.getItem(k+'.backup')
  if(a===null&&b===null)continue
  const raw=valid(k,a)?a:b
  if(!valid(k,raw))throw Error('Could not read '+names[k]+'. Keep this browser and its data.')
  saves[k]=raw
 }
 if(!Object.keys(saves).length)throw Error('No progress found here. Use the browser and device where you played.')
 return JSON.stringify({format:'bewkie-1',saves})
}
export function inspect(text){
 const data=JSON.parse(text)
 const saves=data?.format==='bewkie-1'?data.saves:{[KEY]:text}
 if(!saves||!Object.keys(saves).length||Object.entries(saves).some(([k,v])=>!keys.includes(k)||!valid(k,v)))throw Error('Choose a valid Bewkie backup.')
 return saves
}
export function describe(saves){return Object.keys(saves).map(k=>names[k]).join(', ')}
export function restore(db,text){
 const saves=inspect(text)
 for(const [k,v] of Object.entries(saves)){
  const old=db.getItem(k)
  if(old===v)continue
  if(old!==null||k!==ring&&db.getItem(k+'.backup')!==null)throw Error(names[k]+' already has a save. Use a different browser to keep both copies.')
 }
 for(const [k,v] of Object.entries(saves)){
  db.setItem(k,v)
  if(db.getItem(k)!==v)throw Error('Storage unavailable. Keep your file and retry.')
 }
 return describe(saves)
}
