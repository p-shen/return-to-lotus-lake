import type Phaser from 'phaser'
import { methods, minute } from '../content'
import type { World } from '../sim/model'
import { nearby, inTown } from '../sim/map'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
export function light(tick: number) {
  const mins = tick / minute
  return {
    gold: 0.12 * clamp(1 - mins / 110) + 0.22 * clamp(1 - Math.abs(mins - 720) / 106),
    night: 0.52 * clamp((mins - 693) / 112),
  }
}
export function effects(w: World, reduced: boolean) {
  return {
    phase: reduced ? 0 : w.tick / 20,
    steam: w.jobs.map((j) => methods[j.method].station),
  }
}

const pots = {
  Steamer: [224, 194],
  Oven: [168, 205],
  Kettle: [206, 239],
  Fryer: [309, 242],
  'Assembly bench': [271, 233],
} as const
const lanterns = [
  [122, 172],
  [353, 165],
  [166, 219],
]
const markers = {
  counter: [348, 304],
  bench: [638, 172],
  garden: [722, 275],
  supplier: [138, 399],
  bindery: [1150, 214],
  allotment: [1696, 215],
  landing: [1163, 345],
  bridge: [1440, 337],
  bank: [1664, 349],
} as const
// Only tick-driven decorative effects. The painted scene and its characters keep
// their original proportions while changing light falls over the entire courtyard.
export function atmosphere(scene: Phaser.Scene) {
  const ripples = scene.add.graphics().setDepth(1)
  const smoke = scene.add.graphics().setDepth(297)
  const wash = scene.add.graphics().setDepth(505)
  const focus = scene.add.graphics().setDepth(510)
  let priorTick = -1,
    priorPanel = '',
    priorMotion = false,
    priorJobs: World['jobs'] | undefined
  return (w: World, reduced: boolean) => {
    if (
      w.tick === priorTick &&
      priorPanel === w.panel &&
      priorMotion === reduced &&
      priorJobs === w.jobs
    )
      return
    priorTick = w.tick
    priorPanel = w.panel
    priorMotion = reduced
    priorJobs = w.jobs
    const { phase, steam } = effects(w, reduced)
    const sky = light(w.tick)
    const canal = inTown(w)
    const offset = canal ? 960 : 0
    wash.setPosition(offset, 0)
    ripples.setPosition(offset, 0)
    wash.clear()
    if (sky.gold > 0) wash.fillStyle(0xffab46, sky.gold).fillRect(0, 0, 960, 540)
    if (sky.night > 0) {
      wash.fillStyle(0x101b46, sky.night).fillRect(0, 0, 960, 540)
      for (const [x, y] of canal
        ? [
            [111, 104],
            [369, 102],
          ]
        : lanterns) {
        for (let r = 58; r > 6; r -= 8) {
          wash.fillStyle(0xffb334, 0.16 * sky.night).fillCircle(x, y, r)
        }
        wash.fillStyle(0xffce6c, sky.night * 0.42).fillEllipse(x, y, 17, 21)
      }
      for (let i = 0; i < 14; i++) {
        const x = 404 + ((i * 127) % 485) + 5 * Math.cos(phase + i)
        const y = 283 + ((i * 79) % 205) + 4 * Math.sin(0.54 * phase + i * 0.8)
        const a = sky.night * (0.8 + 0.6 * Math.sin(phase * 1.4 + i))
        wash.fillStyle(0xffca51, a * 0.3).fillCircle(x, y, 3.3)
        wash.fillStyle(0xfffcb0, a).fillCircle(x, y, 1.3)
      }
    }
    ripples.clear()
    for (let i = 0; i < 36; i++) {
      const x = 423 + ((i * 109) % 455)
      const y = (canal ? 378 : 18) + ((i * 283) % 92)
      if (canal && (x < 580 || x > 725)) continue
      if ((x > 730 && x < 837 && y > 56) || (x < 529 && y > 55)) continue
      const b = (1 + Math.cos(phase * 1.47 + i * 7)) * 0.5
      const s = x + Math.sin(i + phase * 0.6) * 4
      ripples.lineStyle(1.1, 0xfff9c6, 0.14 + b * 0.62).lineBetween(s, y, s + 2 + 10 * b, y)
    }
    smoke.clear()
    for (const station of steam) {
      const [x, y] = pots[station]
      for (let i = 0; i < 9; i++) {
        const u = (phase * 0.46 + i / 9) % 1
        const a = x + Math.sin(i * 66) * 6 + u * (Math.cos(u * 5 - phase * 0.8) * 6 - 5)
        const b = y - u * 34
        smoke.fillStyle(0xfffbe0, 0.37 * (1 - u)).fillEllipse(a, b, 3 + u * 8, 6 + u * 6)
      }
    }
    focus.clear()
    const site = nearby(w)
    if (!w.panel && site) {
      const [x, y] = markers[site.id]
      const h = y + 2 * Math.sin(phase * 2.1)
      focus
        .fillStyle(0x2c422e, 0.85)
        .fillCircle(x, h - 8, 8)
        .lineStyle(1.1, 0xffedab, 0.96)
        .strokeCircle(x, h - 8, 8)
        .fillStyle(0xffedab)
        .fillTriangle(x - 4, h - 10, x + 4, h - 10, x, h - 5)
    }
  }
}
