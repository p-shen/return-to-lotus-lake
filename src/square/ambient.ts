import * as T from 'three'
import { minute } from '../content'
import { calendar } from '../sim/calendar'
import { district } from '../sim/map'
import type { World } from '../sim/model'
import { surfaceAt, west } from '../sim/streets'
import { brush, type Brush } from './ambient/brush'
import { lake, line } from './ambient/lake'
import { trade } from './ambient/lights'
import { seasonWeather, type Here } from './ambient/weather'

const water: Record<Here, number[][]> = {
  town: [
    [214, 753, 0],
    [355, 712, 0],
    [537, 759, 0],
    [630, 684, 0],
    [830, 746, 0],
    [959, 690, 0],
    [1252, 742, 0],
    [1451, 666, 0],
  ],
  canal: [
    [360, 412, -10],
    [667, 492, -10],
    [849, 391, -10],
  ],
  courtyard: [
    [483, 57, -10],
    [734, 61, -10],
    [867, 48, -10],
    [240, 513, -10],
  ],
  market: [
    [511, 428, -10],
    [640, 483, -10],
    [819, 462, -10],
  ],
}
function ripples(b: Brush, here: Here, t: number) {
  for (const [x, y, z] of water[here])
    for (let k = 0; k < 4; k++) {
      const a = x + 37 * k
      b.haze(
        0xd3ffee,
        x + Math.sin(a) * 38 + Math.cos(t + a) * 9,
        y + Math.cos(a) * 23,
        z + 0.28,
        15 + Math.sin(a + t) * 9,
        0.18,
        1.15,
      )
    }
}

function wind() {
  let world: T.Object3D | undefined
  const branches: { mesh: T.Object3D; rotation: T.Euler }[] = []
  return (land: T.Object3D | undefined, reduced: boolean, t: number, storm: boolean) => {
    if (land !== world) {
      branches.length = 0
      world = land
      land?.traverse((mesh) => {
        if (mesh.userData.tree || mesh.userData.laundry)
          branches.push({ mesh, rotation: mesh.rotation.clone() })
      })
    }
    for (const { mesh, rotation } of branches) {
      const ripple = mesh.position.x * 0.021 + mesh.position.z * 0.015
      const wave = reduced
        ? 0
        : (storm ? 1.75 : 1) *
          (0.72 * Math.sin(t * 1.21 + ripple) + 0.28 * Math.sin(t * 2.75 + ripple))
      if (mesh.userData.tree) mesh.rotation.z = rotation.z + 0.021 * wave
      else mesh.rotation.x = rotation.x + 0.21 * wave
      mesh.updateMatrix()
    }
  }
}

function grass(b: Brush, w: World, t: number) {
  if (surfaceAt(w) !== 'grass') return
  // Blades lean away from the shoes, staying entirely on grass.
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const x = w.x + Math.sin(a) * (9 + (i % 3)),
      y = w.y + Math.cos(a) * 6
    if (surfaceAt({ x, y }) === 'grass')
      b.orb(
        i % 2 ? 0xb2d567 : 0x5d963f,
        x - west,
        y,
        1.87,
        1.56,
        6 + Math.sin(t * 3 + a),
        1.43,
        a,
        0.88,
      )
  }
}

// Build once per WebGL scene. The same tick drives residents, weather and
// commerce; holding a dialogue never advances a shader clock in the background.
// The renderer disposes every batch (including its texture) via release(scene).
export function ambient(scene: T.Scene) {
  const group = new T.Group()
  group.name = 'Lakeside life'
  scene.add(group)
  const b = brush(group)
  const sway = wind()
  let previous = '',
    landscape: T.Object3D | undefined
  return {
    update(w: World, reduced: boolean) {
      if (w.town?.room) {
        const changed = group.visible
        group.visible = false
        return changed
      }
      const here = district(w)
      const { rain, snow } = calendar(w)
      const land = scene.children.find((o) => o.userData.landscape)
      const p = w.town?.pastimes
      const fed = p?.ducks?.day === w.day && p.ducks.choice === 0
      const fishing = p?.fishing?.day === w.day
      const tick = reduced ? Math.floor(w.tick / minute) : w.tick
      const key = [here, w.town?.since, w.day, tick, reduced, fed, fishing, !!w.service].join('|')
      if (group.visible && key === previous && land === landscape) return false
      group.visible = true
      landscape = land
      previous = key
      const t = reduced ? 0 : w.tick / 20
      sway(land, reduced, t, rain || snow)
      b.start()
      lake(b, w, reduced, t)
      ripples(b, here, t)
      trade(b, w, here, t)
      seasonWeather(b, w, here, t, reduced)
      if (here === 'town') {
        if (!reduced) grass(b, w, t)
        if (fishing) line(b, t)
      }
      b.finish()
      return true
    },
  }
}
