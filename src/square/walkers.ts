import * as T from 'three'
import type { World } from '../sim/model'
import { calendar } from '../sim/calendar'
import { west } from '../sim/streets'
import { streetCast, withinEarshot, type StreetPerson } from '../sim/townLife'
import { makeKit } from './characters/actor'
import { person } from './people'
import { release } from './release'

type PaintedPart = T.Mesh<T.BufferGeometry, T.MeshLambertMaterial | T.MeshBasicMaterial>
type Instance = { source: PaintedPart; index: number; mesh: T.InstancedMesh }
type Figure = {
  actor: ReturnType<typeof person>
  parts: Instance[]
  bounds: T.Box3
  pose?: StreetPerson
  waving?: boolean
  atlas: string
}

// Render a single instanced crowd. Each resident still has articulated limbs.
// A new tick only changes the matrices of people who actually took a step.
function models(group: T.Group, people: StreetPerson[], rain: boolean) {
  release(group)
  const figures = new Map<string, Figure>()
  const kit = makeKit(true)
  const parts = new Map<T.Texture | T.BufferGeometry, { source: PaintedPart; figure: Figure }[]>()
  const shade = new T.CircleGeometry(1, 24)
  const umbrella = new T.ConeGeometry(0.87, 0.43, 10)
  const sourceGroup = new T.Group()
  for (const p of people) {
    const actor = person(sourceGroup, p.name, { working: p.atlas === 'work-cast', kit })
    const figure: Figure = { actor, parts: [], bounds: new T.Box3(), atlas: p.atlas }
    figures.set(p.name, figure)
    actor.feet.scale.set(17.1, 17.48, 17.1)
    if (rain) {
      const child = ['Pupil', 'Young artist'].includes(p.name)
      const fabric = new T.Mesh(
        umbrella,
        new T.MeshLambertMaterial({
          color: [0xee755f, 0xfbc257, 0x58bca5, 0x5775a1][p.frame % 4],
          side: T.DoubleSide,
        }),
      )
      fabric.position.set(-0.29, child ? 2.41 : 2.69, -0.15)
      fabric.rotation.z = 0.17
      const stick = new T.Mesh(kit.tube, new T.MeshLambertMaterial({ color: 0x653628 }))
      stick.scale.set(0.045, 1.9, 0.045)
      stick.position.set(-0.41, child ? 1.5 : 1.76, -0.045)
      actor.feet.add(fabric, stick)
    }
    actor.feet.traverse((child) => {
      if (!(child instanceof T.Mesh)) return
      const source = child as PaintedPart
      if (source.material instanceof T.MeshBasicMaterial) {
        source.geometry.dispose()
        source.geometry = shade
      }
      const key = source.material.map ?? source.geometry
      const batch = parts.get(key) ?? []
      batch.push({ source, figure })
      parts.set(key, batch)
    })
  }
  for (const batch of parts.values()) {
    const first = batch[0].source
    const material =
      first.material instanceof T.MeshBasicMaterial
        ? new T.MeshBasicMaterial({ transparent: true, opacity: 0.25, depthWrite: false })
        : new T.MeshLambertMaterial({ map: first.material.map })
    const mesh = new T.InstancedMesh(first.geometry, material, batch.length)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    batch.forEach(({ source, figure }, index) => {
      mesh.setColorAt(index, source.material.color)
      figure.parts.push({ source, index, mesh })
    })
    group.add(mesh)
  }
  return figures
}

function step(f: Figure, p: StreetPerson, w: World, reduced: boolean) {
  const pos = f.actor.feet.position
  const seen = withinEarshot(w, p)
  const waving = !reduced && !p.moving && !!(p.chat || seen)
  const heading = seen && !p.moving ? Math.atan2(w.x - p.x, w.y - p.y) : p.heading
  if (
    f.pose &&
    pos.x === p.x - west &&
    pos.z === p.y &&
    f.pose.moving === p.moving &&
    f.waving === waving &&
    f.actor.feet.rotation.y === heading &&
    f.pose.chat === p.chat
  )
    return false
  f.pose = p
  f.waving = waving
  pos.set(p.x - west, 0, p.y)
  const swing = p.moving && !reduced ? Math.sin(w.tick * 0.364 + p.frame) * 0.67 : 0
  f.actor.animate(heading, swing, Math.abs(swing) * 0.082)
  if (waving) {
    f.actor.rightArm.rotation.x = -1.15
  }
  f.actor.feet.updateMatrixWorld()
  for (const { source, index, mesh } of f.parts) {
    mesh.setMatrixAt(index, source.matrixWorld)
    mesh.instanceMatrix.needsUpdate = true
  }
  f.bounds.min.set(pos.x - 11, 0, pos.z - 8)
  f.bounds.max.set(pos.x + 11, 38, pos.z + 8)
  return true
}

export function walkers(scene: T.Scene, root: HTMLElement) {
  const group = new T.Group()
  scene.add(group)
  const bubble = document.createElement('div')
  bubble.className = 'hud street-voice'
  bubble.hidden = true
  root.append(bubble)
  const away = new T.Matrix4().makeTranslation(0, -1000, 0)
  const active = new Set<string>()
  let figures = new Map<string, Figure>(),
    raining = false,
    speaker: StreetPerson | undefined
  const cursor = new T.Vector3()
  return {
    update(w: World, visible: boolean, reduced: boolean) {
      group.visible = visible
      if (!visible) {
        bubble.hidden = true
        return false
      }
      const people = streetCast(w)
      const wet = calendar(w).rain
      if (raining !== wet || people.some((p) => figures.get(p.name)?.atlas !== p.atlas)) {
        raining = wet
        figures = models(group, people, wet)
      }
      const prior = speaker
      speaker = people.find((p) => p.chat && Math.hypot(w.x - p.x, w.y - p.y) < 217)
      let changed = prior?.chat !== speaker?.chat
      active.clear()
      for (const p of people) {
        active.add(p.name)
        if (step(figures.get(p.name)!, p, w, reduced)) changed = true
      }
      // Put away only the returning resident. Rebuilding the whole town
      // for every arrival home would stall travel at dusk.
      for (const [name, f] of figures) {
        if (!f.pose || active.has(name)) continue
        f.pose = undefined
        for (const { index, mesh } of f.parts) {
          mesh.setMatrixAt(index, away)
          mesh.instanceMatrix.needsUpdate = true
        }
        changed = true
      }
      return changed
    },
    hit(ray: T.Ray) {
      if (!group.visible) return
      let distance = Infinity,
        result: StreetPerson | undefined
      for (const f of figures.values()) {
        if (!f.pose || !ray.intersectBox(f.bounds, cursor)) continue
        const d = cursor.distanceToSquared(ray.origin)
        if (d < distance) {
          result = f.pose
          distance = d
        }
      }
      return result
    },
    show(camera: T.Camera) {
      bubble.hidden = true
      if (!speaker?.chat || !group.visible) return
      cursor.set(speaker.x - west, 47, speaker.y).project(camera)
      if (Math.abs(cursor.x) > 0.75 || Math.abs(cursor.y) > 0.69) return
      bubble.textContent = speaker.chat
      bubble.style.left = (cursor.x * 0.5 + 0.5) * 100 + '%'
      bubble.style.top = (0.5 - cursor.y * 0.5) * 100 + '%'
      bubble.hidden = false
    },
    clear() {
      bubble.remove()
    },
  }
}
