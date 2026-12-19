import * as T from 'three'
import { calendar, type Season } from '../sim/calendar'
import { townGrowth } from '../sim/pastimes'
import { flowers, cloth, foliage } from './architecture/seasonal'
import { growthSpots, type GrowthKey } from './architecture/plan'
import {
  type Studio,
  studio,
  oak,
  wood,
  cream,
  red,
  teal,
  indigo,
  deep,
  dark,
  jade,
  gold,
} from './architecture/form'
import type { Decorate } from './kit'

export { growthSpots }

function wheel({ b, c }: Studio, x: number, y: number, z: number, r: number, col: number) {
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8
    b(col, x + Math.sin(a) * r, y + Math.cos(a) * r, z, 0.405 * r, 1.4, 1.74, 0, 0, -a)
    if (k < 6) b(cream, x, y, z, r * 1.946, 0.481, 0.495, 0, 0, k * 0.5236)
  }
  c(dark, x, y, z, r * 0.418, 2.81, r * 0.418, Math.PI / 2)
}

// After a visit the same work surfaces gain an awning, lights and trade
// goods. Their bases remain solid from day one, even on a rainy market day.
function growth(key: GrowthKey, season: Season) {
  const art = studio()
  const { b, c, o, j, sign, lantern } = art
  const X = key === 'music' ? 28 : 21
  if (key !== 'tea') {
    for (const s of [-1, 1]) {
      b(wood, X * s, 23, -7, 2.23, 40, 2.32)
      b(gold, X * s, 37, -7, 2.82, 2.23, 2.82)
      b(oak, X * s, 40, -2, 2.31, 2.5, 16)
    }
  }
  switch (key) {
    case 'books':
      b(indigo, 0, 42, -3, 51, 3, 16, 0.136)
      for (let k = -3; k <= 3; k++) b(teal, k * 7, 40.043, 5.17, 6.97, 4.2, 0.72)
      sign('书', 0, 40, 5.582, 9.851, 8.5, indigo)
      for (let k = -2; k <= 2; k++) {
        art.at(k * 8.2, 14.5, 1.7, 0, () => {
          for (let n = 0; n < 3 + (k % 2); n++) {
            const y = 1.893 * n
            b(cream, 0, y + 0.764, 0, 7.284, 1.431, 8.293, 0, k * 0.054)
            b(n % 2 ? teal : red, 0, y + 1.64, 0, 7.357, 0.535, 8.548, 0, k * 0.054)
          }
        })
      }
      for (let k = -4; k <= 4; k++) {
        b(k % 2 ? gold : cream, k * 4.1, 25.787, -6, 3.24, 18, 5.27)
        b(k % 2 ? teal : indigo, k * 4.1, 31.874, -3.312, 3.28, 2.66, 0.59)
      }
      break
    case 'music':
      b(wood, 0, 39.73, -6.98, 61.51, 3.41, 3.012)
      for (let k = -3; k <= 3; k++)
        b(k % 2 ? red : 0xaf333c, k * 7.273, 28.72, -8.59, 7.405, 22, 1.44)
      for (let s of [-1, 1]) {
        lantern(26 * s, 31.1, 4.116, gold, 9.32)
        c(oak, s * 19.3, 11.94, 0.436, 11.585, 15.595)
        c(red, s * 19.3, 14.644, 0.436, 11.916, 5.699)
        c(cream, s * 19.3, 20, 0.436, 12.18, 1.314)
      }
      b(dark, 0, 14.3, 4.7, 22.77, 4.94, 7.72)
      for (const s of [-1, 1]) b(wood, s * 8.13, 9.286, 4.7, 2.32, 9.4, 5.916)
      for (let k = -2; k <= 2; k++) b(gold, 0, 16.846, 4.7 + k * 1.246, 21.42, 0.278, 0.243)
      break
    case 'tea':
      // The parasol has a cantilever over the two seats. Its stem stays on the
      // rear edge of the existing tea table and leaves the route to the door open.
      c(wood, 0, 22, -11, 2.65, 42)
      b(wood, 0, 42, -4.5, 2.65, 2.45, 14)
      c(gold, 0, 51.1, 1, 4.9, 3.6)
      break
    case 'market': {
      const dye = cloth[season]
      for (let k = -4; k <= 4; k++) {
        const col = k % 2 ? cream : dye
        b(col, k * 5.927, 41.552, -3, 5.95, 2.162, 17.331, 0.186)
        o(col, k * 5.927, 38.972, 5.52, 5.926, 6.184, 1.263)
      }
      for (let k = -1; k <= 1; k++) {
        const x = k * 13.08
        c(wood, x, 16.23, 1.05, 12.595, 3.371)
        c(oak, x, 18.272, 1.05, 12.88, 1.379)
        if (season === 'winter') {
          for (let n = -1; n <= 1; n++)
            c(cream, x + 2.841 * n, 20, 1.08, 6.221, 2.186, 6.221, 0, 0, 1.144)
        } else if (season === 'summer') {
          j(teal, x, 19.554, 1.054, 10.466, 3.712)
          for (let n = 0; n < 12; n++)
            o(
              n % 2 ? cream : 0xf3df70,
              x + 3.49 * Math.sin(n * 2.4),
              21.735 + (n % 2),
              1.06 + 3.49 * Math.cos(n * 2.4),
              2.087,
              2.092,
            )
        } else
          for (let n = 0; n < 4; n++)
            c(
              season === 'autumn' ? 0xf89b2a : 0xa9d656,
              x + 2.679 * (n % 2 ? 1 : -1),
              20,
              1 + 2.65 * (n < 2 ? 1 : -1),
              5.045,
              3.396,
            )
      }
      lantern(-20.871, 31.77, 7.8, red, 8.19)
      break
    }
  }
  const model = art.finish()
  if (key === 'tea') {
    const canopy = new T.ConeGeometry(30, 11, 16, 1, true).toNonIndexed()
    const panels = new T.BufferAttribute(new Float32Array(canopy.attributes.position.count * 3), 3)
    const dye = new T.Color()
    for (let k = 0; k < panels.count; k++) {
      dye.setHex(Math.floor(k / 3) % 2 ? cloth[season] : cream)
      panels.setXYZ(k, dye.r, dye.g, dye.b)
    }
    canopy.setAttribute('color', panels)
    canopy.computeVertexNormals()
    const shade = new T.Mesh(
      canopy,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    )
    shade.position.set(0, 45.5, 1)
    shade.castShadow = true
    model.add(shade)
  }
  const { site, x, y } = growthSpots[key]
  model.userData.site = site
  model.position.set(x, 0, y)
  return model
}
export function paintGrowth(unlocked: Partial<Record<GrowthKey, boolean>>, season: Season) {
  const group = new T.Group()
  for (const key of Object.keys(growthSpots) as GrowthKey[])
    if (unlocked[key]) group.add(growth(key, season))
  return group
}

function furniture(art: Studio) {
  const { b } = art
  // Before the cart opens it is parked beneath the camphor. Beside the
  // bindery an empty bench awaits the first books.
  for (const key of ['books', 'market', 'music'] as const) {
    const { x, y } = growthSpots[key]
    art.at(x, 0, y, 0, () => {
      if (key === 'music') {
        b(wood, 0, 2, 0, 63, 4, 25)
        for (let j = 0; j < 6; j++)
          b(j % 2 ? oak : 0xda9657, 0, 4.58, (j - 2.5) * 4.16, 63, 1, 4.018)
        return
      }
      for (const s of [-1, 1]) {
        b(wood, s * 19, 6, 0, 3, 12, 14)
        if (key === 'market') wheel(art, s * 16.81, 5.429, 9.4, 5.2, dark)
      }
      b(wood, 0, 9, 0, 44, 7.4, 16)
      b(oak, 0, 13.377, 0, 48, 2.133, 19)
      if (key === 'market') b(gold, 0, 11, 8.51, 44, 1.19, 1.041)
    })
  }
}

function homes(art: Studio, season: Season) {
  const { b, c, j, o, l } = art
  // A delivery bicycle rests against the boatwright's planter.
  art.at(839, 0, 927, 0, () => {
    b(wood, 0, 3, -7.87, 51, 6, 11)
    for (let k = -5; k <= 5; k++) {
      l(foliage[season], k * 4.5, 7, -7.7, 8.497, 6.8, 7.86)
      o(k % 2 ? flowers[season] : cream, k * 4.5, 10, -7.7, 4.12, 3.67, 4.52)
    }
    for (const s of [-1, 1]) {
      wheel(art, s * 11, 7.57, 5.41, 6.964, deep)
      b(teal, s * 5.45, 8.105, 5.65, 13.14, 1.52, 1.52, 0, 0, s * 0.514)
    }
    b(teal, -2.766, 10.42, 5.41, 14.051, 1.465, 1.211, 0, 0, 0.358)
    b(teal, -2.136, 11.748, 5.41, 1.46, 13.924, 1.717, 0, 0, 0.314)
    b(wood, -4.155, 18.713, 5.41, 6.747, 2.166, 3.811)
    b(dark, 10.059, 15.229, 5.41, 1.223, 17, 1.221, 0, 0, 0.18)
    b(wood, 6.416, 23.312, 5.41, 5.959, 1.844, 2.064)
    j(oak, 14.09, 17.867, 5.41, 9.456, 7.103, 8.916)
    for (let k = 0; k < 3; k++) b(gold, 14.09, 15.855 + k * 2.152, 9.249, 7.966, 0.784, 0.794)
  })
  art.at(215, 0, 938, 0, () => {
    b(wood, 0, 2, 0, 49, 4, 28)
    b(season === 'winter' ? 0xe4eedf : 0x73503a, 0, 4, 0, 46, 1, 25)
    for (const s of [-1, 1])
      for (let k = -2; k <= 2; k++) {
        const x = k * 8.684,
          z = s * 6.582
        for (const d of [-1, 1])
          l(foliage[season], x + d * 1.405, 7, z, 5.4, 9.604, 6, 0, 0, -d * 0.383)
        o(flowers[season], x, 8, z, 5.359, 5.952, 5.356)
      }
    // Reused bamboo frames line the kitchen garden.
    for (const s of [-1, 1]) c(wood, s * 22, 11.97, -10, 1.256, 24)
    b(oak, 0, 22.229, -10, 47, 1.297, 1.486)
    for (let k = -3; k <= 3; k++) b(cream, k * 6.216, 15.245, -10, 0.452, 14, 0.454)
  })
  art.at(494, 0, 934, 0, () => {
    for (const s of [-1, 1]) c(wood, 21 * s, 16, -6, 2.424, 32)
    b(dark, 0, 30.21, -6, 42, 0.715, 0.698)
    b(wood, 0, 1.069, 4, 45, 2, 18)
    j(oak, -11.3, 6.926, 3.44, 14.072, 10.469)
    c(cream, -11.3, 11.677, 3.44, 14.349, 1.52)
    o(indigo, -10.915, 13.158, 3.183, 10.611, 5.76, 9.928)
    for (let x of [6.933, 12.905]) o(red, x, 3.549, 6.3, 4.367, 3.817, 8.127)
  })
}
function washing(season: Season) {
  const a = studio()
  const { b } = a
  for (let k = 0; k < 3; k++) {
    const x = (k - 1) * 12.282,
      col = [indigo, cream, cloth[season]][k]
    b(col, x, -7.206, 0, 9.5, 14, 0.884)
    for (const side of [-1, 1]) {
      b(oak, x + side * 3.195, 0, 0.38, 0.83, 2.818, 1.116)
      if (k !== 1) b(col, x + side * 5.25, -3.057, 0, 2.316, 5.325, 0.928)
    }
    b(k === 1 ? teal : cream, x, -12.35, 0.492, 9.523, 0.934, 0.258)
  }
  const model = a.finish()
  model.position.set(494, 30.21, 928)
  model.userData.laundry = true
  return model
}

function corners(a: Studio, season: Season) {
  const { b, c, o, l, j } = a
  // These are low, walkable blossoms around an old stepping stone.
  for (let k = 0; k < 36; k++) {
    const angle = k * 2.399,
      r = 25 + 17 * Math.sin(k * 1.8) ** 2
    const x = 582 + r * Math.sin(angle),
      z = 247 + r * Math.cos(angle)
    if (z > 249 && x > 570 && x < 594) continue
    l(foliage[season], x, 2.5, z, 11, 6, 11)
    for (let i = 0; i < 4; i++)
      o(
        flowers[season],
        x + 2.48 * Math.sin(i * 1.571),
        5.68,
        z + 2.48 * Math.cos(i * 1.571),
        4.319,
        2.119,
      )
    o(gold, x, 6.141, z, 2.733, 2.994)
  }
  for (let k = -1; k <= 1; k++) c(0xe8d6b7, 582 + 2.8 * k, 0.43, 248 + 12 * k, 15, 0.871, 9.335)
  // High ground and a bronze chime just west of the potter.
  c(wood, 982, 22, 43, 4.22, 45)
  b(oak, 995, 44, 43, 34, 3.23, 3.49)
  b(teal, 995, 46, 43, 36, 2.21, 7.117)
  for (let k = 0; k < 3; k++) {
    c(dark, 992 + k * 7, 38 - k, 43, 0.736, 10 + 2 * k)
    j(gold, 992 + k * 7, 30 - k * 2, 43, 5.27, 6.729, 5.217, Math.PI)
    b(red, 992 + k * 7, 21 - k * 2, 43, 2.219, 10.817, 1.11)
  }
  // A white egret among reed beds on the water side of the southern bank.
  for (let k = 0; k < 21; k++) {
    const x = 542 + 2.57 * k,
      z = 836 + 4.31 * Math.sin(k * 2.391)
    c(
      k % 2 ? jade : foliage[season],
      x,
      6,
      z,
      1.143,
      19 + (k % 5),
      1.14,
      0.08,
      0.18,
      Math.sin(k * 0.995) * 0.28,
    )
    if (k % 4 === 0) o(oak, x, 15, z, 2.735, 7.28, 2.741)
  }
  for (const s of [-1, 1]) c(dark, 568 + s * 1.75, 3, 834, 0.866, 14)
  o(0xfffaf0, 568, 12, 834, 17, 7.49, 7.33)
  o(0xe4e7d5, 570, 13, 836, 11, 5.399, 5.011)
  c(cream, 562, 17, 834, 3.14, 12, 3.24, 0, 0, 0.32)
  o(0xfffaf0, 560, 23, 834, 6.874, 5.149)
  o(dark, 559, 24, 836, 1.27, 1.26)
  o(gold, 554, 22.39, 834, 10.313, 1.879, 1.916)
}

export const neighborhood: Decorate = (kit, w) => {
  const { season } = calendar(w)
  const a = studio()
  furniture(a)
  corners(a, season)
  homes(a, season)
  kit.group.add(a.finish(), washing(season))
  if (!kit.backdrop) {
    const improvements = paintGrowth(townGrowth(w), season)
    kit.group.add(...improvements.children.slice())
  }
}
