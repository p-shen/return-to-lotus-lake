import { expect, test } from 'vitest'
import { clear, direct, houses, locals, route, slide, start, trees } from '../src/square/plan'
import { streetFree, west } from '../src/sim/streets'

test('the painted paths run beneath leaves and tiles up to the stone rim and shop walls', () => {
  for (const [x, y] of [
    [653, 333],
    [687, 399],
    [645, 546],
    [867, 430],
    [996, 427],
    [311, 248],
  ])
    expect(streetFree(west + x, y), x + ',' + y).toBe(true)
  for (const [x, y] of [
    [666, 442],
    [868, 476],
    [966, 503],
    [308, 329],
  ])
    expect(streetFree(west + x, y)).toBe(false)
})
test('a walker fits beneath the tree crown and the eaves, including the narrow shop alley', () => {
  for (const t of trees) expect(clear(t)).toBe(false)
  const p = { x: -3.55, z: 2 }
  slide(p, 0, -4)
  expect(p.z).toBeGreaterThan(0.69)
  expect(p.z).toBeLessThan(0.78)
  for (const b of houses) {
    expect(clear(b)).toBe(false)
    expect(clear({ x: b.x + b.w / 2 + 0.35, z: b.z })).toBe(true)
  }
  expect(direct({ x: 6.25, z: -3 }, { x: 6.25, z: -8.6 })).toBe(true)
})
test('the chessboard blocks feet but allows talking across the pieces', () => {
  const across = { x: -1.89, z: 0.96 },
    host = { x: -1.89, z: -0.06 }
  expect(direct(across, host)).toBe(false)
  expect(direct(across, host, true)).toBe(true)
  expect(direct({ x: -5, z: -0.1 }, { x: -2.42, z: -0.1 }, true)).toBe(false)
})

test('the water blocks both input methods and the bridge reaches every host', () => {
  const p = { x: 2.8, z: 5 }
  slide(p, 0, 8)
  expect(p.z).toBeLessThan(6.54)
  expect(route(p, { x: 4, z: 10 })).toEqual([])
  for (const from of [start, ...locals.map((a) => a.meet)]) {
    for (const to of locals) {
      let a = from
      const path = route(from, to.meet)
      expect(path.at(-1)).toEqual(to.meet)
      for (const b of path) {
        expect(direct(a, b)).toBe(true)
        a = b
      }
    }
  }
})
