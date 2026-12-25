import { calendar } from '../../sim/calendar'
import type { World } from '../../sim/model'
import type { Brush } from './brush'
import { townBuildings, townTrees } from '../../sim/terrain'
import type { district } from '../../sim/map'
import { minute } from '../../content'

export type Here = ReturnType<typeof district>
const places = {
  town: townBuildings,
  courtyard: [['counter', 189, 138, 343, 185, 213]],
  market: [
    ['joinery', 162, 147, 269, 157, 168.84],
    ['noodleHouse', 489, 142, 236, 163, 224],
    ['roastery', 802, 146, 253, 155, 209],
  ],
  canal: [['bindery', 220, 110, 322, 145, 200]],
} as const
const trees = {
  town: townTrees,
  courtyard: [
    [550, 125, 142],
    [914, 97, 146],
    [896, 456, 128],
  ],
  canal: [
    [488, 103, 180],
    [869, 101, 151],
  ],
  market: [
    [327, 163, 131],
    [644, 163, 131],
  ],
}
const puddles = {
  town: [
    [731, 505],
    [598, 513],
    [760, 398],
    [420, 417],
    [850, 571],
    [1043, 557],
    [665, 327],
    [1239, 472],
    [323, 232],
    [685, 244],
    [780, 866],
    [1183, 895],
    [274, 585],
    [589, 395],
  ],
  courtyard: [
    [587, 291],
    [633, 236],
    [367, 392],
    [752, 414],
    [454, 260],
    [533, 427],
  ],
  market: [
    [122, 315],
    [406, 346],
    [360, 294],
    [564, 318],
    [799, 336],
  ],
  canal: [
    [188, 272],
    [401, 298],
    [337, 252],
    [586, 257],
    [774, 248],
    [683, 312],
  ],
}
const fraction = (i: number) => i - Math.floor(i)
export const buildings = (here: Here) => places[here]
export function seasonWeather(b: Brush, w: World, here: Here, t: number, reduced: boolean) {
  const { rain, snow, season } = calendar(w)
  const wide = here === 'town',
    scale = wide ? 1 : 1.4
  const floor = wide ? 0 : 0.2
  // Seasonal details travel with the local wind rather than with the camera.
  if (
    season === 'spring' ||
    season === 'autumn' ||
    (season === 'summer' && w.tick >= 700 * minute && !rain)
  ) {
    const firefly = season === 'summer'
    for (const [x, y, height] of trees[here]) {
      for (let k = 0; k < 5; k++) {
        const phase = k * 2.49 + x
        if (firefly) {
          const glow = 2 + Math.sin(phase + t * 2)
          const u = x + Math.sin(t * 0.57 + phase) * 41,
            v = y + Math.cos(phase + t * 0.38) * 34,
            h = 17 + Math.sin(phase + t * 1.03) * 7
          b.light(0xffee55, u, v, h, glow, glow)
          b.glow(0xffd946, u, v, h, glow * 5, glow * 5, 1, 0, -0.86)
        } else {
          const p = fraction(t * 0.26 + phase)
          const u = x + Math.sin(phase + t * 1.7) * 14 + height * p * 0.36
          const v = y + Math.cos(phase) * height * 0.25
          const h = height * (1 - p)
          b.orb(
            season === 'spring' ? 0xffd3cf : 0xd26517,
            u,
            v,
            h,
            4.71 * scale,
            0.95,
            2.73 * scale,
            phase + t,
            Math.cos(phase + t * 3),
          )
        }
      }
    }
  }
  if (!rain && !snow) return
  const width = wide ? 1536 : 1050,
    height = wide ? 1184 : 746
  const count = wide ? 660 : 300
  for (let i = 0; i < (reduced ? count * 0.33 : count); i++) {
    const p = fraction(i * 0.41953 + t * (snow ? 0.28 : 1.91))
    const x = fraction(i * 0.6180339) * width + (snow ? Math.sin(t + i) * 13 : p * 42) - 36
    const y = fraction(i * 0.187164) * height
    const z = 220 * (1 - p)
    if (snow) b.snow(0xfffdfa, x, y, z, 2 + (i % 3), 2 + (i % 3))
    else b.rain(0xe9fbff, x, y, z, 0.92 * scale, 13 * scale, 1, 0, 0, 0.184)
  }
  if (!rain) return
  for (const [x, y] of puddles[here]) {
    const p = fraction(x * 0.73 + t * 1.18)
    b.haze(0x608da2, x, y, floor + 0.21, 39 * scale, 0.12, 13 * scale, 0.16)
    b.haze(0x6f9daa, x - 4, y - 2, floor + 0.24, 24 * scale, 0.14, 18 * scale, 0.16)
    b.rain(0xe9fbff, x - 8, y - 3, floor + 0.4, 10 * scale, 0.15, 1.13)
    b.ring(0xe6fbfc, x + 6, y, floor + 0.4, 2 + p * 12, 2 + p * 12, 1, 0, -Math.PI / 2)
  }
  for (const [, x, y, width, depth, h] of places[here]) {
    const front = y + depth * 0.62
    for (const side of [-1, 1]) {
      const u = x + width * 0.44 * side
      const p = fraction(t * 1.98 + u * 0.33)
      b.rain(0xdcf8ff, u, front, (1 - p) * h * 0.55, 1.19 * scale, 5 * scale, 1.2)
      b.ring(0xe0edec, u, front, 1.2, 4 + p * 9, 4 + p * 9, 1, 0, -Math.PI / 2)
    }
  }
}
