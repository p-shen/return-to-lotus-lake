import type { Address } from '../../sim/streets'
import { type Studio, wood, oak, dark, cream, gold, teal, deep, red, indigo, jade } from './form'
import { objects } from './neighborhood'
import { props, cloth } from './props'

export function trade(a: Studio, site: Address) {
  const { b, c, o, lantern, at, plant } = a
  const { books, kite, pot, bell, grain } = objects(a)
  const { workbench, clothRolls, clothPanel, jar, mill, pear } = props(a)
  const y = 0.245
  b(cloth[(site.length + 1) % 6], 0, y, 0.892, 3.325, 0.02, 1.804)
  for (let k = 0; k < 2; k++) b(cream, 0, y + 0.015, 1.67 - 0.085 * k, 3.126, 0.014, 0.032)
  workbench(-0.46, y, -1.301, 3.37)
  const top = 1.2
  for (const s of [-1, 1]) lantern(s * 2.97, 2.192, -2.865, gold, 0.815)
  for (const h of [0.53, 1.496]) b(wood, 0, h, -3.32, 6.21, 0.119, 0.583)
  for (const x of [-3, 0, 3]) b(oak, x, 1.245, -3.474, 0.101, 2.015, 0.165)
  for (let k = 0; k < 6; k++) {
    const x = k - 2.52
    switch (site) {
      case 'bindery':
        books(x, 0.604, -3.31, k % 2 ? 5 : 4)
        books(x, 1.559, -3.31, k % 2 ? 3 : 6)
        break
      case 'bamboo':
        kite(x, 1.932, -3.123, 0.573, cloth[k])
        books(x, 0.603, -3.31, 3)
        break
      case 'pavilion':
        bell(x, 1.999, -3.244, 0.712)
        bell(x, 1.036, -3.248, 0.56)
        break
      case 'loom':
        clothPanel(x, 1.792, -3.081, 0.86, 1.379, cloth[k], k !== 2)
        break
      case 'hill':
        books(x, 0.61, -3.35, k % 2 ? 2 : 5)
        c(gold, x, 2.084, -3.278, 0.307, 1.014 - 0.073 * k)
        break
      default:
        pot(x, 0.591, -3.302, 0.787, cloth[k])
        jar(x, 1.56, -3.319, 0.761, k % 2 ? teal : indigo)
    }
  }
  switch (site) {
    case 'bindery':
      for (const s of [-1, 1]) b(dark, -0.513 + s * 0.499, 1.682, -1.28, 0.13, 0.934, 0.12)
      b(oak, -0.513, 2.117, -1.28, 1.291, 0.131, 0.239)
      c(wood, -0.513, 1.889, -1.28, 0.11, 0.799)
      b(wood, -0.513, 1.527, -1.28, 1.105, 0.145, 0.676)
      books(-0.51, top, -1.28, 2)
      at(2.57, 0, -0.595, -1.571, () => {
        workbench(0, y, 0, 2.95)
        for (let k = -1; k <= 1; k++) books(k * 0.826, top, 0, 5 - k)
      })
      for (let k = 0; k < 2; k++) books(-2.98 + k * 0.796, y, 0.381, k ? 4 : 7)
      break
    case 'bamboo':
      b(gold, -0.556, top, -1.25, 1.047, 0.043, 0.686, 0, 0.24)
      for (let k = -2; k <= 2; k++) {
        b(wood, -0.56, top + 0.05, -1.24 + k * 0.11, 2.38, 0.054, 0.064, 0, k * 0.143)
        c(cloth[k + 2], 2.574, 0.854, -0.595 + 0.551 * k, 0.465, 1.215 + k * 0.15)
      }
      for (const s of [-1, 1]) c(s < 0 ? gold : red, -2.556 + s * 0.351, 0.624, 0.382, 0.653, 0.743)
      break
    case 'hill':
      b(dark, -0.476, top + 0.079, -1.28, 2.58, 0.156, 0.775)
      for (let k = 0; k < 7; k++) b(cream, -0.476, top + 0.17, -1.57 + k * 0.096, 2.35, 0.03, 0.024)
      for (let k = 0; k < 3; k++) {
        c(red, 2.602, 0.656, -1.485 + 0.922 * k, 0.816, 0.842)
        c(cream, 2.602, 1.099, -1.485 + 0.922 * k, 0.879, 0.099)
      }
      for (let k = 0; k < 7; k++) c(gold, -3.196 + k * 0.194, 0.78, 0.361, 0.139, 0.942 + k * 0.06)
      break
    case 'loom':
      for (const s of [-1, 1]) b(wood, -0.46 + s * 1.135, 1.776, -1.433, 0.128, 1.152, 0.124)
      b(oak, -0.46, 2.302, -1.44, 2.529, 0.084, 0.094)
      for (let k = 0; k < 9; k++)
        b(cloth[k % 2], -1.421 + k * 0.24, 1.747, -1.29, 0.223, 1.156, 0.042, -0.26)
      for (let k = 0; k < 2; k++) {
        c(wood, 2.569, 0.647, -1.286 + 1.29 * k, 1.137, 0.798)
        c(indigo, 2.569, 1.057, -1.286 + 1.29 * k, 1.025, 0.04)
      }
      clothRolls(-2.566, y, 0.378)
      break
    case 'roastery':
    case 'kiln':
      c(dark, -0.47, top + 0.06, -1.286, 0.822, 0.122)
      if (site === 'kiln') pot(-0.47, top + 0.12, -1.286, 0.755)
      else {
        mill(-0.47, top + 0.12, -1.286, 0.72)
        b(wood, -0.2, 2.14, -1.286, 1.22, 0.084, 0.114)
      }
      for (let k = 0; k < 2; k++) {
        const z = -1.302 + 1.327 * k
        c(site === 'kiln' ? wood : deep, 2.555, 0.924, z, 1.176, 1.368)
        o(site === 'kiln' ? oak : gold, 2.555, 1.597, z, 1.187, 0.649)
        c(dark, 2.555, 2.233, z, 0.456, 0.796)
        b(0xe07024, 2.555, 0.825, z + 0.557, 0.364, 0.298, 0.112)
        if (site === 'kiln') pot(-2.994 + k * 0.812, y, 0.38, 0.957, k ? indigo : teal)
        else grain(-2.994 + k * 0.812, y, 0.38, 0.945, dark)
      }
      break
    case 'pavilion':
      bell(-0.45, 2.017, -1.302, 1.16)
      for (let k = -1; k <= 1; k++) {
        bell(2.54, 1.431, -0.594 + k * 0.991, 1)
        bell(-2.57 + k * 0.512, 1, 0.365, 0.529)
      }
      break
    default:
      for (let k = -1; k <= 1; k++) grain(2.564, y, -0.6 + 1.02 * k, 1.27, cloth[k + 2])
      b(wood, -0.47, 1.741, -1.37, 0.099, 1.07, 0.074)
      b(wood, -0.47, 2.236, -1.37, 1.87, 0.089, 0.107)
      for (let s of [-1, 1]) {
        c(dark, -0.47 + s * 0.755, 1.833, -1.37, 0.042, 0.819)
        c(gold, -0.47 + s * 0.755, 1.422, -1.37, 0.691, 0.066)
      }
      pear(-2.83, y, 0.357)
      plant(-2.123, y, 0.363, 0.574)
  }
}

function seats(a: Studio, x: number, z: number, tea: boolean) {
  const { c, j } = a
  c(dark, x, 0.425, z, 0.239, 0.728)
  c(oak, x, 0.83, z, 1.61, 0.166)
  const { stool, bowl } = props(a)
  for (const s of [-1, 1]) {
    stool(x + s * 1.322, z, 0.065, teal)
    if (tea) {
      j(cream, x + s * 0.458, 1.043, z, 0.258, 0.231)
      c(0x9e6f21, x + s * 0.458, 1.157, z, 0.228, 0.035)
    } else bowl(x + s * 0.458, 0.93, z, 0.521)
  }
  if (tea) objects(a).pot(x, 0.93, z - 0.28, 0.55)
}
export function teaRoom(a: Studio, site: Address) {
  const tea = site === 'teaIsle'
  const { counter, bowl } = props(a)
  const { pot } = objects(a)
  const { b, c, o } = a
  counter(-0.46, -1.74, 0.062, 7.92, 0.906, tea ? teal : red)
  for (let k = -3; k <= 3; k++) {
    if (tea) pot(-0.46 + k, 1.026, -1.741, 0.638, k % 2 ? indigo : teal)
    else bowl(-0.46 + k, 1.026, -1.741)
  }
  b(dark, 0, 0.816, -3.8, 10.58, 1.513, 0.759)
  for (let k = -4; k <= 4; k++) {
    if (tea) pot(k * 1.173, 1.601, -3.815, 0.94, cloth[k + 4] ?? teal)
    else {
      for (let m = 0; m < 3; m++)
        c(m % 2 ? wood : oak, k * 1.151, 1.68 + m * 0.16, -3.79, 0.945, 0.175)
      for (const s of [-1, 1]) o(cream, k * 1.151 + s * 0.209, 2.138, -3.79, 0.345, 0.23)
    }
  }
  for (const s of [-1, 1]) seats(a, s * 3.19, 1.39, tea)
}
export function school(a: Studio) {
  const { b } = a
  const { workbench, stool } = props(a)
  const { books } = objects(a)
  b(deep, 0, 1.475, -3.935, 6.963, 1.624, 0.169)
  b(oak, 0, 0.647, -3.913, 7.066, 0.118, 0.367)
  a.sign('一 二 三 四 五', 0, 1.456, -3.804, 3.582, 0.827, teal)
  workbench(0.1, 0.062, -1.89, 2.746)
  books(-0.636, 1.014, -1.886, 3)
  for (const s of [-1, 1])
    for (let z of [-0.23, 1.96]) {
      workbench(s * 3.2, 0.062, z - 0.25, 3.41)
      for (const t of [-1, 1]) {
        const x = s * 3.2 + t * 0.822
        stool(x, z + 0.55, 0.062, wood)
        books(x, 1.014, z - 0.245, s === t ? 2 : 1)
      }
    }
}
export function boatyard(a: Studio) {
  const { b, at } = a
  const { logs, workbench, tools } = props(a)
  const { boat } = objects(a)
  at(-2.8, 0, -0.95, Math.PI / 2, () => {
    for (const s of [-1, 1]) b(dark, s * 1.48, 0.306, 0, 0.193, 0.466, 2.325)
    boat(0, 0.511, 0, 2.143)
  })
  workbench(2.21, 0.062, -0.92, 3.581)
  boat(2.19, 1.018, -0.946, 0.878)
  tools(2.063, 1.759, -3.95)
  at(4.71, 0, 0.59, Math.PI / 2, () => logs(0, 0.062, 0, 5.034))
}
export function familyRoom(a: Studio, site: Address) {
  const { b, c, plant } = a
  const { books, net, boat } = objects(a)
  const { counter, pear, bowl } = props(a)
  const col =
    site === 'binderHome' ? indigo : site === 'boatHome' ? teal : site === 'nets' ? jade : red
  b(wood, 3.8, 0.397, -2.67, 3.269, 0.713, 2.46)
  b(cream, 3.8, 0.832, -2.67, 3.206, 0.184, 2.393)
  b(col, 3.812, 0.946, -2.278, 3.149, 0.136, 1.559)
  for (const s of [-1, 1]) b(cream, 3.8 + s * 0.743, 1.016, -3.421, 1.209, 0.204, 0.557)
  seats(a, 2.71, 1.52, true)
  counter(-3.06, -3.48, 0.063, 5.139, 1.19, col)
  if (site === 'binderHome') {
    for (let i = -2; i <= 2; i++) books(-3.06 + i * 0.949, 1.035, -3.48, 4 + i)
    for (let i = 0; i < 2; i++) books(-4.458 + i, 0.066, 1.733, i + 6)
  } else if (site === 'boatHome') {
    boat(-3.06, 1.035, -3.48, 1.618)
    for (let i = 0; i < 2; i++)
      for (let k = 0; k < 4; k++)
        c(k % 2 ? oak : gold, -4.458 + i, 0.174 + k * 0.195, 1.733, 0.88, 0.176)
  } else if (site === 'nets') {
    net(-3.06, 1.715, -3.48, 4.46)
    for (let i = 0; i < 2; i++)
      for (let k = 0; k < 4; k++)
        c(k % 2 ? wood : oak, -4.458 + i, 0.183 + k * 0.214, 1.733, 0.604 + k * 0.118, 0.221)
  } else {
    for (let i = -2; i <= 2; i++) bowl(-3.06 + i * 0.94, 1.035, -3.48, 0.788)
    pear(-4.441, 0.064, 1.733)
    pear(-3.442, 0.064, 1.733)
  }
  plant(-1.095, 1.04, -3.493, 0.536)
}
