import {KEY,decode} from '../store.js'
import {key,houseKey,decode as rescue} from '../rescueTrail.js'

const ring='bewkie.goldRingChase.v1'
const names={[KEY]:'The Great Escape',[key]:'The Missing Puppy',[houseKey]:'Garden',[ring]:'Gold Ring Chase'}
const keys=Object.keys(names)
function valid(k,raw){
 if(typeof raw!=='string'||raw.length>64000)return false
 if(k===KEY)return !!decode(raw)
 if(k!==ring)return !!rescue(k,raw)
 try{
  const v=JSON.parse(raw)
  return v?.wing===true&&[0,1,2,3].includes(v.pet)&&Object.keys(v).length===2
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
