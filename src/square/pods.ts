import * as T from 'three'
import { type Studio, studio, wood, oak, cream, dark, teal, indigo } from './architecture/form'
import type { landing } from '../sim/lakeside'

const cane = 0xeaa854,
  leaf = 0x5c9a31,
  green = 0xb5df48,
  milk = 0xfff8c9
function pod(a: Studio, x: number, y: number, z: number, r: number, empty = false) {
  const { j, c, o } = a
  j(empty ? 0x87953b : leaf, x, y, z, r * 2, r)
  c(empty ? 0xb2b24d : green, x, y + r * 0.52, z, r * 2, r * 0.12)
  for (let k = 0; k < 6; k++) {
    const u = x + (k ? Math.sin(k * 1.257) * r * 0.607 : 0)
    const v = z + (k ? Math.cos(k * 1.257) * r * 0.607 : 0)
    o(empty ? 0x5e6126 : 0x416c21, u, y + r * 0.596, v, r * 0.426, r * 0.115)
    if (!empty) o(0xe4f477, u, y + r * 0.618, v, r * 0.256, r * 0.181)
  }
}
function basket(a: Studio, x: number, y: number, z: number, count: number) {
  const { j, c } = a
  j(cane, x, y + 4, z, 24, 9)
  for (let k = 0; k < 3; k++)
    c(k === 2 ? cream : wood, x, y + 1 + k * 3.54, z, 17.8 + 3.2 * k, 0.97)
  c(wood, x, y + 8.66, z, 22, 0.42)
  for (let k = 0; k < count; k++)
    pod(a, x + Math.cos(2.4 * k) * 6, y + 10 + 1.52 * k, z + Math.sin(2.4 * k) * 6, 5.26)
}

export function podBoat() {
  const group = new T.Group()
  group.position.set(278, 0, 654)
  const a = studio()
  const { b, c, o } = a
  for (let k = -6; k <= 6; k++) {
    const d = 38 - 0.78 * k * k,
      x = k * 7.5
    b(k % 2 ? oak : 0xc28041, x, 1.1, 0, 7.54, 5, d)
    for (const s of [-1, 1]) {
      b(wood, x, 5, (s * d) / 2, 7.61, 7 + k * k * 0.21, 3.41)
      b(cane, x, 8.6 + k * k * 0.105, (s * d) / 2, 7.61, 1.38, 3.68)
    }
    if (k % 3 === 0) b(0xe4a767, x, 8.44, 0, 5.12, 2.4, d)
  }
  b(wood, -29, 10, -8, 62, 1.78, 2.09, 0, 0.26)
  b(oak, -54, 10, -1.35, 14, 1.87, 5.71, 0, 0.26)
  // A removable platform over the water, flush against the west edge of the pier.
  for (let k = 0; k < 9; k++) b(k % 2 ? 0xdf994d : 0xe6aa61, 52 + k * 2.277, 2, -4, 2.22, 5, 49)
  for (const x of [52, 68]) c(wood, x, 3, 19, 4, 11)
  c(wood, 52, 10, -14, 12, 12)
  c(0xb44027, 52, 16, -14, 15, 2)
  // Seated seller in a straw sun hat.
  const skin = 0xffbe83
  for (const s of [-1, 1]) {
    o(indigo, 52 + s * 4, 14, -8, 6, 9, 12)
    o(dark, 52 + s * 4, 7, -4, 6, 3, 7)
    o(teal, 52 + s * 7, 23, -10, 6, 7, 9)
  }
  o(teal, 52, 22, -14, 16, 17, 12)
  o(dark, 52, 33, -15, 16, 16, 15)
  o(skin, 52, 32, -12, 15, 14, 14)
  for (const s of [-1, 1]) o(dark, 52 + s * 2.85, 32, -5.32, 1.47, 2.13, 1.24)
  c(0xbf7c35, 52, 38, -19, 26, 1.38)
  for (let i = 0; i < 5; i++)
    c(i === 2 ? 0xb46e2e : 0xffce68, 52, 39 + i * 1.14, -19, 25 - i * 5, 1.57)
  basket(a, 7, 6, -4, 4)
  basket(a, 62, 4, 11, 2)
  group.add(a.finish())

  const dawn = studio(),
    mid = studio(),
    noon = studio()
  basket(dawn, -25, 5, 0, 5)
  basket(mid, -25, 5, 0, 2)
  basket(noon, -25, 5, 0, 0)
  for (const batch of [mid, noon]) {
    batch.j(0x186881, 31, 11, 4, 24, 11)
    batch.c(cream, 31, 16, 4, 24, 1.44)
    for (let k = 0; k < 23; k++)
      batch.o(
        milk,
        31 + Math.cos(k * 2.4) * Math.sqrt(k) * 2,
        19 - k * 0.097,
        4 + Math.sin(k * 2.4) * Math.sqrt(k) * 2,
        3.87,
        3.6,
      )
    pod(batch, 49, 7, 9, 5, true)
  }
  for (let k = 0; k < 5; k++) {
    pod(noon, 6 + k * 7, 7 + (k % 2) * 1.29, 12 + (k % 2) * 4, 4.62, true)
    noon.b(leaf, 45 + k * 2.6, 6, 16 - k, 2, 2, 8, 0, k * 0.87)
  }
  for (let k = 0; k < 25; k++)
    noon.o(
      k % 3 ? milk : green,
      51 + Math.cos(k * 2.4) * Math.sqrt(k) * 2,
      6 + (k % 2),
      7 + Math.sin(k * 2.4) * Math.sqrt(k) * 2,
      2.96,
      1.9,
      2.11,
    )
  const phases = { unload: dawn.finish(), split: mid.finish(), shells: noon.finish() }
  const load = studio()
  basket(load, 0, 0, 0, 3)
  const lift = load.finish()
  group.add(...Object.values(phases), lift)
  const hands = [-1, 1].map((s) => {
    const hand = studio()
    hand.o(skin, 0, 0, 0, 4.85, 5.79, 6.43)
    hand.j(leaf, -s * 2, 1, 2.6, 6, 4)
    hand.c(green, -s * 2, 3.17, 2.6, 6, 0.48)
    for (const dx of [-1, 1]) hand.o(milk, -s * 2 + dx, 3.5, 2.6, 1.52, 1.52)
    return hand.finish()
  })
  group.add(...hands)
  return {
    group,
    update(phase: ReturnType<typeof landing>, time: number) {
      group.visible = !!phase
      if (!phase) return
      for (const [key, m] of Object.entries(phases)) m.visible = phase === key
      const reach = (1 - Math.cos(time * 1.5)) * 0.5
      lift.visible = phase === 'unload'
      lift.position.set(30 + 13 * reach, 8 + 6 * Math.sin(reach * Math.PI), 6)
      lift.updateMatrix()
      hands.forEach((hand, i) => {
        const s = i ? 1 : -1
        const liftBasket = phase === 'unload'
        hand.position.set(
          liftBasket ? 43 + 3 * reach + s * 7 : 52 + s * (4 + reach * 3),
          liftBasket ? 19 + reach * 3 : 23 - reach * 2,
          -3 + reach * 2,
        )
        hand.rotation.z = liftBasket ? 0 : -s * reach * 0.44
        hand.updateMatrix()
      })
    },
  }
}
