// Keep the walking performer, its fitted wardrobe and its skin throughout the
// visit. Only the reach to a fixed surface needs a second pass over the rig.
import {airborne, bump, clamp, ease, jumpHeight, mix} from './roster.js'

const seat = .70, aisle = -.20, centre = -.65, rest = 1.85
const {PI, cos, sin} = Math

// Pin a toe to a target in the actor's local frame. Propagate the correction
// up to the elbow and into both render passes via their shared skin palette.
function plant(model, i, x, y, z, weight) {
  if (!weight) return
  const {footDelta, kneeDelta} = model.skin.material.uniforms
  const foot = footDelta.value[i], hinge = kneeDelta.value[i]
  const [px,,pz] = model.meta.paws[i]
  const dx = (x-px-foot.x)*weight
  const dy = (y-foot.y)*weight
  const dz = (z-pz-foot.z)*weight
  foot.x += dx
  foot.y += dy
  foot.z += dz
  hinge.x += .51*dx
  hinge.y += .45*dy
  hinge.z += .45*dz
  const pad = model.actor.children.find(o=>o.isGroup).children.at(i-4)
  pad.position.set(px+foot.x,.003,pz+foot.z)
  pad.material.opacity = .78*clamp(1-7*foot.y)
}

function climb(p, model, t, slow) {
  // The dogs push off behind, catch the lip with alternating paws and
  // straighten their shoulders over the forefeet before stepping forward.
  const lift = ease(.57,.93,t), over = ease(.97,1.24,t)
  const angle = .69*(lift-over)
  p.z = .10+.465*lift+.30*over+.985*ease(1.19,1.72,t)
  p.y = (slow?.285:.33)*(lift-over)+seat*over
  p.bow = bump(t,.37,.55,.58,.76)+.6*bump(t,1.11,1.24,1.26,1.42)
  p.nod = -.21*p.bow+.30*sin(angle)
  return () => {
    const {actor,meta} = model, scale = actor.scale.x
    actor.rotation.x = -angle
    if (angle>0) actor.children.find(o=>o.isGroup).visible = false
    for (let i=0;i<2;i++) {
      const u = t-i*(slow?.09:.062)
      const [x,,z] = meta.paws[i]
      const height = .012+.70*ease(.55,.755,u)+.065*bump(u,.70,.79,.81,.91)-actor.position.y
      const reach = mix(.10+scale*z,slow?1.114:.998,ease(.64,.91,u))-p.z
      const y = (height*cos(angle)-reach*sin(angle))/scale
      const forward = (height*sin(angle)+reach*cos(angle))/scale
      plant(model,i,x,Math.max(y,0),forward,bump(t,.51,.60,1.1,1.26))
      // The raised front end swings the hocks down around the root. Hold
      // the rear toes against the rug until they lift to follow the chest.
      const [hx,,hz] = meta.paws[i+2]
      const heel = .10+hz*scale+.47*ease(.58,.99,t)-p.z
      const up = .011-actor.position.y
      plant(model,i+2,hx,Math.max(0,(up*cos(angle)-heel*sin(angle))/scale),
        (up*sin(angle)+heel*cos(angle))/scale,bump(t,.53,.63,.99,1.15))
    }
  }
}

function tap(p, model, t) {
  // Roll the weight onto the right shoulder and reach over the remote.
  const reach = bump(t,2.52,2.91,3.02,3.34)
  const lift = bump(t,2.49,2.72,3.10,3.34)
  const press = bump(t,2.81,2.95,3.01,3.12)
  p.nod += .63*lift
  p.turn -= .36*lift
  p.tilt += .13*lift
  return () => {
    if (!lift) return
    const {chestDelta} = model.skin.material.uniforms
    chestDelta.value.x -= .086*reach
    chestDelta.value.z += .137*reach
    chestDelta.value.y -= .055*press
    const scale = model.actor.scale.x
    plant(model,0,(p.x+.20)/scale,(.80+.132*(1-press)-p.y)/scale,
      (p.z-1.13)/scale,lift)
  }
}

function performance(i, start, model, c, less) {
  const cat = i===1||i===2
  const p = {x:centre,y:seat,z:rest,yaw:PI,action:'sit',nod:-.146,turn:0,tilt:0}
  const t = c.t
  let after
  if (c.phase==='sit') {
    const curl = i===2 ? -1 : 1
    const turn = ease(cat?1.21:1.56,2.38,t)
    const angle = Math.atan2(sin(start.yaw),cos(start.yaw))
    const approach = ease(0,.48,t)
    p.action = t<2.33 ? 'idle' : 'sit'
    p.yaw = angle*(1-approach)+curl*PI*turn
    p.x = mix(start.x,centre,approach)+curl*(i===2?.38:.17)*sin(PI*turn)
    p.turn = curl*.34*bump(t,1.28,1.62,2.02,2.37)
    if (t<.48) {
      p.z = mix(start.z,.10,approach)
      p.y = 0
    } else if (cat && t<1.30) {
      p.action = 'jump'
      p.u = (t-.48)/.82
      const f = airborne(p.u)
      p.z = mix(.10,rest,f)
      p.y = seat*f+(i===1?.52:.45)*jumpHeight(p.u)
    } else if (!cat && t<1.72) {
      after = climb(p,model,t,i===3)
    } else if (t>=2.48) {
      after = tap(p,model,t)
    }
    p.z += (i===2?.29:.10)*sin(PI*turn)
  } else if (c.phase==='rise') {
    p.action = 'idle'
    p.nod += .41*bump(t,.04,.37,.74,1.21)
    p.z = mix(rest,1.19,ease(.16,.72,t))
    if (t>.68) {
      p.action = 'jump'
      p.u = clamp((t-.68)/.97)
      const f = airborne(p.u)
      p.z = mix(1.19,aisle,f)
      p.y = seat*(1-f)+(cat?.275:.266)*jumpHeight(p.u)
    }
  } else {
    const lean = (c.lean||0)*(less?.24:1)
    p.turn = .26*lean
    p.tilt = -.38*lean
    after = () => {
      const {chestDelta,neckDelta} = model.skin.material.uniforms
      chestDelta.value.x += .074*lean
      neckDelta.value.x += .128*lean
    }
  }
  return {p,after}
}

export function cabinAct(cast) {
  return (g,dt,time) => {
    const {pet:i,cabin:c,s:{low,less}} = g, model = cast.models[i]
    const {p,after} = (c.phase==='walk'||c.phase==='approach') ? {p:g.p} : performance(i,g.p,model,c,less)
    const actors = []
    actors[i] = {...p,equip:g.gear[i]}
    cast.update({actors,t:time,low,less})
    after?.()
    // Settle farther into the soft seat than on the hard trail. The rear
    // paws slide under the haunches while the front pads stay planted.
    const tuck = c.phase==='watch'?1:c.phase==='sit'?ease(2.33,2.74,c.t):
      c.phase==='rise'?1-ease(0,.36,c.t):0
    if (tuck) {
      const u = model.skin.material.uniforms
      u.pelvisDelta.value.y -= .111*tuck
      u.pelvisDelta.value.z += .034*tuck
      for (const j of [2,3]) {
        const foot = u.footDelta.value[j], knee = u.kneeDelta.value[j]
        knee.y -= .06*tuck
        knee.z += .075*tuck
        foot.z += .11*tuck
        model.actor.children.find(o=>o.isGroup).children.at(j-4).position.z += .11*tuck
      }
    }
    if (i===1 || i===2) {
      const curl = c.phase==='sit' ? ease(.69,1.69,c.t) :
        c.phase==='rise' ? 1-ease(0,.71,c.t) : c.phase==='watch'?1:0
      const tail = model.skin.material.uniforms.tail
      tail.value = mix(tail.value,(i===1?.89:-.66)+(less?0:.064*sin(2*time)),curl)
    }
  }
}
