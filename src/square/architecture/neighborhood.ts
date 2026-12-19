import type { Address } from '../../sim/streets'
import {
  type Studio,
  wood,
  oak,
  dark,
  cream,
  gold,
  teal,
  deep,
  red,
  pink,
  indigo,
  jade,
} from './form'
import { cloth, props } from './props'

// Small objects are repeated in the corresponding rooms so a street clue
// connects to something the player can examine after crossing the threshold.
export function objects({ b, c, j, o, l }: Studio) {
  function books(x: number, y: number, z: number, count: number) {
    for (let k = 0; k < count; k++) {
      const yaw = 0.22 * Math.cos(k)
      b(cream, x, y + 0.05 + k * 0.138, z, 0.693, 0.102, 0.5, 0, yaw)
      b(cloth[k % cloth.length], x, y + 0.116 + k * 0.138, z, 0.739, 0.03, 0.501, 0, yaw)
      b(cream, x, y + 0.131 + k * 0.138, z, 0.325, 0.011, 0.115, 0, yaw)
    }
  }
  function kite(x: number, y: number, z: number, size: number, color: number) {
    for (const s of [-1, 1]) {
      b(
        s < 0 ? color : gold,
        x + s * 0.321 * size,
        y + 0.092 * size,
        z,
        0.598 * size,
        0.599 * size,
        0.036,
        0,
        0,
        Math.PI / 4,
      )
      b(
        cream,
        x + s * 0.32 * size,
        y - 0.074 * size,
        z + 0.029,
        0.063 * size,
        1.105 * size,
        0.049,
        0,
        0,
        -s * 0.61,
      )
    }
    c(wood, x, y - 0.198 * size, z + 0.063, 0.041, 1.34 * size)
    for (let k = 0; k < 3; k++)
      b(
        k === 1 ? gold : color,
        x,
        y - (0.63 + 0.192 * k) * size,
        z + 0.05,
        0.166 * size,
        0.166 * size,
        0.061,
        0,
        0,
        0.785,
      )
  }
  function boat(x: number, y: number, z: number, s: number) {
    for (let k = -5; k <= 5; k++) {
      const height = (k * k) / 99
      b(
        wood,
        x + k * 0.24 * s,
        y + (0.067 + height) * s,
        z,
        0.249 * s,
        0.174 * s,
        (0.81 - height * 2.44) * s,
      )
      for (const side of [-1, 1])
        b(
          k % 2 ? gold : oak,
          x + k * 0.24 * s,
          y + (0.203 + height) * s,
          z + side * s * (0.408 - height * 1.22),
          0.249 * s,
          0.196 * s,
          0.094 * s,
        )
    }
    b(cream, x, y + 0.24 * s, z, 0.123 * s, 0.088 * s, 0.827 * s)
  }
  function pot(x: number, y: number, z: number, s: number, col = teal) {
    o(col, x, y + s * 0.34, z, 0.79 * s, 0.74 * s)
    c(cream, x, y + s * 0.32, z, 0.8 * s, 0.102 * s)
    c(col, x, y + s * 0.705, z, 0.41 * s, 0.26 * s)
    c(gold, x, y + s * 0.84, z, 0.461 * s, 0.054 * s)
    c(dark, x, y + s * 0.881, z, 0.349 * s, 0.034 * s)
  }
  function bell(x: number, y: number, z: number, s: number) {
    c(wood, x, y + 0.44 * s, z, 0.051, s * 0.76)
    j(gold, x, y, z, 0.77 * s, 0.82 * s, 0.77 * s, Math.PI)
    c(oak, x, y - 0.38 * s, z, 0.874 * s, 0.095 * s)
    o(red, x, y - 0.555 * s, z, 0.155 * s, 0.34 * s)
  }
  function net(x: number, y: number, z: number, w: number) {
    for (const side of [-1, 1])
      for (let k = -3; k <= 3; k++)
        b(cream, x + k * w * 0.113, y, z, 0.021, 1.232, 0.033, 0, 0, side * 0.38)
    for (const s of [-1, 1]) b(wood, x, y + s * 0.548, z, w, 0.071, 0.079)
    for (let k = 0; k < 5; k++)
      o(k % 2 ? red : cream, x + w * (k - 2) * 0.212, y + 0.587, z, 0.169, 0.206)
  }
  function grain(x: number, y: number, z: number, s: number, col: number) {
    j(cream, x, y + 0.35 * s, z, 0.774 * s, 0.71 * s)
    c(red, x, y + 0.641 * s, z, 0.79 * s, 0.088 * s)
    for (let k = 0; k < 17; k++)
      l(
        col,
        x + s * 0.077 * Math.sqrt(k) * Math.sin(k * 2.4),
        y + (0.78 - k * 0.005) * s,
        z + s * 0.077 * Math.sqrt(k) * Math.cos(k * 2.4),
        0.203 * s,
        0.166 * s,
        0.201 * s,
      )
  }
  return { books, kite, boat, pot, bell, net, grain }
}

export function neighborhood(a: Studio, site: Address, label: string, w: number) {
  const { b, o, c, l, roof, lantern, sign, plant, windowPane } = a
  const { clothPanel } = props(a)
  const { books, kite, boat, pot, bell, net, grain } = objects(a)
  const half = w / 2
  const side = half * 0.65
  const home = site === 'binderHome' || site === 'cottage' || site === 'boatHome' || site === 'nets'
  function balcony(y: number) {
    b(wood, 0, y, 1.82, w + 0.15, 0.175, 0.877)
    b(oak, 0, y + 0.664, 2.167, w, 0.078, 0.102)
    for (let k = -11; k <= 11; k++)
      b(k % 5 === 0 ? red : wood, (k * w) / 22, y + 0.352, 2.164, 0.079, 0.639, 0.08)
  }
  function chimney(x: number, z: number, height: number, col: number) {
    c(col, x, height * 0.5, z, 0.777, height)
    for (const y of [0.61, 0.78, 0.941]) c(wood, x, height * y, z, 0.85, 0.113)
    c(dark, x, height, z, 0.921, 0.135)
  }
  function banner(x: number, col: number) {
    clothPanel(x, 1.83, 2.044, 0.762, 1.589, col, true)
    b(wood, x, 2.639, 2.044, 0.971, 0.052, 0.074)
  }
  if (site !== 'pavilion') {
    const trim = home
      ? teal
      : site === 'bindery' || site === 'loom'
        ? indigo
        : site === 'counter'
          ? red
          : dark
    sign(
      label,
      0,
      site === 'supplier' ? 2.28 : 2.484,
      site === 'supplier' ? 2.685 : 2.155,
      home ? 1.536 : 2.131,
      0.706,
      trim,
    )
  }
  switch (site) {
    case 'pavilion':
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          const x = s * (half - 0.324),
            z = -1.112 + t * 2.206
          c(wood, x, 1.642, z, 0.27, 3.1)
          c(dark, x, 0.285, z, 0.46, 0.288)
          c(gold, x, 2.833, z, 0.386, 0.214)
          bell(x * 0.714, 2.18, z, 0.828)
        }
      roof(0, 3.18, -1.14, w + 0.634, 6.267, 0.88)
      b(red, 0, 4.151, -1.14, 3.218, 0.671, 2.905)
      roof(0, 4.551, -1.14, 4.246, 3.689, 0.956, Math.PI / 2)
      bell(0, 1.834, -1.124, 1.86)
      break
    case 'counter':
      roof(0, 3.095, -1.08, w + 1.195, 6.551, 1.52)
      for (const s of [-1, 1]) {
        lantern(s * 1.45, 2.03, 2.072, red, 1.19)
        b(oak, s * side, 1.062, 1.867, 2.451, 0.223, 0.688)
        for (let k = 0; k < 6; k++)
          l(
            k % 3 === 0 ? pink : jade,
            s * side + (k - 2.5) * 0.357,
            1.246,
            1.933,
            0.484,
            0.494,
            0.348,
          )
      }
      for (let k = 0; k < 11; k++)
        b(k % 2 ? cream : red, (k - 5) * 0.659, 2.661, 1.754, 0.651, 0.144, 0.714, 0.288)
      break
    case 'school':
      roof(0, 3.071, -1.11, w + 0.926, 6.323, 1.295)
      b(cream, 0, 4.334, -1.517, 2.663, 1.87, 3.699)
      roof(0, 5.226, -1.41, 4.54, 3.382, 0.877, Math.PI / 2)
      c(wood, 0, 4.527, 0.362, 1.416, 0.216, 1.416, Math.PI / 2)
      c(cream, 0, 4.527, 0.488, 1.232, 0.1, 1.232, Math.PI / 2)
      for (let k = 1; k <= 12; k++)
        c(
          dark,
          0.501 * Math.sin(k * 0.524),
          4.527 + 0.501 * Math.cos(k * 0.524),
          0.54,
          0.072,
          0.035,
          0.072,
          Math.PI / 2,
        )
      b(red, 0, 4.72, 0.572, 0.059, 0.471, 0.054)
      b(dark, 0.125, 4.417, 0.592, 0.369, 0.063, 0.057, 0, 0, -0.638)
      for (const s of [-1, 1]) {
        b(teal, s * side, 1.543, 1.832, 2.35, 1.102, 0.084)
        for (let k = -1; k <= 1; k++) {
          b(cream, s * side + k * 0.702, 1.561, 1.897, 0.562, 0.826, 0.034, 0, 0, s * k * 0.09)
          o(cloth[k + 3], s * side + k * 0.702, 1.591, 1.932, 0.282, 0.327, 0.034)
          c(red, s * side + k * 0.702, 1.907, 1.947, 0.081, 0.047, 0.081, Math.PI / 2)
        }
      }
      break
    case 'hill':
    case 'teaIsle': {
      const tea = site === 'teaIsle'
      roof(0, 3.061, -1.114, w + 0.942, 6.29, 0.636)
      b(cream, 0, 4.048, -1.276, w - 0.544, 1.991, 4.89)
      windowPane(0, 4.268, 1.177, w - 1.184, 1.421, tea ? 0xffb441 : 0xefae6a)
      roof(0, 5.194, -1.173, w + 0.426, 5.836, tea ? 1.089 : 1.352)
      balcony(3.348)
      if (tea) {
        for (const s of [-1, 1]) {
          lantern(s * side, 2.054, 2.139, red)
          plant(s * side, 3.433, 1.869, 0.604, teal, false)
        }
        c(cream, 0, 3.887, 2.263, 0.77, 0.105, 0.77, Math.PI / 2)
        sign('茶', 0, 3.874, 2.369, 0.673, 0.675, teal)
      } else {
        for (let k = 0; k < 10; k++)
          c(
            k % 2 ? gold : cream,
            (k - 4.5) * 0.439,
            4.359,
            1.451,
            0.144,
            1.1 + 0.389 * Math.sin(k * 0.657),
          )
        for (const s of [-1, 1]) bell(s * side, 1.803, 1.958, 1.093)
      }
      break
    }
    case 'landing':
      roof(0, 3.11, -1.212, w + 1.112, 6.043, 0.677)
      for (const s of [-1, 1]) {
        boat(s * side, 1.155, 1.856, 0.831)
        for (const n of [-1, 1]) {
          b(wood, s * side, 1.759, 1.899, 0.091, 1.883, 0.1, 0, 0, n * 0.946)
          b(oak, s * side + n * 0.745, 1.226, 1.899, 0.24, 0.65, 0.138, 0, 0, n * 0.946)
        }
      }
      break
    case 'kiln':
      roof(-1.181, 3.121, -1.19, w - 1.926, 6.243, 1.11)
      o(0xa85436, 2.042, 2.627, -1.081, 3.271, 3.328, 4.793)
      chimney(2.021, -1.021, 5.721, 0xb65e3a)
      b(wood, 2.364, 2.951, 1.034, 2.976, 0.17, 1.652)
      // A lean-to closes the gap between the kiln dome and the rear wall.
      b(wood, 2.426, 3.028, -1.06, 2.85, 0.143, 5.817)
      for (let k = 0; k < 9; k++) b(teal, 1.214 + k * 0.318, 3.14, -1.066, 0.254, 0.119, 5.898)
      for (const s of [-1, 1])
        for (let k = -1; k <= 1; k++)
          pot(s * side + 0.678 * k, 1.071, 1.712, 0.743, k ? teal : indigo)
      break
    case 'roastery':
      roof(0, 3.061, -1.11, w + 0.936, 6.287, 1.143)
      chimney(-2.504, -2.68, 5.374, deep)
      for (const s of [-1, 1]) banner(s * side, wood)
      // Brass drum on iron feet.
      for (const s of [-1, 1]) b(dark, 1.321 + s * 0.568, 3.784, -0.569, 0.132, 0.783, 0.168)
      c(oak, 1.321, 4.478, -0.569, 1.17, 1.766, 1.17, 0, 0, Math.PI / 2)
      for (const s of [-1, 1])
        c(gold, 1.321 + s * 0.657, 4.478, -0.569, 1.192, 0.166, 1.192, 0, 0, Math.PI / 2)
      break
    case 'bindery':
      roof(0, 3.064, -1.11, 6.673, w + 0.652, 1.505, Math.PI / 2)
      books(0, 3.061, 1.891, 6)
      for (const s of [-1, 1])
        for (let k = -1; k <= 1; k++) books(s * side + 0.762 * k, 1.072, 1.741, 3 + (k + 1) * 2)
      break
    case 'bamboo':
      roof(0, 3.071, -1.108, w + 0.79, 6.1, 0.777)
      for (const s of [-1, 1]) {
        b(wood, s * 2.41, 3.41, -0.903, 0.078, 3.176, 0.077)
        kite(s * 2.41, 4.766, -0.903, 1.491, s < 0 ? indigo : red)
        kite(s * side, 1.868, 1.912, 1.334, s < 0 ? red : teal)
      }
      break
    case 'loom':
      roof(0, 3.116, -1.11, w + 0.922, 6.227, 1.06)
      for (const s of [-1, 1])
        for (let k = -1; k <= 1; k++)
          clothPanel(s * side + 0.693 * k, 1.628, 1.925, 0.651, 1.965, cloth[1 - k], k !== -1)
      break
    case 'supplier':
      roof(0, 3.15, -1.112, w + 0.993, 6.071, 0.739)
      for (let k = -5; k <= 5; k++)
        b(k % 2 ? gold : cream, k * 0.692, 2.498, 1.994, 0.701, 0.114, 1.284, 0.39)
      for (const s of [-1, 1])
        for (let k = -1; k <= 1; k++) grain(s * side + 0.658 * k, 0.247, 1.741, 0.882, cloth[k + 3])
      break
    case 'nets':
      roof(0, 3.168, -1.11, w + 0.78, 6.17, 0.812)
      // Bright fishing floats hang over a dormer pole.
      for (const s of [-1, 1]) b(wood, s * 2.41, 4.316, -1.122, 0.125, 1.164, 0.128)
      b(wood, 0, 4.875, -1.122, 5.218, 0.124, 0.128)
      for (let k = -4; k <= 4; k++)
        o(k % 2 ? cream : red, k * 0.503, 4.648, -1.11, 0.329, 0.366, 0.331)
      net(side, 1.594, 1.88, 2.334)
      for (let k = -1; k <= 1; k++) {
        o(0x88cfca, -side + k * 0.659, 1.953, 1.93, 0.302, 0.73, 0.203)
        b(0x57a1a3, -side + k * 0.659, 1.526, 1.93, 0.236, 0.236, 0.113, 0, 0, 0.785)
        c(wood, -side + k * 0.659, 2.439, 1.93, 0.037, 0.423)
      }
      break
    case 'boatHome':
      roof(0, 3.113, -1.11, w + 0.743, 6.21, 1.017)
      // Two triangular sails above the boatwright's reading lamp.
      for (let k = 0; k < 9; k++) {
        b(cream, -0.85 + k * 0.109, 4.43 + k * 0.144, -0.961, 1.92 - k * 0.214, 0.155, 0.083)
        b(indigo, 0.792 - k * 0.089, 4.43 + k * 0.129, -0.964, 1.49 - k * 0.167, 0.136, 0.083)
      }
      b(wood, 0, 4.851, -0.961, 0.116, 2.171, 0.129)
      boat(-side, 1.113, 1.841, 0.846)
      lantern(side, 1.986, 1.852)
      for (let k = 0; k < 5; k++)
        b(cream, side + (k - 2) * 0.327, 1.371, 1.842, 0.109, 0.677, 0.13, 0, 0, -0.546)
      break
    case 'binderHome':
      roof(0, 3.076, -1.168, 6.25, w + 0.714, 1.312, Math.PI / 2)
      books(-side, 1.062, 1.795, 5)
      plant(side, 1.061, 1.761, 0.665, indigo)
      break
    default:
      roof(0, 3.1, -1.119, w + 0.761, 6.279, 0.956)
      chimney(2.666, -1.93, 4.719, wood)
      plant(-side, 1.047, 1.787, 0.728)
      for (let k = 0; k < 4; k++)
        clothPanel(side + (k - 1.5) * 0.588, 1.746, 1.847, 0.536, 0.689, cloth[k])
  }
}
