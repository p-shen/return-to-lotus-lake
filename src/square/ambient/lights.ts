import { shopOpen } from '../../sim/townLife'
import { calendar } from '../../sim/calendar'
import { minute } from '../../content'
import type { World } from '../../sim/model'
import type { Brush } from './brush'
import { buildings, type Here } from './weather'

function glowSteam(b: Brush, t: number, x: number, y: number, z: number, scale: number) {
  for (let k = 0; k < 5; k++) {
    const phase = (t * 0.63 + k * 0.2) % 1
    const size = (0.44 + 0.56 * phase) * scale
    const p = x + (phase * 0.94 + Math.sin(phase * 10 + t * 1.6) * 0.24) * scale
    b.haze(0xfff7e3, p, y, z + phase * scale * 4.53, size, size * 0.92)
  }
}

export function trade(b: Brush, w: World, here: Here, t: number) {
  const evening = w.tick >= 680 * minute
  const { festival } = calendar(w)
  const town = here === 'town'
  for (const [id, x, y, width, depth, height] of buildings(here)) {
    if (id === 'pavilion') continue
    const open = shopOpen(w, id)
    const front = y + depth * 0.505
    const sx =
      width / (id === 'tailor' ? 6.5 : id === 'joinery' ? 8.35 : id === 'noodleHouse' ? 7.2 : 7.5)
    const sy = height / 4.9
    const sz = depth / 5.4
    if (!open) {
      // Double wooden doors and a brass latch, visible from the street.
      for (const side of [-1, 1]) {
        const u = x + side * 0.45 * sx
        b.box(0x824637, u, front, sy * 1.42, sx * 0.887, sy * 2.43, 1.51)
        for (let k = -1; k <= 1; k++)
          b.box(0x9b5938, u + k * 0.27 * sx, front + 0.96, sy * 1.41, sx * 0.222, sy * 2.34, 0.82)
        for (const z of [0.59, 2.13])
          b.box(0x623320, u, front + 1.54, z * sy, sx * 0.86, 0.115 * sy, 0.925)
        b.orb(0xf7af48, x + side * 0.135 * sx, front + 2.5, 1.36 * sy, sx * 0.155, sy * 0.159)
      }
    }
    if ((evening && open) || (festival && open)) {
      for (const side of [-1, 1]) {
        const u = x + side * 1.33 * sx
        const v = front + 0.33 * sz
        const h = sy * 1.72
        b.box(0x72482c, u, v, 2.27 * sy, 1.56, 0.49 * sy, 1.56)
        b.light(festival ? 0xff8058 : 0xffc866, u, v, h, 0.387 * sx, 0.562 * sy)
        b.glow(0xff9c3a, u, v + 3, h, 2.1 * sx, 2.1 * sy, 1, 0, -0.855)
      }
      if (evening) b.glow(0xffae3a, x, front + 18, 1.89, 3.23 * sx, 2.74 * sx, 1, 0, -Math.PI / 2)
    }
    if (!open) continue
    if (id === 'brewer') glowSteam(b, t, x - 2.62 * sx, y - 1.26 * sz, sy * 5.86, 11)
    if (id === 'noodleHouse') {
      if (town) glowSteam(b, t, x - 2.65 * sx, y + 2.95 * sz, sy * 1.61, 6)
      else for (const u of [527, 556, 585]) glowSteam(b, t, u, 241, 43, 8)
    }
    if (id === 'counter' && (!w.town || w.service || w.tick < 300 * minute)) {
      for (const u of town ? [172, 208] : [116, 226])
        glowSteam(b, t, u, town ? 539 : 298, town ? 19 : 56, town ? 6 : 11)
    }
  }
  if (town && evening) {
    for (const n of [-2, 0, 2]) {
      const x = 1113 + n * 42,
        y = 706 - n * 42 * 0.72
      b.light(0xff9a49, x, y + 2.2, 58, 9.2, 11.5)
      b.glow(0xff9251, x, y + 6, 58, 52, 52, 1, 0, -0.855)
      b.glow(0xffb35f, x + 8, y + 8, 1.42, 49, 48, 1, 0, -Math.PI / 2)
    }
  }
  // A string of illuminated lanterns over the festival approach.
  if (town && evening && (festival || w.town?.lane.visits.joinery)) {
    for (let i = 0; i < 14; i++) {
      const x = 790 + i * 31
      const z = 55 + 6 * Math.cos(i * 0.93)
      b.light(0xff9952, x, 550, z, 9.7, 11.6)
      b.glow(0xff8248, x, 553, z, 42, 42, 1, 0, -0.855)
    }
  }
}
