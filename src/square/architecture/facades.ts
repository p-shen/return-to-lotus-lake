import { type Studio, wood, oak, dark, cream, gold, deep, red, indigo, jade } from './form'
import { props } from './props'
import type { Address } from '../../sim/streets'
import { neighborhood } from './neighborhood'

export function shell(brush: Studio, site: Address, w: number) {
  const { b, windowPane } = brush
  const X = w / 2
  b(0x9b7560, 0, 0.096, -1.12, w + 0.29, 0.19, 5.59)
  for (let n = 0; n < 16; n++)
    b(n % 3 === 0 ? 0xd89352 : 0xe0a469, 0, 0.213, 1.47 - n * 0.346, w + 0.15, 0.058, 0.335)
  b(cream, 0, 0.111, 1.865, 2.26, 0.128, 0.52)
  if (site === 'pavilion') return
  b(cream, 0, 1.57, -3.77, w, 2.96, 0.16)
  b(wood, 0, 0.64, -3.63, w, 0.82, 0.15)
  for (const s of [-1, 1]) {
    b(cream, s * X, 1.43, -1.16, 0.166, 2.68, 5.22)
    b(wood, s * X, 2.82, -1.16, 0.23, 0.19, 5.45)
    for (let n = 0; n < 4; n++) {
      b(wood, s * X, 1.57, 1.42 - n * 1.73, 0.24, 2.94, 0.22)
      b(dark, s * X, 0.337, 1.42 - n * 1.73, 0.32, 0.36, 0.32)
    }
    windowPane(s * 1.81, 1.86, -3.65, 2.7, 1.51)
  }
  b(wood, 0, 2.87, -3.7, w + 0.26, 0.2, 0.26)
}

export function facade(brush: Studio, site: Address, w: number, label: string, close = false) {
  const { b, o, c, at, l, roof, windowPane, lantern, plant, sign } = brush
  const { clothPanel, counter, bowl, stool, logs, clothRolls, jar, mill, pear, rack } = props(brush)
  const X = w / 2,
    h = site === 'joinery' ? 3.34 : 3.07
  if (site !== 'pavilion') {
    for (const s of [-1, 1]) {
      const u = s * (X / 2 + 0.47)
      b(wood, s * 0.94, 1.6, 1.46, 0.175, 2.89, 0.22)
      b(gold, s * 0.94, 2.33, 1.46, 0.203, 0.115, 0.234)
      if (site !== 'joinery') {
        b(wood, u, 0.616, 1.46, X - 0.91, 0.81, 0.15)
        if (site !== 'noodleHouse' || s === 1)
          windowPane(u, 1.66, 1.49, X - 1.11, 1.35, site === 'tailor' ? 0xffd393 : 0xffb552)
        b(oak, u, 1, 1.56, X - 0.84, 0.103, 0.33)
      }
    }
    b(dark, 0, h - 0.29, 1.53, w + 0.38, 0.41, 0.32)
    b(oak, 0, h - (site === 'joinery' ? 0.174 : 0.05), 1.54, w + 0.43, 0.115, 0.39)
    b(gold, 0, h - 0.177, 1.7, w + 0.34, 0.036, 0.044)
    for (const s of [-1, 1])
      for (const u of [0.94, X]) {
        b(wood, s * u, 2.69, 1.71, 0.19, 0.214, 0.86)
        b(gold, s * u, 2.68, 2.15, 0.14, 0.14, 0.04)
      }
  }
  if (site === 'noodleHouse') {
    // Deep two-storey dining room with a projecting balcony.
    b(cream, 0, 3.87, -1.2, w, 1.85, 5.23)
    for (const s of [-1, 1]) {
      windowPane(s * 1.74, 3.89, 1.46, 3.04, 1.26, 0xffbd65)
      b(wood, s * X, 3.94, 1.44, 0.24, 1.99, 0.24)
      at(s * X, 0, -1.22, (s * Math.PI) / 2, () => windowPane(0, 3.89, 0, 3.35, 1.22))
    }
    b(wood, 0, 3.03, 1.8, w + 0.63, 0.23, 1.11)
    b(oak, 0, 3.63, 2.22, w + 0.42, 0.114, 0.12)
    for (let k = -12; k <= 12; k++) b(k % 4 ? wood : red, k * 0.31, 3.32, 2.22, 0.081, 0.6, 0.075)
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++) l(jade, s * (2.06 + k * 0.28), 3.42, 2.31, 0.42, 0.41, 0.35)
    roof(0, 4.87, -1.15, w + 1.38, 6.3, 1.17)
    sign('米 粉 馆', 0, 2.72, 2.36, 2.51, 0.64)
    for (let k = 0; k < 2; k++)
      for (let s of [-1, 1]) lantern(s * (3.164 - k * 0.492), 2.423, 2.311, red, 0.748)
    for (let k = -5; k <= 5; k++)
      if (Math.abs(k) > 1) clothPanel(k * 0.61, 2.415, 1.93, 0.586, 0.63, k % 2 ? red : 0xcc4738)
    for (const s of [-1, 1]) lantern(s * 1.14, 2.03, 2.17)
    sign('牛肉粉', -3.62, 1.97, 2, 0.58, 1.92, red, cream, true)
    if (close) return
    counter(-2.16, 1.83, 0.04, 2.06, 0.65, 0x93392a)
    bowl(-1.65, 1.01, 1.83)
    c(deep, -2.65, 1.21, 1.83, 0.711, 0.5)
    c(cream, -2.65, 1.47, 1.83, 0.72, 0.057)
    c(0xbe6b29, -2.65, 1.503, 1.83, 0.608, 0.026)
    for (let k = 0; k < 4; k++)
      o(
        cream,
        -2.65 + Math.sin(k * 3.9) * 0.079,
        1.68 + k * 0.214,
        1.83,
        0.122 + k * 0.023,
        0.187,
        0.123,
      )
    stool(1.75, 2.02, 0.03)
    stool(2.68, 2.02, 0.03)
    plant(3.27, 0.02, 1.95, 0.62)
  } else if (site === 'tailor') {
    roof(0, 3.06, -1.14, w + 1.17, 6.61, 1.37)
    for (let k = 0; k < 11; k++) {
      const x = (k - 5) * 0.617,
        col = k % 2 === 0 ? indigo : 0x376ba2
      b(col, x, 2.68, 2.09, 0.619, 0.076, 1.32, 0.3)
      clothPanel(x, 2.258, 2.711, 0.608, 0.535, col, k % 2 === 0)
    }
    sign('裁 缝', 0, 2.97, 2.53, 1.98, 0.66, indigo)
    lantern(-2.96, 1.6, 2.57, 0xffb447, 0.74)
    lantern(2.96, 1.6, 2.57, 0xffb447, 0.74)
    if (close) return
    at(-2.12, 0, 2.118, 0.055, () => rack(0, 0, 0.03))
    counter(2.065, 1.98, 0.03, 1.63, 0.47, indigo)
    clothRolls(2.065, 1.01, 1.96)
    plant(-1.42, 0.04, 2.07, 0.61, indigo)
    plant(3.08, 0, 1.61, 0.61)
  } else if (site === 'brewer') {
    roof(0, 3.12, -1.24, w + 1.02, 6.3, 1.15)
    b(cream, 1.97, 4.121, -1, 3.32, 2.02, 4.87)
    windowPane(1.97, 4.36, 1.44, 2.9, 0.83)
    for (const s of [-1, 1]) b(wood, 1.97 + s * 1.63, 4.07, 1.45, 0.17, 2, 0.18)
    roof(1.97, 5.12, -0.97, 5.93, 4.14, 1.29, 1.571)
    c(0xa15e42, -2.62, 3, -2.38, 1.02, 5.56)
    for (let k = 0; k < 6; k++)
      c(k === 5 ? dark : 0xca7a48, -2.62, 4.05 + k * 0.35, -2.38, 1.12, 0.12)
    sign('梨花酒坊', 0, 2.61, 1.89, 2.33, 0.68)
    for (let s of [-1, 1]) lantern(1.45 * s, 2.03, 1.91, red, 1.06)
    sign('酒', 3.56, 2.04, 1.99, 0.84, 1.03, red)
    if (close) return
    for (let k = 0; k < 3; k++) jar(-3.56 + 1.02 * k, 0.03, 1.95, k === 1 ? 1.38 : 1.1)
    mill(3.1, 0.04, 1.95, 1.1)
    pear(1.91, 0.024, 2.05)
  } else if (site === 'joinery') {
    roof(-1.5, 3.43, -1.09, 6.69, 6.15, 1.78, Math.PI / 2)
    roof(3.015, 3.37, -1.22, 3.51, 6.14, 0.56)
    for (const s of [-1, 1]) {
      b(oak, -1.5 + s * 1.235, 4.092, 1.786, 2.99, 0.128, 0.196, 0, 0, -s * 0.548)
      b(cream, -1.5 + s * 0.718, 3.804, 1.704, 1.34, 0.736, 0.145)
    }
    b(wood, -1.5, 4.12, 1.82, 0.194, 1.548, 0.197)
    b(oak, -1.5, 3.405, 1.922, 5.424, 0.146, 0.264)
    c(gold, -1.5, 4.048, 1.931, 0.913, 0.112, 0.913, Math.PI / 2)
    for (let s of [-1, 1]) {
      b(wood, -1.5, 4.035, 2.01, 0.072, 0.686, 0.078, 0, 0, s * 0.698)
      b(deep, -1.5 - s * 0.201, 4.258, 2.013, 0.306, 0.119, 0.088, 0, 0, s * 0.698)
    }
    for (const s of [-1, 1]) {
      for (const x of [1.27, X - 0.31])
        b(oak, x * s, 2.55, 1.59, 0.155, 1.266, 0.16, 0, 0, x > 2 ? -s * 0.68 : s * 0.68)
    }
    b(wood, 0, 3.02, 1.94, w + 0.48, 0.225, 0.52)
    sign('木 作', 0, 2.68, 2.09, 1.84, 0.62, wood)
    if (close) return
    at(-3.16, 0, 1.328, 1.571, () => logs(0, 0.03, 0, 2.193))
    at(-1.931, 0, 1.35, 1.571, () => logs(0, 0.03, 0, 1.995))
    stool(2.06, 1.98, 0.03, oak)
    stool(2.81, 1.98, 0.03, oak)
    plant(3.77, 0, 1.9, 0.58)
  } else neighborhood(brush, site, label, w)
}
