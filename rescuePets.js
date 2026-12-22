// The Missing Puppy. All measurements are metres in the world and withers units
// in the rigs. Keep changes to the Adventure 1 performers local to these instances.
import * as T from './vendor/three.module.min.js'
import {blossom} from './wildflowers.js'
import {Batch} from './scenery.js'
import {runners, rig, jumpPose, bend} from './motion.js'
import {contacts, shadow} from './pets.js'
import {clamp, ease, mix, bump, pulse, jumpHeight} from './roster.js'
import {Sculpt, details} from './sculpt.js'
import {squirrel} from './squirrel.js'
import {puppy} from './puppy.js'

const sizes = [.96, .787, .824, 1.113, .58, 1, .98]
const tau = Math.PI * 2
function bone(parent, name, x=0, y=0, z=0) {
  const b = new T.Bone()
  b.name = name
  b.position.set(x,y,z)
  parent.add(b)
  return b
}

// Work in the animal's moving frame. Convert a planted paw back through
// the last root transform, including yaw, until the next toe-off. The same
// calculation makes paws step round a corner even when turning in place.
function travel(scale) {
  let previous, phase=0, gait=0, speed=0
  return (t,p,stride) => {
    const last = previous ?? p
    const dx = p.x-last.x, dz = p.z-last.z, yaw = p.yaw||0
    const dyaw = Math.atan2(Math.sin(yaw-(last.yaw||0)),Math.cos(yaw-(last.yaw||0)))
    const ds = Math.hypot(dx,dz), dt = previous ? t-last.t : 0
    const reset = !previous || dt<0 || dt>.26 || ds>.55*scale || Math.abs(dyaw)>1.15
    const meter = p.distance-last.distance
    const step = Math.abs(meter-ds)<.035 && meter>0 ? meter : ds
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const turn = .91*scale*Math.abs(dyaw)
    const lateral = Math.abs(dx*c-dz*s)
    const length = (step+turn+.86*lateral)/scale
    const rate = Math.max(p.gait||0,clamp(length/Math.max(.001,dt)))
    const advance = reset ? 0 : length/stride
    if (reset) {
      gait = p.gait||0
      speed = gait
      phase = .25+(p.distance||0)/(stride*scale)
    } else {
      gait = mix(gait,rate,1-Math.exp(-dt*22))
      speed = mix(speed,clamp(length/Math.max(.001,dt)/3),1-Math.exp(-dt*12))
      phase += advance
    }
    previous = {x:p.x,z:p.z,yaw,t,distance:p.distance}
    return {phase,gait,speed,dt,reset,advance,
      x:(dx*c-dz*s)/scale, z:(dz*c+dx*s)/scale, dyaw,
      cos:Math.cos(dyaw),sin:Math.sin(dyaw)}
  }
}

function stepper(x,z,i) {
  let fx=0,fz=0,fy=0,q=0,settled=false
  const diagonal = (i===1||i===2) ? .5 : 0
  return (m,height) => {
    if (m.reset) fx=fz=fy=q=0
    if (m.reset || m.advance>.001) settled=false
    if (settled) return {x:fx,y:fy,z:fz}
    // A slow walk has four separate footfalls, a fast trot has diagonal pairs.
    const quick = ease(.25,.9,m.speed)
    const cycle = (m.phase+diagonal+(i>=2?.16*(1-quick):0))%1
    const stance = .565-.10*quick
    const contact = cycle<stance
    const px = (x+fx)*m.cos-(z+fz)*m.sin-m.x-x
    const pz = (z+fz)*m.cos+(x+fx)*m.sin-m.z-z
    if (m.reset || (contact && q===0)) {
      fx = m.reset ? 0 : px
      fz = m.reset ? 0 : pz
      fy = q = 0
    } else {
      // Predict the landing under the shoulder half a stance from touchdown.
      // Interpolate the remaining swing incrementally to absorb steering.
      const u = contact ? 1 : (cycle-stance)/(1-stance)
      const until = (.5*stance-(contact?cycle:0))/Math.max(.001,m.advance)
      const yaw = m.dyaw*until, c = Math.cos(yaw), s = Math.sin(yaw)
      const h = ease(0,1,u), k = ease(0,1,q)
      const f = clamp((h-k)/Math.max(.0001,1-k))
      fx = mix(px,clamp(m.x*until+z*s+x*(c-1),-.17,.17),f)
      fz = mix(pz,clamp(m.z*until-x*s+z*(c-1),-.30,.30),f)
      fy = height * Math.pow(Math.sin(Math.PI*u),1.23) * m.gait
      q = contact?0:u
    }
    // Set down the last swinging paw and leave the planted ones in place.
    if (m.advance<.001 && q>0) {
      const release = Math.exp(-m.dt*20)
      fx*=release
      fz*=release
      fy*=release
      if (Math.abs(fx)+Math.abs(fz)+fy<.001) {
        fx=fz=fy=q=0
        settled=true
      }
    }
    const limit = Math.max(1,Math.hypot(fx/.195,fz/.325))
    fx/=limit
    fz/=limit
    return {x:fx,y:fy,z:fz}
  }
}

// Shoulder, elbow/stifle and wrist/hock are local bone transforms. Project
// them back to the existing GPU skin's bind-relative palette. Both the coat
// and the flyaway hair pass consume the same palette.
function limb(pet,root,[x,y,z],i,pad) {
  const h = (pet.entry.id==='bewkie'?.471:.507)-y+(i<2?0:.025)
  const pole = i<2 ? 1 : -1, length = h*.56
  const rest = bend(h,0,length,pole)
  const tag = ['FL','FR','HL','HR'][i]
  const shoulder = bone(root,'Shoulder '+tag,x,y+h,z)
  const knee = bone(shoulder,'Hinge '+tag)
  const paw = bone(knee,'Paw '+tag)
  const uni = pet.skin.material.uniforms
  const walker = stepper(x,z,i)
  return (m,weight,jump,crawl,sit,raise,reach,asleep) => {
    const foot = walker(m,(.078+.061*m.speed)*(1-.52*crawl))
    const fore = i<2
    const dx = foot.x*weight + Math.sign(x)*(.028*crawl+.026*asleep)
    const dy = foot.y*weight + (fore?jump.frontUp:jump.rearUp) + (i===0?raise:0)
    const dz = foot.z*weight + (fore?jump.frontZ:jump.rearZ) + (i===0?reach:0)
      + (fore?.093*crawl+.085*asleep:.115*sit+.074*asleep)
    const body = root.position, drop = h+body.y-dy, offset = dz-body.z
    // The run mesh includes a bent hock in its rest shape. Drive that
    // lower pivot with the paw while allowing the stifle to compress.
    // Limit extra flexion as the paw curls beneath the chest.
    const [down,forward] = bend(drop,offset,length,pole)
    const flex = clamp(forward-rest[1]-.5*offset,-.064,.064)
    const hinge = fore?.46:.54+.09*ease(.02,.24,-offset)
    const along = hinge*offset + flex*(fore?.64:.40)
      + (fore?0:.045*ease(0,.19,-offset))
    const vertical = (fore?.46:.49)*(dy-body.y)+clamp(drop*.5-down,-.026,.026)
    knee.position.set(.54*(dx-body.x)+.022*Math.sign(x)*crawl,vertical-rest[0],along+rest[1])
    paw.position.set(dx-body.x-knee.position.x,-drop-knee.position.y,offset-knee.position.z)
    const k = uni.kneeDelta.value[i], w = uni.footDelta.value[i]
    k.copy(body).add(knee.position)
    w.copy(k).add(paw.position)
    w.y+=h
    k.y+=rest[0]
    k.z-=rest[1]
    pad.position.set(x+dx,.003,z+dz)
    pad.material.opacity = .78*clamp(1-dy*7)
  }
}

function skin(pet,chest,pelvis,neck,mama) {
  // Split the shoulder and hip blends from the belly. A running paw
  // must not pull vertices from the rib cage, even in the long coat.
  const {position,part,legJoint} = pet.skin.geometry.attributes
  const short = pet.entry.id==='bewkie'
  for (let n=0;n<position.count;n++) {
    if (part.getX(n)%10!==0) continue
    const j=legJoint.getX(n), fore=j<2, y=position.getY(n)
    const z=pet.meta.paws[j][2]
    const lateral=ease(.009,.063,Math.abs(position.getX(n)))
    const edge=1-ease(.105,.247,Math.abs(position.getZ(n)-z))
    const base=short?.139:.193, top=short?.441:.483
    const leg=(1-ease(base,top,y))*mix(1,lateral*edge,ease(.10,base+.07,y))
    const foot=1-ease(.072,fore?.289:.221,y)
    legJoint.setXYZW(n,j,leg*foot,leg*(1-foot),1-leg)
  }
  legJoint.needsUpdate=true
  for (const mesh of [pet.skin,pet.strands]) {
    const mat = mesh.material
    mat.uniforms.pelvisDelta.value = pelvis.position
    mat.uniforms.chestDelta.value = chest.position
    mat.uniforms.neckDelta = {value:neck.position}
    // Let the raised neck follow the skull and blend out at the withers.
    mat.vertexShader = 'uniform vec3 neckDelta;\n'+mat.vertexShader
      .replace('p.y=max(-.002,p.y);',`
        float cervical = smoothstep(-.405,-.063,
            dot(modelPt.yz-head.yz,vec2(.8,.6)));
        p += neckDelta * (id==3. ? 0. : id==0. ? cervical : 1.);
        p.y=max(-.002,p.y);`)
    if (mama) {
      // Reuse Draco's UV-free run mesh and give Mama her own sable coat,
      // warm irises, golden brows, cream bib and darker ears.
      mat.fragmentShader = mat.fragmentShader
        .replace('vec3 value=C*diffuse',`
          float lightFur = smoothstep(.24,.84,C.r);
          vec3 sable = mix(vec3(.72,.384,.164),vec3(1.,.891,.717),lightFur);
          if(id==2.) sable *= vec3(.78,.72,.68);
          if(id==1.) sable += vec3(.16,.115,.042)*(1.-smoothstep(.01,.043,
              length(vec2(abs(modelPt.x)-.075,modelPt.y-.903))));
          vec3 coat = id<3.5 ? sable : C;
          vec3 value=coat*diffuse`)
        .replace('value=C*vec3(1.,','value=coat*vec3(1.,')
        .replace('float blue=smoothstep(.012,.068,C.b-C.r);','float blue=0.; value=vec3(.337,.185,.083);')
    }
  }
}

// Section planes measured on the four running meshes. A diagonal band sits
// below the jaw. The clasp and bandana tails face back towards the chase cam.
const fitting = [
  [.566,.256,.177,.170, -.167,.832,.437],
  [.654,.331,.157,.198, -.142,.901,.563],
  [.654,.331,.162,.198, -.143,.920,.564],
  [.737,.379,.17,.202, -.135,.932,.577]
]
function wardrobe(index,chest,head,neck) {
  const [y,z,w,r,fx,fy,fz] = fitting[index]
  const band = bone(chest,'Collar frame',0,y,z)
  band.rotation.x = .644
  const ribbon = new Sculpt()
  ribbon.skin([[-.034,w-.004,r-.004],[-.032,w,r],[-.028,w+.004,r+.004],
    [.028,w+.004,r+.004],[.032,w,r],[.034,w-.004,r-.004]],
    (u,v,j)=>j===1||j===4?0x5ef1dc:0x018e91,36)
  ribbon.bead(0,0,-r-.004,.036,.034,.012,0xf9cd76)
  ribbon.bead(0,0,-r-.014,.019,.019,.007,0x287577)
  const collar = ribbon.attach(band)
  const bandana = new Sculpt()
  const gold = 0xffac18, seam = 0xffeb9f
  bandana.skin([[-.067,w+.014,r+.012],[-.061,w+.02,r+.017],
    [-.044,w+.022,r+.022],[-.022,w+.017,r+.016],[-.016,w+.012,r+.013]],
    (u,v,j)=>j===1?seam:gold,36)
  bandana.bead(0,-.035,-r-.014,.057,.052,.044,0xf59311)
  // Two tapered folds hang over the withers. Points are in the clasp frame.
  for (const s of [-1,1]) {
    const length = s<0?.248:.193
    bandana.skin([[-length,.004,.004,-r-.107,s*.098],
      [-length+.014,.017,.012,-r-.111,s*.094],
      [-length+.031,.029,.014,-r-.117,s*.086],
      [-.115,.04,.019,-r-.090,s*.064],[-.061,.038,.023,-r-.063,s*.04],
      [-.025,.017,.015,-r-.028,s*.012]],(u,v,j)=>j===2?seam:gold,14)
  }
  const scarf = bandana.attach(band)
  const charm = new Sculpt()
  const loop = Array.from({length:13},(_,i)=>[.016*Math.cos(tau*i/12),.021*Math.sin(tau*i/12),0])
  charm.stroke(loop,.006,0xffce69)
  charm.bead(0,-.063,0,.063,.063,.014,0xffb433,24)
  charm.bead(0,-.063,.009,.055,.055,.009,0xac5512,24)
  const rim = Array.from({length:11},(_,i)=>{
    const theta = Math.PI*i/5, radius = i%2?.025:.049
    return [radius*Math.sin(theta),radius*Math.cos(theta)-.063,.019]
  })
  for (let i=0;i<10;i++) {
    const a = charm.v.length/3
    charm.v.push(0,-.063,.03,...rim[i],...rim[i+1])
    charm.c.push(1,.97,.62, 1,.70,.09, 1,.83,.32)
    charm.i.push(a,a+2,a+1)
  }
  const medal = charm.attach(band,0,-.022,r+.024)
  const pickArt=new Sculpt()
  pickArt.stroke(loop,.006,0xffcb56)
  for(let j=0;j<18;j++){
    const y=j/17
    pickArt.bead(0,-.033-.101*y,0,.065*Math.sqrt(1-(y-.26)**2)*(.1+.9*Math.sin((.13+.87*y)**.6*Math.PI)),.013,.012,0xffb52e)
  }
  pickArt.bead(0,-.082,.012,.023,.018,.007,0x123f46)
  for(let i=-1.5;i<2;i++)pickArt.bead(.021*i,-.045-.009*Math.abs(i),.012,.009,.011,.006,0x123f46)
  const pick=pickArt.attach(band,-.094,-.022,r+.025)
  pick.rotation.y=-.32
  const flowerArt=new Batch()
  blossom(flowerArt,new T.Vector3(),new T.Vector3(0,0,1),.081,0xff6794,1,2)
  const flower=flowerArt.mesh()
  head.add(flower)
  flower.rotation.y = -.33
  return (equip,t,m,fold,nod) => {
    scarf.visible = !!equip.scarf
    collar.visible = !!equip.collar
    pick.visible=!!equip.pick
    pick.position.x=equip.medal?-.104:0
    pick.position.z=r+(equip.scarf?.05:.025)
    medal.visible = !!equip.medal
    flower.visible = !!equip.flower
    band.position.set(0,y,z).addScaledVector(neck.position,.51)
    band.rotation.x = .644+.26*nod
    scarf.rotation.z = .052*m.gait*Math.sin(tau*m.phase-.64)
    medal.rotation.z = .14*m.gait*Math.sin(tau*m.phase-.75)+.024*Math.sin(t*3)
    medal.rotation.x = -.18-.15*nod
    medal.position.z = r+(scarf.visible?.037:.017)
    const a = -fold*(index===3?1:.66)
    const brow = [.76,.871,.871,.87][index]
    const dx = fx+.112, dy = fy-brow
    flower.position.set(-.112+Math.cos(a)*dx-Math.sin(a)*dy,
      brow+Math.sin(a)*dx+Math.cos(a)*dy,fz-.09*a).sub(head.userData.origin)
  }
}

const neutral = jumpPose(0)
export function performer(pet,index) {
  const cat = index===1||index===2, mama = index===6
  const scale = sizes[index], walk = travel(scale)
  const {actor,meta,entry} = pet
  actor.name = mama ? 'Mama' : entry.name
  const pads = actor.children.find(child=>child.isGroup)
  const pelvis = bone(actor,'Pelvis'), chest = bone(actor,'Chest')
  const neck = bone(chest,'Neck'), head = bone(neck,'Skull',...meta.head)
  head.userData.origin = head.position.clone()
  const equip = mama ? null : wardrobe(index,chest,head,neck)
  const legs = meta.paws.map((point,i)=>limb(pet,i<2?chest:pelvis,point,i,pads.children.at(i-4)))
  // Bewkie has a bobtail, while the cats and Draco have a long, skinned brush.
  let bob
  if (index===0) {
    bob = new Sculpt().skin([[0,.031,.033],[.038,.043,.042,-.012],
      [.084,.027,.028,-.036],[.10,.003,.003,-.03]],0x98512e,17,.019)
      .attach(pelvis,0,.525,-.62)
  }
  skin(pet,chest,pelvis,neck,mama)
  const uni = pet.skin.material.uniforms
  const seed = entry.seed+(mama?6:0)
  const response = {}
  let previousGait = 0
  return (t,p,low,less) => {
    const {action='idle',u=0} = p
    const jump = action==='jump' ? jumpPose(u,cat) : neutral
    const m = walk(t,p,cat?.925:1.03)
    const blend = name => {
      const target = action===name ? 1 : 0
      return response[name] = m.reset ? target : mix(response[name]||0,target,1-Math.exp(-m.dt*12))
    }
    const sit=blend('sit'), asleep=blend('sleep'), crawl=blend('crawl')+asleep
    const push=blend('push'), wag=blend('wag'), hug=blend('nuzzle')
    const paw = action==='paw' ? bump(u,0,.32,.57,1) : 0
    const sniff = action==='sniff' ? bump(u,0,.25,.78,1) : 0
    const active = 1-.93*asleep, calm = less?.32:1
    const step = tau*m.phase
    const walking = (1-clamp(sit+asleep+sniff+paw+hug))*
      (action==='jump'?1-bump(u,0,.135,.86,1):1)
    const gait = walking*m.gait
    const sway = Math.sin(step)*gait
    const stop = clamp(previousGait-m.gait)*2
    previousGait = m.gait
    const rise = -.023*Math.cos(2*step)*gait
    const breath = Math.sin(t*entry.pace+seed)
    const shake = less?0:p.shake||0
    const search = Math.sin(t*13+seed)*sniff
    const cuddle = .5+.5*Math.sin(t*4.37)
    const glance = Math.sin(t*.92+seed)*Math.cos(t*.36+seed)*active*calm
    chest.position.set(.024*sway+.035*shake+.028*paw,
      rise+jump.chest-.098*(p.bow||0)-.105*sniff-.152*crawl-.086*push-.034*stop+.029*sit
        -(mama?.145:.065)*hug-.017*asleep,
      jump.lean+.067*push+.033*sniff+.029*stop-.048*sit+.025*hug)
    pelvis.position.set(-.022*sway-.015*paw+.015*Math.sin(t*8)*wag*calm,
      rise*.68+jump.rump-.141*crawl-.202*sit-.038*push-.031*hug,
      .65*jump.lean-.031*push+.041*sit)
    neck.position.set(.036*sniff*Math.sin(t*5),-.182*sniff-.09*crawl-.056*asleep
      -.049*push-.011*search-(mama?.036+.018*cuddle:index===0?.047:index===3?.143:.021)*hug,
      .116*sniff+.069*crawl+.028*push+(mama?.047:.035)*hug)
    const nod = (p.nod||0)-.043+.025*breath*active+.034*Math.sin(2*step-.65)*gait
      +jump.nod+.784*sniff+.042*search+.107*crawl+.321*asleep+.207*push
      +(mama?.645-.046*cuddle:index===3?.697:.21)*hug-.143*paw-.057*wag
    const turn = (p.turn||0)+.44*shake+.262*glance*(1-gait)*(1-hug)+.27*sniff*Math.sin(t*5)
      +.137*paw-.325*asleep+(mama?.08+.055*Math.sin(t*3):.051)*hug
    const tilt = (p.tilt||0)-.25*shake+.053*glance+.021*sway+.128*paw+.19*asleep-.078*hug
    const ear = (p.ear||0)+jump.ear+.24*Math.abs(shake)+.043*Math.sin(t*3+seed)*calm*active+.108*sniff+.182*asleep
      +.117*Math.cos(2*step+.16)*gait+.115*wag
    const blink = Math.max(p.blink||0,asleep,Math.abs(shake),hug*ease(.28,.83,cuddle),
      pulse((t+seed*.24)%4.32,2.39,.08),pulse((t+seed*.13)%7.11,1.24,.061))
    const tail = (p.tail||0)*Math.sin(t*7)+(p.rockTail||0)+active*calm*((cat?.247:.198)*Math.sin(t*2.91+seed)
      +(.133*gait+.374*wag+.194*hug)*Math.sin(t*8.12+seed)+.086*sway)+jump.tail
    if (bob) bob.rotation.z = tail*1.46
    head.rotation.set(nod,turn,tilt,'YXZ')
    pet.pose({turn,nod,tilt,ear,breath,blink,tail,bow:0,stride:0,frontL:0,frontR:0,reach:0})
    uni.perk.value = (p.perk||0)+(.159*pulse((t+seed*.4)%3.21,.61,.092)+.18*paw)*calm*active
    const reach = action==='paw' ? .21*bump(u,.18,.44,.61,.89) : 0
    for (const leg of legs) leg(m,walking,jump,crawl,sit,.174*paw,reach,asleep)
    equip?.(p.equip||{},t,m,ear,nod)
    pet.strands.visible = !low
    pads.visible = !p.curl&&(action!=='jump'||jumpHeight(u)<.028)
  }
}

function redCollar(parent) {
  const red = new Sculpt()
  red.skin([[-.034,.208,.187],[-.026,.212,.195],[.022,.212,.195],[.03,.208,.187]],
    (u,v,j)=>j===0?0xffbf8c:0xdf3328,32)
  red.bead(0,-.054,.196,.034,.038,.013,0xffda69)
  return red.attach(parent)
}

function littleOne(actor) {
  // Build the same golden littermate as in Adventure 1. Its exported director
  // owns the old basket blocking, so keep the articulated model and give it
  // a new distance-based performance here.
  const setup = puppy(actor,0)
  setup(.1,'stand',0,false,true,false)
  const root = actor.children[0]
  root.position.set(0,0,0)
  root.rotation.set(0,0,0)
  root.scale.setScalar(1)
  const [trunk,fl,hl,fr,hr] = root.children
  const [,tail,head] = trunk.children, [lids,left,right] = head.children
  const collar = redCollar(trunk)
  collar.scale.setScalar(.85)
  collar.position.set(0,.154,.21)
  collar.rotation.x = .385
  const walk = travel(sizes[4])
  const paws = [fl,fr,hl,hr].map((limb,i)=>{
    const x = limb.position.x, z = i<2?.181:-.25
    const walker = stepper(x,z,i)
    const pad = shadow(.23,.32,.64)
    actor.add(pad)
    return (m,sit,sleep) => {
      const foot = walker(m,.101)
      const stride = 1-clamp(sit+sleep)
      const offset = stride*foot.z+(i<2?.132*sleep:.073*sleep+.09*sit)
      limb.position.set(x+stride*foot.x,.001+stride*foot.y,z+offset)
      limb.rotation.x = Math.atan2(-offset,.386-limb.position.y-.086*sleep)
      limb.rotation.z = Math.atan2(limb.position.x-x-trunk.position.x,.37)
      pad.position.set(limb.position.x,.003,limb.position.z+.041)
      pad.material.opacity = .7*clamp(1-limb.position.y*10)
    }
  })
  let sleep=0, sit=0, hug=0
  return (t,p,low,less) => {
    const m = walk(t,p,.574), phase = tau*m.phase
    const fade = m.reset ? 1 : 1-Math.exp(-m.dt*11)
    sleep = mix(sleep,p.action==='sleep'?1:0,fade)
    sit = mix(sit,p.action==='sit'?1:0,fade)
    hug = mix(hug,p.action==='nuzzle'?1:0,fade)
    const quiet = 1-sleep*.94, beat = .5+.5*Math.sin(t*4.37)
    const gait = m.gait*(1-clamp(sleep+sit+hug*(1-ease(.01,.3,m.speed))))
    const wiggle = Math.sin(phase)*gait
    const listen = Math.sin(t*2.4)*quiet*(less?.25:1)*(1-hug)
    const sniff = p.action==='sniff'?bump(p.u??.5,0,.3,.72,1):0
    trunk.position.y = .464+.01*Math.sin(t*3.11)-.027*gait*Math.cos(2*phase)
      -.127*sleep-.071*sit+.014*hug-.088*sniff
    trunk.position.x = wiggle*.019
    trunk.rotation.set(.071*sleep-.224*sit-.061*hug,.052*wiggle,.071*wiggle)
    head.rotation.set((p.nod||0)-.045+.08*listen+.048*wiggle+.193*sleep
      -.26*hug-.053*hug*beat+.544*sniff,
      (p.turn||0)+.223*listen-.08*hug*Math.sin(t*3),
      (p.tilt||0)+.131*listen-.079*wiggle+.16*hug+.263*sleep)
    head.position.y = .294+.013*listen-.141*sleep+.019*hug-.05*sniff
    tail.rotation.set(-2.47-.12*Math.sin(t*3.13)+.62*sleep,0,
      .642*Math.sin(t*(less?5:10))*quiet*(less?.38:1))
    lids.scale.y = 1-.96*Math.max(sleep,pulse(t%3.83,2.6,.078),hug*ease(.3,.82,beat))
    for (const [i,ear] of [left,right].entries()) {
      ear.rotation.z = (i?1:-1)*(-.079+.058*listen+.177*gait*Math.sin(2*phase-.68))
      ear.rotation.x = .081*listen+.158*wiggle+.14*sniff
    }
    for (const paw of paws) paw(m,sit,sleep)
    collar.visible = !!p.collar
    details(actor,!low)
  }
}
function acornFriend(actor) {
  const friend = squirrel(), walk = travel(sizes[5])
  const pool = shadow(.62,.71,.64)
  pool.position.y = .003
  actor.add(friend,pool)
  const collar = redCollar(friend)
  collar.rotation.x = 1.41
  collar.scale.setScalar(.64)
  return (t,p,low,less) => {
    const m = walk(t,p,.56), jump = p.action==='jump'
    const mode = jump ? 'leap' : m.gait>.19 || p.action==='run' ? 'run'
      : p.action==='sniff' ? 'look' : 'perch'
    const time = mode==='run' ? tau*m.phase/18 : less ? t*.38 : t
    const brace = jump ? bump(p.u,0,.135,.18,.26)+bump(p.u,.744,.826,.858,1) : 0
    const snooze = p.action==='sleep' ? .86+.07*Math.sin(time*4) : 0
    friend.pose(time,snooze?'sleep':mode,(p.nod||0)-.39*snooze,jump?clamp((p.u-.24)/.52):.5,brace+snooze,!!p.collar)
    if(p.collar){
      const paw=friend.pads[0].position
      collar.position.set(0,paw.y-.052,paw.z+.039)
    }
    friend.rotation.y = p.turn||0
    friend.rotation.z = p.tilt||0
    collar.visible = !!p.collar
    pool.visible = !jump||jumpHeight(p.u)<.028
    details(actor,!low)
  }
}

export async function rescuePets(scene) {
  const models = await runners()
  const mama = models[3].copy()
  contacts(mama)
  rig(mama)
  const baby = new T.Group(), scout = new T.Group()
  baby.name = 'Golden puppy'
  scout.name = 'Squirrel'
  const roots = [...models.map(m=>m.actor),baby,scout,mama.actor]
  const animate = [...models.map(performer),littleOne(baby),acornFriend(scout),performer(mama,6)]
  roots.forEach((actor,i)=>{
    actor.visible = false
    actor.scale.setScalar(sizes[i])
    scene.add(actor)
  })
  function update({t,actors,low=false,less=false}) {
    for (let i=0;i<roots.length;i++) {
      const p = actors[i], actor = roots[i]
      actor.visible = !!p
      if (!p) continue
      actor.position.set(p.x,(p.y||0)+.008,p.z)
      actor.rotation.set(0,p.yaw||0,(p.curl||0)*.88,'YXZ')
      animate[i](t,p,low,less)
    }
  }
  function mouth(i){
    const actor=models[i].actor,head=actor.getObjectByName('Skull')
    const grip=new T.Vector3(...[[0,.535,.659],[0,.59,.752],[0,.59,.752],[0,.675,.832]][i])
    return head.localToWorld(grip.sub(head.userData.origin))
  }
  return {models,update,mouth}
}
