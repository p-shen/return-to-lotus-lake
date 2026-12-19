import type { Address } from '../../sim/streets'
import { type Studio, wood, oak, dark, cream, gold, teal, deep, red, pink, indigo } from './form'
import { props } from './props'
import { diningTables } from './plan'
import { familyRoom, trade, school, boatyard, teaRoom } from './furnishings'

export function cutaway(a: Studio, site: Address) {
  const { b, c, o, j, at, lantern, rand } = a
  const { rack, workbench, counter, clothRolls, tools, logs, stool } = props(a)
  if (site === 'tailor') {
    rack(-1.46, -2.91, 0.24)
    rack(1.52, -2.91, 0.24)
    b(indigo, 0, 0.249, -0.35, 2.96, 0.021, 2.74)
    for (let a of [-1, 1])
      for (let n = 0; n < 2; n++) b(cream, a * (1.24 + 0.1 * n), 0.264, -0.35, 0.04, 0.014, 2.68)
    workbench(0.32, 0.24, -1.38, 2.32)
    b(pink, 0.46, 1.195, -1.34, 1.55, 0.034, 0.58)
    b(pink, 0.46, 0.98, -0.899, 1.55, 0.457, 0.053)
    for (let k = 0; k < 5; k++)
      b(cream, 0.46 + 0.25 * (k - 2), 0.945, -0.865, 0.098, 0.098, 0.032, 0, 0, 0.785)
    b(deep, -0.15, 1.366, -1.43, 0.19, 0.37, 0.299)
    b(deep, 0.02, 1.546, -1.43, 0.53, 0.16, 0.19)
    b(dark, 0.241, 1.45, -1.43, 0.053, 0.28, 0.074)

    at(-2.53, 0, -0.4, 1.57, () => {
      counter(0, 0, 0.24, 2.9)
      clothRolls(-0.566, 1.22, 0, true)
      clothRolls(0.76, 1.22, 0)
    })
    for (const z of [-1.46, 0.38]) {
      c(wood, 2.384, 0.32, z, 0.589, 0.064)
      c(wood, 2.384, 1.033, z, 0.076, 1.39)
      j(z < 0 ? indigo : pink, 2.384, 1.133, z, 0.48, 0.629, 0.81, Math.PI)
      o(z < 0 ? indigo : pink, 2.384, 1.58, z, 0.72, 0.538, 0.393)
      c(gold, 2.384, 1.871, z, 0.18, 0.128)
      c(cream, 2.384, 1.363, z, 0.516, 0.072, 0.676)
    }
    lantern(-2.66, 2.26, -2.65, gold)
    lantern(2.66, 2.26, -2.65, gold)
    return
  }
  if (site === 'joinery') {
    tools(-2.03, 1.96, -3.35)
    tools(1.93, 1.96, -3.35)
    logs(-2.1, 0.25, -2.54, 3.18)
    logs(2.18, 0.25, -2.54, 3.04)
    workbench(-1.19, 0.245, -0.496, 3.89)

    b(cream, -1.37, 1.211, -0.432, 2.53, 0.109, 0.394, 0, 0.074)
    b(dark, -1.42, 1.44, -0.427, 0.106, 0.495, 0.137, 0, 0, -0.57)
    b(deep, -1.31, 1.637, -0.427, 0.457, 0.192, 0.212, 0, 0.175, -0.48)
    for (let k = 0; k < 5; k++)
      b(
        k % 2 ? oak : 0xf5bf78,
        3.05 + (k % 2) * 0.31,
        1.36,
        -1.86 + k * 0.48,
        0.18,
        2.326 + 0.104 * k,
        0.403,
        0,
        0,
        -0.4,
      )
    for (let k = 0; k < 25; k++) {
      const a = rand()
      b(cream, -2.48 + rand() * 2.6, 0.265, 0.245 + rand() * 0.74, 0.039, 0.014, 0.16, 0, a * 3.14)
    }
    stool(1.874, -0.89, 0.25, oak)
    stool(2.468, -0.253, 0.25, oak)
    return
  }

  trade(a, site)
}

const titles: Partial<Record<Address, string>> = {
  noodleHouse: '牛 肉 粉',
  brewer: '梨 花 酿',
  school: '小 学',
  landing: '船 厂',
  counter: '早 点',
  teaIsle: '茶 舍',
  nets: '渔 家',
  cottage: '水 居',
  boatHome: '湖 畔 居',
  binderHome: '书 香 居',
}
export function dedicated(a: Studio, site: Address) {
  const { b, c, o, j, at, sign, windowPane, plant, lantern, rand } = a
  const { mill, jar, pear, counter, bowl, stool } = props(a)
  const brew = site === 'brewer'
  b(wood, 0, -0.344, 0, 12.13, 0.696, 8.96)
  b(oak, 0, -0.176, 0, 12.214, 0.086, 9.04)
  for (let k = 0; k < 22; k++)
    for (let m = 0; m < 3; m++)
      b(
        [0xe09c5b, 0xd9904f, 0xe4a667, 0xd78a4f][Math.floor(rand() * 4)],
        (m - 1) * 4,
        0.02,
        (k - 10.5) * 0.4,
        3.985,
        0.082,
        0.385,
      )
  b(cream, 0, 1.796, -4.375, 12, 3.6, 0.174)
  for (let s of [-1, 1]) {
    b(cream, s * 5.92, 1.277, 0, 0.197, 2.54, 8.86)
    b(wood, s * 5.92, 2.564, 0, 0.271, 0.184, 8.965)
    b(wood, s * 5.813, 0.525, 0, 0.126, 1.008, 8.831)
    for (let m = 0; m < 4; m++) b(wood, s * 5.9, 1.346, 4.31 - m * 2.875, 0.246, 2.737, 0.244)
    at(5.83 * s, 0, 0, -s * 1.571, () => {
      for (let m of [-1, 1]) windowPane(m * 1.45, 1.707, 0, 2.248, 1.043)
    })
    b(wood, s * 3.52, 0.347, 4.358, 4.965, 0.691, 0.164)
    b(oak, s * 3.52, 0.722, 4.358, 4.941, 0.079, 0.219)
    for (let x of [1.151, 5.904]) b(wood, x * s, 0.527, 4.334, 0.238, 1.02, 0.238)
    lantern(4.7 * s, 2.73, -3.54, red, 1.26)
    lantern(1.65 * s, 2.73, -3.54, gold, 1.07)
    windowPane(3.23 * s, 2.052, -4.233, 3.148, 1.598)
    plant(s * 5.05, 0.076, 3.46, 0.86)
  }
  b(dark, 0, 3.597, -4.34, 12.144, 0.232, 0.298)
  for (let k = -3; k <= 3; k++) b(wood, 1.92 * k, 1.84, -4.267, 0.155, 3.64, 0.269)
  sign(titles[site] ?? '莲 湖', 0, 2.722, -4.053, 2.16, 0.823, brew ? dark : red)
  b(brew ? teal : 0xb53230, 0, 0.066, 3.51, 1.967, 0.023, 1.493)
  for (let s of [-1, 1]) b(cream, 0, 0.083, 3.51 + 0.598 * s, 1.71, 0.012, 0.045)

  if (site === 'school') return school(a)
  if (site === 'landing') return boatyard(a)
  if (site === 'teaIsle' || site === 'counter') return teaRoom(a, site)
  if (!brew && site !== 'noodleHouse') return familyRoom(a, site)
  if (brew) {
    for (let k = 0; k < 5; k++) mill(-4.457 + 2.228 * k, 0.063, -3.048, 1.883)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 2; k++)
        jar(-4.71 + k * 1.369, 0.065, -0.568 + j * 1.364, 1.379, j % 2 ? deep : wood)
    counter(2.501, 0.415, 0.06, 4.187, 1.203, teal)

    pear(3.75, 1.047, 0.425)
    jar(1.224, 1.037, 0.327, 0.748, teal)
    for (let k = 0; k < 4; k++) {
      j(cream, 1.736 + k * 0.381, 1.138, 0.68, 0.264, 0.195)
      c(gold, 1.736 + k * 0.381, 1.234, 0.68, 0.209, 0.038)
    }
    for (let k = 0; k < 3; k++) stool(1.2 + k * 0.91, 1.758, 0.055, teal)
    pear(4.5, 0.065, 1.46)
    pear(4.146, 0.06, 2.369)
  } else if (site === 'noodleHouse') {
    counter(-1.506, -3.599, 0.051, 7.864, 0.9, red)
    for (let k = 0; k < 6; k++) bowl(-4.91 + k * 0.531, 1.039, -3.54, 0.473)
    for (const x of [-0.612, 0.417, 1.433]) {
      c(deep, x, 1.315, -3.563, 0.873, 0.574)
      c(cream, x, 1.607, -3.563, 0.901, 0.066)
      c(oak, x, 1.65, -3.563, 0.811, 0.039)
      for (let k = 0; k < 3; k++)
        o(cream, x + 0.07 * Math.cos(k * 2.7), 1.857 + 0.219 * k, -3.55, 0.176, 0.209, 0.179)
    }
    counter(-1.916, -0.831, 0.063, 7.241, 0.76, 0x9d392e)

    for (let k = 0; k < 4; k++) {
      const x = -4.723 + k * 1.374
      stool(x, 0.159, 0.062)
      bowl(x, 1.043, -0.746, 0.565)
    }
    for (const [x, z] of diningTables) {
      c(wood, x, 0.483, z, 0.408, 0.839)
      c(dark, x, 0.135, z, 1.116, 0.163)
      c(oak, x, 0.936, z, 1.923, 0.143)
      c(0xf2b25e, x, 1.011, z, 1.696, 0.058)
      for (const s of [-1, 1]) {
        bowl(x + s * 0.511, 1.05, z, 0.534)
        stool(x + s * 1.267, z, 0.069)
      }
      c(red, x, 1.2, z - 0.45, 0.233, 0.327)
    }
  }
}
