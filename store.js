import {by,book,fresh,next,story,early} from './trail.js'
export const KEY='bewkie.adventure.v1'
const int=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
const list=(v,fn)=>Array.isArray(v)&&v.length<120&&v.every(fn)
export function valid(s){
 if(!s||s.version!==1||!int(s.pet,3)||!int(s.time,3)||!int(s.landmark,11)||typeof s.started!=='boolean'||!int(s.assistance,999999))return false
 if(!Number.isFinite(s.x)||!Number.isFinite(s.z)||Math.abs(s.x)>45||Math.abs(s.z)>45||!list(s.safe,Number.isFinite)||s.safe.length!==2||!list(s.parts,i=>int(i,4))||s.parts.length!==3)return false
 if(s.stars!==undefined&&!int(s.stars,15))return false
 if(!s.flags||Array.isArray(s.flags)||typeof s.flags!=='object'||Object.keys(s.flags).some(k=>!Object.hasOwn(by,k)||s.flags[k]!==true||by[k].need.some(n=>!s.flags[n])))return false
 if('huntRun' in s){
  const r=s.huntRun
  if(!s.flags.hunt||!r||!Number.isSafeInteger(r.round)||r.round<1||!Number.isFinite(r.seconds)||r.seconds<0)return false
 }
 if(Object.keys(s).some(k=>!Object.hasOwn(fresh(),k)&&!['toy','bed','goldenPaw','hubcap','bests','huntRun'].includes(k)))return false
 if('bests' in s&&(!list(s.bests,n=>int(n,9999))||s.bests.length!==4))return false
 if(['toy','bed','goldenPaw','hubcap'].some(k=>k in s&&typeof s[k]!=='boolean'))return false
 if(s.parts.some((n,i)=>n>i+2))return false
 if(!list(s.seen,i=>int(i,11))||!list(s.book,k=>book.some(r=>r[0]===k))||![s.routes,s.items].every(l=>list(l,k=>Object.hasOwn(by,k))))return false
 if(!s.settings||![.6,1,1.5].includes(s.settings.turn)||Object.entries(fresh().settings).some(([k,v])=>typeof s.settings[k]!==typeof v))return false
 if(Object.keys(s.settings).length!==Object.keys(fresh().settings).length)return false
 return (next(s)?.chapter||11)===s.chapter&&story.every(o=>!s.flags[o.id]||o.chapter<=s.chapter||early.includes(o.id))
}
export function decode(raw){try{if(typeof raw==='string'&&raw.length<32000){let s=JSON.parse(raw)
 // Carry the old scrapbook award forward without treating it as a live hunt.
 if(s?.flags?.stripe===true){
  if(s.flags.socks===true){
   s.flags.treasure=true
   s.book=s.book.map(id=>id==='socks'?'treasure':id)
   delete s.flags.socks
  }else s.flags.hunt=true
  delete s.flags.stripe
 }
 if(valid(s))return s}}catch{}return null}
export class Saves{
 constructor(db){this.db=db;this.temporary=!db}
 read(){
  try{let a=this.db.getItem(KEY),b=this.db.getItem(KEY+'.backup'),v=decode(a)
    if(v)return v
    if(a||b)this.recovered=true
    const backup=decode(b)
    if(!backup&&(a||b))this.locked=this.temporary=true
    return backup||fresh()
  }catch{this.locked=this.temporary=true;return fresh()}
 }
 save(s){
  if(this.locked||!valid(s)){this.temporary=true;return false}
  try{
   const raw=JSON.stringify(s),old=this.db.getItem(KEY)
   if(decode(old)||!this.db.getItem(KEY+'.backup'))this.db.setItem(KEY+'.backup',decode(old)?old:raw)
   this.db.setItem(KEY,raw);this.temporary=this.db.getItem(KEY)!==raw
  }catch{this.temporary=true}
  return !this.temporary
 }
}
