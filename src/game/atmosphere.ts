import type Phaser from 'phaser'
import { technique } from '../sim/equipment'
import { minute } from '../content'
import type { World } from '../sim/model'
import { calendar } from '../sim/calendar'
import { nearby, atMarket, inTown } from '../sim/map'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
export function light(tick: number) {
  const mins = tick / minute
  return {
    gold: 0.12 * clamp(1 - mins / 110) + 0.22 * clamp(1 - Math.abs(mins - 720) / 106),
    night: 0.52 * clamp((mins - 693) / 112),
  }
}
export function effects(w: World, reduced: boolean) {
  const { season, rain, snow } = calendar(w)
  return {
    weather: rain ? 'rain' : snow ? 'snow' : 'clear',
    fireflies: season === 'summer' && !rain,
    season,
    phase: reduced ? 0 : w.tick / 20,
    steam: w.jobs.map((j) => technique(j).station).filter((s) => s !== 'Packing bench'),
  }
}

const pots = {
  Skillet: [148, 214],
  Steamer: [224, 194],
  Oven: [168, 205],
  'Espresso machine': [280, 230],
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
  terrace: [675, 318],
  garden: [722, 275],
  supplier: [138, 399],
  bindery: [1150, 214],
  allotment: [1696, 215],
  landing: [1163, 345],
  bridge: [1440, 302],
  bank: [1664, 349],
  joinery: [2105, 246],
  noodleHouse: [2430, 246],
  roastery: [2757, 246],
  quay: [2142, 392],
} as const
// Only tick-driven decorative effects. The painted scene and its characters keep
// their original proportions while changing light falls over the entire courtyard.
export function atmosphere(scene: Phaser.Scene) {
  const ripples = scene.add.graphics().setDepth(1)
  const smoke = scene.add.graphics().setDepth(297)
  const wash = scene.add.graphics().setDepth(505)
  const focus = scene.add.graphics().setDepth(510)
  let previous: World | undefined,
    priorMotion = false
  return (w: World, reduced: boolean) => {
    // Walking still changes the nearest site after the clock stops for the night.
    if (previous === w && priorMotion === reduced) return
    previous = w
    priorMotion = reduced
    const { phase, steam, season, weather, fireflies } = effects(w, reduced)
    const sky = light(w.tick)
    const canal = inTown(w)
    const market = atMarket(w)
    const offset = market ? 1920 : canal ? 960 : 0
    wash.setPosition(offset, 0)
    ripples.setPosition(offset, 0)
    wash.clear()
    if (sky.gold > 0) wash.fillStyle(0xffab46, sky.gold).fillRect(0, 0, 960, 540)
    if (sky.night > 0) {
      wash.fillStyle(0x101b46, sky.night).fillRect(0, 0, 960, 540)
      for (const [x, y] of market
        ? [
            [385, 115],
            [605, 115],
          ]
        : canal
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
      if (fireflies)
        for (let i = 0; i < 14; i++) {
          const x = 404 + ((i * 127) % 485) + 5 * Math.cos(phase + i)
          const y = 283 + ((i * 79) % 205) + 4 * Math.sin(0.54 * phase + i * 0.8)
          const a = sky.night * (0.8 + 0.6 * Math.sin(phase * 1.4 + i))
          wash.fillStyle(0xffca51, a * 0.3).fillCircle(x, y, 3.3)
          wash.fillStyle(0xfffcb0, a).fillCircle(x, y, 1.3)
        }
    }
    if (weather === 'rain') {
      wash.fillStyle(0x37576c, 0.19).fillRect(0, 0, 960, 540)
      for (let i = 0; i < 155; i++) {
        const speed = 200 + (i % 5) * 38
        const y = ((i * 211 + speed * phase) % 548) - 8
        const x = 6 + ((i * 759 + 960 - y * 0.16) % 960)
        wash.lineStyle(0.9, 0xf4ffff, 0.26 + (i % 3) * 0.08).lineBetween(x, y, x - 1.4, y + 7)
      }
    } else if (weather === 'snow' || season === 'autumn' || season === 'spring') {
      const snow = weather === 'snow'
      for (let i = 0; i < (snow ? 92 : 20); i++) {
        const y = (i * 1127 + (16 + (i % 6) * 6) * phase) % 546
        const angle = i * 27 + phase * (1 + (i % 3)) * 0.65
        const x = (12 + i * 733 + 13 * Math.cos(angle)) % 960
        wash
          .fillStyle(
            snow ? 0xffffff : season === 'autumn' ? 0xd77422 : 0xffdfdc,
            snow ? 0.88 : 0.69,
          )
          .fillEllipse(x, y, snow ? 2.6 : 4.8, snow ? 2.6 : 1.2 + 2 * Math.abs(Math.sin(angle)))
      }
    }
    ripples.clear()
    for (let i = 0; i < 36; i++) {
      const x = 423 + ((i * 109) % 455)
      const y = (market ? 444 : canal ? 378 : 18) + ((i * 283) % 92)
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
    if (!w.panel && site && site.id in markers) {
      const [x, y] = markers[site.id as keyof typeof markers]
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
