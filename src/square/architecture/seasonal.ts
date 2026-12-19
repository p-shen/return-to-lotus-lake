import type { Season } from '../../sim/calendar'
import type { Address } from '../../sim/streets'
import { type Studio, cream, wood, gold } from './form'

export const flowers = { spring: 0xff9eb1, summer: 0xffd04f, autumn: 0xff8333, winter: 0xf8fcff }
export const cloth = { spring: 0xd66179, summer: 0x17837f, autumn: 0xc06426, winter: 0x98553c }
export const foliage = { spring: 0x9bd244, summer: 0x5aa045, autumn: 0xad7725, winter: 0x6aa090 }

// Attach decorations to the same instance buffers as each shop. They follow
// the roof when it fades or lifts and never hang in front of a cutaway.
export function displays(a: Studio, site: Address, w: number, season: Season, festival: boolean) {
  const { b, o, l, c, lantern } = a
  if (site === 'pavilion') return
  for (const side of [-1, 1]) {
    const x = 0.328 * side * w
    if (site === 'teaIsle' || site === 'supplier' || (site === 'cottage' && side > 0)) {
      b(wood, x, 1.199, 1.858, 1.891, 0.256, 0.567)
      for (let k = -2; k <= 2; k++) {
        l(foliage[season], x + k * 0.34, 1.379, 1.859, 0.483, 0.39, 0.439)
        o(k % 2 ? cream : flowers[season], x + k * 0.34, 1.517, 1.922, 0.292, 0.278)
      }
    }
    if (site === 'counter') {
      for (let k = -2; k <= 2; k++)
        o(k % 2 ? flowers[season] : cream, x + k * 0.408, 1.481, 2.015, 0.332, 0.225)
    }
    if (site === 'noodleHouse') {
      for (let k = -2; k <= 2; k++)
        o(k % 2 ? flowers[season] : cream, x + k * 0.388, 3.604, 2.342, 0.271, 0.246)
    }
    if (site === 'loom' || site === 'tailor') {
      const z = site === 'tailor' ? 2.773 : 2.021
      b(cloth[season], x, 2.066, z, 1.685, 0.105, 0.051)
      for (const s of [-1, 1]) c(gold, x + s * 0.785, 1.964, z, 0.068, 0.245)
    }
    if (festival) {
      b(wood, 0.442 * side * w, 2.677, 2.072, 0.1, 0.12, 1.333)
      lantern(0.442 * side * w, 2.196, 2.712, cloth[season], 0.932)
    }
  }
}
