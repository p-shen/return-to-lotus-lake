import * as T from 'three'
import type { Season } from '../sim/calendar'
import type { Wash } from '../sim/lakeside'
import { rails } from './architecture/row'
import { studio, dark, gold, oak, teal, indigo, type Studio } from './architecture/form'
import { washing } from './neighborhood'

function quilt({ b, o }: Studio) {
  b(0xa21e39, 0, -0.693, 0.07, 3.61, 1.64, 0.158)
  b(0xdc2939, 0, -0.69, 0.161, 3.49, 1.48, 0.053)
  b(0xf55448, 0, 0.087, -0.076, 3.58, 0.14, 0.43)
  for (const s of [-1, 1]) {
    b(0xffba65, 0, -0.69 + 0.696 * s, 0.203, 3.42, 0.043, 0.034)
    b(0xffba65, s * 1.671, -0.69, 0.203, 0.043, 1.42, 0.034)
  }
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.133,
      y = -0.67 + Math.sin(i) * 0.108
    for (const s of [-1, 1])
      o(0x387661, x + s * 0.393, y - 0.184, 0.207, 0.267, 0.437, 0.046, 0, 0, -s * 0.64)
    for (let j = 0; j < 8; j++) {
      const t = (j * Math.PI) / 4
      o(
        0xffd3aa,
        x + 0.293 * Math.cos(t),
        y + 0.293 * Math.sin(t),
        0.232,
        0.372,
        0.304,
        0.048,
        0,
        0,
        t,
      )
      o(
        0xfa797a,
        x + 0.198 * Math.cos(t),
        y + 0.198 * Math.sin(t),
        0.263,
        0.272,
        0.236,
        0.045,
        0,
        0,
        t,
      )
    }
    o(0xb92042, x, y, 0.284, 0.384, 0.362, 0.039)
    o(gold, x, y, 0.309, 0.214, 0.207, 0.031)
  }
}
function bamboo({ b }: Studio) {
  b(0x96482c, 0, -0.652, 0.08, 2.69, 1.52, 0.17)
  for (let k = 0; k < 12; k++)
    b(k % 3 === 0 ? 0xe6a551 : 0xffd785, 0, -1.271 + 0.114 * k, 0.18, 2.53, 0.093, 0.057)
  b(0xf5bc69, 0, 0.055, -0.104, 2.66, 0.145, 0.446)
  for (const x of [-1.188, -0.52, 0.52, 1.188]) b(0x9f5731, x, -0.661, 0.218, 0.045, 1.433, 0.015)
}
function school({ b, o }: Studio) {
  const blue = 0x175bd0,
    white = 0xfffdf1
  b(blue, -0.64, -0.672, 0.091, 1.15, 1.443, 0.209)
  b(white, -0.64, -0.399, 0.21, 1.16, 0.614, 0.081)
  b(blue, -0.64, -0.53, 0.273, 0.062, 1.052, 0.04)
  o(0xdc3839, -0.358, -0.43, 0.263, 0.153, 0.153, 0.035)
  b(blue, 1.015, -0.196, 0.115, 1.022, 0.428, 0.217)
  for (const s of [-1, 1]) {
    b(white, -0.64 + s * 0.749, -0.579, 0.117, 0.389, 1.057, 0.198, 0, 0, s * 0.33)
    b(blue, -0.64 + s * 0.857, -0.913, 0.134, 0.386, 0.4, 0.215, 0, 0, s * 0.33)
    b(blue, 1.015 + s * 0.284, -0.973, 0.13, 0.477, 1.501, 0.212, 0, 0, s * 0.06)
    b(white, 1.015 + s * 0.42, -0.961, 0.25, 0.083, 1.432, 0.039, 0, 0, s * 0.06)
    for (const x of [-0.64, 1.015]) b(oak, x + s * 0.41, 0.036, 0.163, 0.097, 0.32, 0.094)
  }
}

function neighbor(shirt: number) {
  const { o, b, finish } = studio()
  const skin = 0xffbb8a
  o(shirt, 0, -0.21, -0.62, 0.92, 1.36, 0.63)
  o(skin, 0, 0.627, -0.614, 0.757, 0.773, 0.719)
  o(dark, 0, 0.838, -0.692, 0.831, 0.58, 0.766)
  o(dark, 0.23, 1.083, -0.77, 0.35, 0.36, 0.384)
  for (const s of [-1, 1]) {
    b(dark, s * 0.121, 0.586, -0.261, 0.059, 0.09, 0.04)
    o(shirt, s * 0.438, 0.031, -0.341, 0.329, 0.313, 0.583)
    o(skin, s * 0.439, 0.148, -0.035, 0.193, 0.217, 0.288)
  }
  return finish()
}

export function laundry(site: Wash, season: Season) {
  const group = new T.Group()
  const a = studio()
  if (site === 'noodleHouse') quilt(a)
  if (site === 'roastery') bamboo(a)
  if (site === 'binderHome') school(a)
  const fabric = site === 'line' ? washing(season) : a.finish()
  if (site === 'line') {
    group.position.copy(fabric.position)
    fabric.position.set(0, 0, 0)
    group.scale.setScalar(17)
  } else {
    const [x, y, z] = rails[site]
    group.position.set(x, y, z + 1.12)
  }
  const person = neighbor(site === 'noodleHouse' ? teal : indigo)
  group.add(fabric, person)
  const size = site === 'line' ? 1 / 17 : 1
  return {
    group,
    update(progress: number, time: number) {
      group.visible = progress < 1
      if (!group.visible) return
      person.visible = progress > 0
      const fold = progress ** 2
      fabric.scale.set(size * (1 - 0.69 * progress), size * (1 - 0.67 * progress), size)
      fabric.rotation.x = -(site === 'line' ? 0.19 : 0.067) * Math.sin(time * 1.73)
      fabric.position.set(0, 0.36 * progress, -fold * 0.83)
      person.position.z = -fold * 0.44
      fabric.updateMatrix()
      person.updateMatrix()
    },
  }
}
