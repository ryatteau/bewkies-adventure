// Shared by both adventures. Replaying a game never advances a story.
const key='bewkie.doghouse.v1'
const catalog=[
 ['post','🐾','Puppy Post'],['car','🚗','Coin Run'],['gold','🎈','Gold Ring Chase'],
 ['river','🛶','Red Canoe'],['rocks','🪨','Stack Rocks'],['toys','🎾','Play Fetch'],['movie','📺','Movie Night'],['hunt','💎','Treasure Hunt']
]
function read(db,k){
 try{return JSON.parse(db?.getItem(k))}catch{return null}
}
export function arcade(db,s){
 const saved=read(db,key),home=read(db,'bewkie.home.v1'),story=read(db,'bewkie.rescue.v1')
 const open=new Set(['post'])
 for(const [id] of catalog)if(saved?.open?.includes?.(id))open.add(id)
 if(s?.flags?.hunt||s?.flags?.treasure)open.add('hunt')
 if(s?.hubcap||s?.bests)open.add('car')
 if(read(db,'bewkie.goldRingChase.v1'))open.add('gold')
 if(read(db,'bewkie.rapids.v1')?.length)open.add('river')
 if(read(db,'bewkie.rockStack.v1')?.length||home?.earned?.includes?.('pick'))open.add('rocks')
 if(home?.earned?.some?.(v=>v==='ball'||v==='bunny'))open.add('toys')
 if(story?.moviePatch)open.add('movie')
 const rows={}
 for(const id of ['post','car','hunt']){
   const list=saved?.[id]
   rows[id]=Array.isArray(list)&&list.every(r=>r&&['runs','wins','best','ms','bumps'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0))?list:[]
   if(rows[id].length)open.add(id)
 }
 function refresh(){
   if(api.temporary)return
   const latest=arcade(db,s)
   for(const id of latest.open)open.add(id)
   for(const id of ['post','car','hunt']){
     if(latest[id].length>=rows[id].length)rows[id].splice(0,rows[id].length,...latest[id])
   }
 }
 function save(){
   try{db.setItem(key,JSON.stringify({...rows,open:[...open]}))}catch{api.temporary=true}
 }
 const api={...rows,open,refresh,temporary:!db,
   menu:()=>catalog.filter(([id])=>open.has(id)),
   unlock(id){refresh();open.add(id);save()},
   record(id,level,points,won,t,bumps=0){
     refresh()
     const list=rows[id],old=list[level-1]
     if(level>list.length+1)return
     const row=list[level-1]={runs:(old?.runs||0)+1,wins:(old?.wins||0)+Number(won),
       best:Math.max(old?.best||0,points),ms:Math.min(old?.ms??Infinity,Math.round(t*1000)),
       bumps:Math.min(old?.bumps??Infinity,bumps)}
     open.add(id);save();return row
   }
 }
 return api
}
export function pages(n,list){
 return [...(n>1?[['earlier','Earlier']]:[]),...(n<list.length?[['later','Later']]:[])]
}
