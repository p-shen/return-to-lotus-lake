import { minute } from '../content'
import { calendar } from './calendar'
import { district } from './map'
import type { World } from './model'
import { west } from './streets'

type Pose = { x: number; y: number; z: number; size: number }
type Flock = {
  cats: (Pose & { awake: boolean })[]
  birds: (Pose & { wing: number; ground: number; flying: boolean })[]
  ducks: (Pose & { angle: number; mother: boolean })[]
}
const TAU = Math.PI * 2

// Poses are local to each view and deterministic across load, speed changes
// and renderer switches. They never consume a tick or alter the world.
export function wildlife(w: World, reduced: boolean): Flock {
  const here = district(w)
  const { rain, snow } = calendar(w)
  const wet = rain || snow
  const t = reduced ? 0 : w.tick / 20
  const x = w.x - { town: west, market: 1920, canal: 960, courtyard: 0 }[here]
  const flock: Flock = { cats: [], birds: [], ducks: [] }
  if (w.town?.room) return flock
  function cat(u: number, y: number, z: number, size: number) {
    flock.cats.push({ x: u, y, z, size, awake: Math.hypot(u - x, y - w.y) < 66 })
  }
  function brood(x: number, y: number, z: number, size: number, radius: number) {
    const angle = t * 0.19
    for (let n = 0; n < 4; n++) {
      const a = angle - n * 0.51
      const r = radius + (n % 2 ? 4 : 0)
      const dx = r * Math.sin(a),
        dy = r * 0.53 * Math.cos(a)
      flock.ducks.push({
        x: x + dx,
        y: y + dy,
        z,
        size: size * (n === 0 ? 1 : 0.62),
        angle: Math.atan2(Math.cos(a), -0.53 * Math.sin(a)),
        mother: n === 0,
      })
    }
  }
  // Sparrows leave a bank in quick succession and swoop back to it.
  function sparrows(x: number, y: number, z: number, r: number) {
    if (wet || w.tick > 780 * minute) return
    for (let i = 0; i < 3; i++) {
      const a = ((t + (2 - i) * 0.39) % 24) / 24
      const flight = a < 0.4 ? 0 : (a - 0.4) / 0.6
      const wing = flight > 0 ? Math.sin(t * 12 + i) * 0.72 : 0.15
      const lift = flight > 0 ? Math.sin(flight * Math.PI) : 0
      const u = x + (i * 13 + Math.sin(flight * TAU) * 107) * r
      const v = y + (Math.sin(i * 3.74) * 6 + lift * 70) * r
      const h = z + (3.1 + lift * 111) * r
      flock.birds.push({ x: u, y: v, z: h, size: r, wing, ground: z, flying: flight > 0 })
    }
  }
  if (here === 'town') {
    if (wet) cat(293, 486, 0, 0.98)
    else cat(698, 481, 12, 1.09)
    cat(1124, 926, 0, 0.96)
    sparrows(595, 585, 0, 0.92)
    sparrows(802, 257, 0, 0.88)
    brood(261, 697, 0, 0.92, 53)
    const fed = w.town?.pastimes.ducks?.day === w.day && w.town.pastimes.ducks.choice === 0
    if (fed) brood(1196, 803, 0, 1, 32)
    else brood(1302, 759, 0, 1, 63)
  } else if (here === 'courtyard') {
    cat(821, 447, 0, 1.48)
    sparrows(542, 335, 1, 1.12)
    brood(674, 37, -10, 1.41, 45)
  } else if (here === 'market') {
    cat(243, 239, 22, 1.37)
    sparrows(458, 362, 0, 1.17)
    brood(637, 469, -10, 1.32, 54)
  } else {
    cat(253, 196, 0, 1.18)
    sparrows(397, 298, 0, 1.15)
    brood(711, 476, -10, 1.48, 53)
  }
  return flock
}
