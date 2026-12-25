import { type Studio, gold, oak, wood } from './form'

const steel = 0x304b51,
  silver = 0xbad0d2,
  porcelain = 0xfff4d9
// The front of each rail is the pivot for its household's washing.
export const rails = {
  noodleHouse: [-0.73, 4.96, 2.31],
  roastery: [1.96, 4.88, 2.21],
  binderHome: [0.48, 4.86, 2.43],
} as const

function balcony(a: Studio, w: number, site: keyof typeof rails, floor: number) {
  const { b } = a
  const [, top, z] = rails[site]
  const frame = site === 'roastery' ? steel : silver
  b(site === 'roastery' ? 0xedb879 : porcelain, 0, floor, 1, w + 0.44, 0.21, 2 * z - 1.91)
  b(steel, 0, floor - 0.08, z, w + 0.43, 0.09, 0.12)
  for (const s of [-1, 1]) {
    b(frame, (s * w) / 2, top, z - 0.76, 0.08, 0.08, 1.54)
    for (let k = 1; k < 5; k++)
      b(frame, (s * w) / 2, (floor + top) / 2, z - 0.31 * k, 0.046, top - floor, 0.046)
  }
  for (let k = -10; k <= 10; k++)
    b(
      k % 5 ? frame : steel,
      (k * w) / 20,
      (floor + top) / 2,
      z,
      k % 5 ? 0.048 : 0.09,
      top - floor,
      0.06,
    )
  b(frame, 0, top, z, w + 0.14, 0.105, 0.114)
  b(frame, 0, floor + 0.28, z, w + 0.04, 0.052, 0.063)
}

export function brickYard(a: Studio, w: number) {
  const { b } = a
  const fired = [0xaf4933, 0xbc573d, 0x994634, 0xce6845, 0xbb5941]
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.35)
    b(0xe6b892, x, 1.58, 1.59, 1.02, 2.92, 0.45)
    for (let i = 0; i < 13; i++) {
      for (const k of [-1, 1]) {
        const width = k === (i % 2 ? 1 : -1) ? 0.33 : 0.69
        b(
          fired[(i * 3 + k + 2) % 5],
          x + (k * (1.03 - width)) / 2,
          0.32 + i * 0.22,
          1.84,
          width - 0.022,
          0.193,
          0.13,
        )
      }
    }
    b(wood, x, 2.99, 1.86, 1.12, 0.12, 0.36)
    b(steel, x, 0.37, 1.77, 1.11, 0.32, 0.48)
    // Low returns around the open timber yard.
    b(0x9e4332, x, 0.57, 2.18, 0.8, 0.7, 0.78)
    b(0xb76941, x, 0.74, 2.19, 0.84, 0.22, 0.8)
    b(0x747876, x, 0.96, 2.19, 0.94, 0.15, 0.89)
  }
  // Brick infill around the old crossed tools.
  for (let i = 0; i < 5; i++) {
    const n = 9 - i * 2
    for (let j = 0; j < n; j++)
      b(
        fired[(j + 3 * i) % 5],
        -1.5 + (j - (n - 1) / 2) * 0.436,
        3.63 + i * 0.23,
        1.806,
        0.415,
        0.21,
        0.082,
      )
  }
}

export function walkUp(a: Studio, w: number, home = false) {
  const { b, c, plant, roof } = a
  const top = home ? 5.47 : 5.91
  b(home ? 0xf3c591 : 0xe2cfa8, 0, (3 + top) / 2, -1.56, w, top - 3, 4.57)
  if (!home) {
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 24; i++)
        b(
          [porcelain, 0xfff6dc, 0xf7e6bc, 0xfff0ce][(i * 7 + j * j) % 4],
          (i - 11.5) * 0.3,
          3.15 + j * 0.29,
          0.73,
          0.282,
          0.271,
          0.052,
        )
  }
  for (const s of [-1, 1]) {
    const x = s * w * 0.222,
      y = top - 1.07
    const blue = home ? 0x477269 : 0x24669e
    b(blue, x, y, 0.79, 2.72, 1.63, 0.12)
    for (const k of [-1, 1]) {
      const px = x + k * 0.638
      b(k === s ? 0x80c9e0 : 0xbfe8e6, px, y, 0.87, 1.17, 1.386, 0.057)
      b(0xe8ffff, px - 0.19, y, 0.909, 0.126, 1.24, 0.02, 0, 0, -0.47)
      b(0xe8ffff, px + 0.06, y - 0.21, 0.909, 0.055, 0.71, 0.02, 0, 0, -0.47)
    }
    b(blue, x, y + 0.386, 0.936, 2.65, 0.085, 0.07)
    b(porcelain, x, y - 0.84, 0.853, 2.91, 0.127, 0.3)
  }
  c(silver, w / 2 - 0.15, (3 + top) / 2, 0.92, 0.14, top - 3)
  for (const y of [3.51, 4.63, top - 0.29]) c(steel, w / 2 - 0.15, y, 0.92, 0.166, 0.061)
  balcony(a, w, home ? 'binderHome' : 'noodleHouse', 3.14)
  plant(home ? -2.57 : 2.63, 3.24, 1.79, 0.8)
  roof(0, top, -1.66, w + 0.68, 5.19, home ? 0.96 : 0.64)
}

export function coffeeBar(a: Studio, w: number) {
  const { b, o, c, roof, plant, sign } = a
  const pine = 0xedba77
  for (const s of [-1, 1]) {
    b(steel, s * 2.29, 1.78, 1.55, 2.94, 3.08, 0.199)
    for (let k = 0; k < 3; k++) {
      const x = s * (1.36 + 0.933 * k)
      b([0x437984, 0x5c9da6, 0x8bc1ba][k], x, 1.79, 1.67, 0.855, 2.67, 0.08)
      b(0xc3f5e9, x - 0.103, 1.78, 1.72, 0.113, 2.36, 0.022, 0, 0, -0.25)
      b(0xe5ffef, x + 0.07, 1.49, 1.72, 0.042, 1.39, 0.022, 0, 0, -0.25)
    }
    b(steel, s * 2.29, 2.49, 1.76, 2.88, 0.11, 0.1)
    b(pine, s * 0.82, 1.72, 1.72, 0.163, 3.01, 0.31)
    b(pine, s * 3.71, 1.73, 1.76, 0.175, 3.09, 0.32)
    for (let k = 0; k < 4; k++) b(pine, s * 2.29, 0.32 + k * 0.117, 1.749, 2.67, 0.096, 0.154)
  }
  // The drying trays already occupy the pavement below these windows.
  plant(-3.18, 3.58, 1.31, 0.85)
  plant(0.13, 3.58, 1.45, 0.7)
  b(steel, 0, 3.19, 1.81, w + 0.32, 0.38, 0.78)
  sign('咖 啡', 0, 2.82, 2.253, 2.12, 0.664, steel, porcelain)
  c(steel, -2.24, 2.36, 2.034, 1.22, 0.14, 1.22, Math.PI / 2)
  o(gold, -2.24, 2.36, 2.12, 0.61, 0.875, 0.067, 0, 0, -0.61)
  b(wood, -2.24, 2.36, 2.166, 0.06, 0.765, 0.037, 0, 0, -0.61)
  balcony(a, w, 'roastery', 3.48)
  b(pine, 0, 3.15, -1.79, w, 0.82, 4.01)
  roof(0, 3.62, -1.875, w + 0.53, 4.62, 0.6)
  // Roasting drum and black flue visible over the terrace from the square.
  c(steel, -2.69, 4.24, -2.34, 0.61, 2.56)
  for (const y of [4.69, 5.34]) c(silver, -2.69, y, -2.34, 0.694, 0.109)
  c(steel, -2.69, 5.58, -2.34, 0.875, 0.18)
  for (const s of [-1, 1]) b(steel, -1.61 + s * 0.61, 3.948, 1.12, 0.118, 0.813, 0.25)
  c(steel, -2.694, 4.57, 0.685, 0.284, 1.48, 0.284, Math.PI / 2)
  c(steel, -1.61, 5.232, 1.12, 0.412, 0.326)
  c(gold, -1.61, 5.445, 1.12, 0.52, 0.128)
  c(oak, -1.61, 4.57, 1.12, 1.28, 1.859, 1.28, 0, 0, Math.PI / 2)
  for (const s of [-1, 1])
    c(gold, -1.61 + s * 0.674, 4.57, 1.12, 1.332, 0.154, 1.332, 0, 0, Math.PI / 2)
}
