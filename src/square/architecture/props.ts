import { type Studio, wood, oak, dark, cream, gold, deep, red, indigo, jade } from './form'
export const cloth = [indigo, 0x5896b4, 0xffe6bd, 0xc84c58, 0x1d747a, 0xf7b342]
export function props({ b, o, l, c, j }: Studio) {
  function jar(x: number, y: number, z: number, s = 1, col = 0x8a4026) {
    o(col, x, y + s * 0.44, z, 0.82 * s, 0.88 * s)
    c(dark, x, y + s * 0.08, z, 0.52 * s, 0.13 * s)
    c(oak, x, y + 0.81 * s, z, 0.48 * s, 0.12 * s)
    j(red, x, y + 0.88 * s, z, 0.61 * s, 0.16 * s, 0.61 * s, Math.PI)
    c(gold, x, y + 0.95 * s, z, 0.44 * s, 0.044 * s)
    b(red, x, y + 0.43 * s, z + 0.41 * s, 0.25 * s, 0.25 * s, 0.026, 0, 0, 0.785)
    b(gold, x, y + 0.43 * s, z + 0.43 * s, 0.074 * s, 0.074 * s, 0.026, 0, 0, 0.785)
  }
  function pear(x: number, y: number, z: number) {
    j(wood, x, y + 0.135, z, 0.94, 0.27)
    c(oak, x, y + 0.251, z, 0.98, 0.08)
    for (let n = 0; n < 11; n++) {
      const r = n < 7 ? 0.322 : 0.155,
        a = n * 2.38,
        X = x + r * Math.sin(a),
        Z = z + r * Math.cos(a),
        Y = y + (n < 7 ? 0.37 : 0.55)
      o(n % 3 ? 0xffc32f : 0xd4d94c, X, Y, Z, 0.24, 0.25)
      o(0xffdc5f, X, Y + 0.091, Z, 0.16, 0.18)
      l(0x46783c, X + 0.064, Y + 0.16, Z, 0.16, 0.054, 0.09, 0, a)
    }
  }
  function bowl(x: number, y: number, z: number, s = 0.55) {
    j(cream, x, y + 0.16 * s, z, s, 0.35 * s)
    c(indigo, x, y + 0.3 * s, z, s + 0.01, 0.052 * s)
    c(0xcb642b, x, y + 0.353 * s, z, 0.9 * s, 0.027)
    for (let i = 0; i < 5; i++)
      o(
        i % 2 ? jade : 0xffda89,
        x + Math.sin(i * 2.41) * s * 0.24,
        y + 0.378 * s,
        z + Math.cos(i * 2.41) * s * 0.24,
        0.26 * s,
        0.095 * s,
        0.16 * s,
      )
    for (let i = 0; i < 2; i++)
      b(
        wood,
        x + 0.12 * s,
        y + 0.41 * s,
        z + (0.24 + i * 0.08) * s,
        1.26 * s,
        0.024,
        0.024,
        0,
        0.48,
      )
  }
  function stool(x: number, z: number, y = 0.15, col = red) {
    c(col, x, 0.525 + y, z, 0.53, 0.108)
    for (const d of [-1, 1])
      for (const a of [-1, 1]) b(wood, x + d * 0.14, y + 0.25, z + a * 0.135, 0.069, 0.496, 0.069)
  }
  function counter(x: number, z: number, y: number, w: number, d = 0.82, col = wood) {
    b(col, x, y + 0.44, z, w, 0.88, d)
    b(dark, x, y + 0.11, z, w + 0.04, 0.1, d + 0.05)
    for (let i = 0.1; i < w; i += 0.28)
      b(oak, x + i - w / 2, y + 0.45, z + d / 2, 0.036, 0.73, 0.032)
    b(0xe29a51, x, y + 0.91, z, w + 0.145, 0.115, d + 0.12)
    b(cream, x, y + 0.83, z + d / 2, 0.04 + w, 0.053, 0.07)
  }
  function clothPanel(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    col: number,
    pattern = false,
  ) {
    b(col, x, y, z, w, h, 0.047)
    for (const n of [-1, 1]) b(cream, x, y - h * 0.38 + n * 0.04, z + 0.029, w, 0.027, 0.015)
    if (pattern) {
      for (let k = 0; k < 8; k++)
        o(
          cream,
          x + 0.138 * Math.sin(0.785 * k),
          y + 0.072 + 0.138 * Math.cos(0.785 * k),
          z + 0.029,
          0.09,
          0.196,
          0.019,
          0,
          0,
          -k * 0.785,
        )
      o(gold, x, y + 0.072, z + 0.057, 0.125, 0.125, 0.036)
    }
  }
  function mill(x: number, y: number, z: number, size: number) {
    c(0xb76638, x, y + size * 0.48, z, size, size * 0.94)
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8
      b(
        0xd98c45,
        x + size * 0.49 * Math.sin(a),
        y + size * 0.5,
        z + size * 0.49 * Math.cos(a),
        0.064,
        size,
        0.066,
        0,
        a,
      )
    }
    for (let h of [0.1, 0.76, 0.95]) c(dark, x, y + h * size, z, size * 1.043, size * 0.059)
    c(0xe5a864, x, y + 0.99 * size, z, 0.91 * size, 0.061)
    b(wood, x, y + 1.032 * size, z, size * 0.88, 0.07, 0.135, 0, 0.5)
  }
  function workbench(x: number, y: number, z: number, w: number) {
    for (let s of [-1, 1])
      for (let d of [-1, 1])
        b(wood, x + s * (w / 2 - 0.14), y + 0.42, z + d * 0.31, 0.135, 0.84, 0.135)
    b(oak, x, y + 0.87, z, w, 0.143, 1)
    b(dark, x, y + 0.66, z, w - 0.1, 0.11, 0.71)
  }
  function logs(x: number, y: number, z: number, width: number) {
    for (let k = 0; k < 3; k++)
      for (let n = 0; n < 3 - k; n++) {
        const Y = y + 0.191 + k * 0.322,
          Z = z + (n - 1 + k * 0.5) * 0.39
        c(k % 2 ? 0x915032 : 0x85412a, x, Y, Z, 0.38, width, 0.38, 0, 0, 1.57)
        for (const s of [-1, 1]) {
          c(0xf2b362, x + s * width * 0.5, Y, Z, 0.303, 0.028, 0.303, 0, 0, 1.57)
          c(0xc37739, x + s * width * 0.505, Y, Z, 0.157, 0.03, 0.157, 0, 0, 1.57)
        }
      }
  }
  function clothRolls(x: number, y: number, z: number, vertical = false) {
    for (let k = 0; k < 5; k++) {
      const h = vertical ? 0.76 + (k % 3) * 0.16 : 0.28,
        X = x + (k - 2) * 0.288
      c(cloth[k], X, y + h * 0.5, z, 0.29, vertical ? h : 0.68, 0.29, vertical ? 0 : 1.57)
      c(
        cream,
        X,
        y + (vertical ? h : 0.14),
        z + (vertical ? 0 : 0.344),
        0.098,
        0.06,
        0.098,
        vertical ? 0 : 1.57,
      )
    }
  }
  function rack(x: number, z: number, y: number, n = 4) {
    for (const s of [-1, 1]) {
      b(wood, x + s * 1.36, y + 1.02, z, 0.09, 2.04, 0.09)
      b(oak, x + s * 1.36, y + 0.087, z, 0.17, 0.15, 0.67)
    }
    c(wood, x, y + 2.02, z, 0.11, 3.06, 0.11, 0, 0, 1.57)
    for (let i = 0; i < n; i++)
      clothPanel(
        x + ((i - (n - 1) * 0.5) * 2.54) / n,
        y + 1.28,
        z,
        2.42 / n,
        1.46,
        cloth[i],
        i !== 2,
      )
  }
  function tools(x: number, y: number, z: number) {
    b(wood, x, y, z, 2.82, 1.06, 0.09)
    for (let k = 0; k < 6; k++) {
      const q = x + (k - 2.5) * 0.44
      b(k % 2 ? cream : 0xf0ad56, q, y - 0.045, z + 0.12, 0.088, 0.74, 0.073, 0, 0, 0.12)
      b(
        k % 2 ? deep : 0xb4cebe,
        q - 0.042,
        y + 0.27,
        z + 0.124,
        0.307,
        k % 2 ? 0.186 : 0.27,
        0.11,
        0,
        0,
        0.12,
      )
    }
  }

  return {
    jar,
    pear,
    bowl,
    stool,
    counter,
    clothRolls,
    clothPanel,
    rack,
    workbench,
    mill,
    logs,
    tools,
  }
}
