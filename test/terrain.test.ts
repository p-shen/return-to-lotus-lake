import { test, expect } from 'vitest'
import {
  streetPoint,
  streetFree,
  streetRoute,
  straight,
  west,
  plaza,
  gates,
  surfaceAt,
  outdoors,
} from '../src/sim/streets'
import { move, free, nearby, route } from '../src/sim/map'
import { walk } from '../src/sim/world'
import { summer } from './next'
import { entrances } from '../src/sim/terrain'

test('grass is open for keyboard and pointer routes, including behind the roof line', () => {
  for (const [x, y] of [
    [63, 86],
    [257, 361],
    [653, 286],
    [833, 224],
    [1435, 589],
    [539, 976],
    [890, 194],
  ]) {
    const end = streetPoint(x, y)
    expect(streetRoute(plaza, end).at(-1), x + ',' + y).toEqual(end)
    expect(move(end, 1, 0).x).toBeGreaterThan(end.x)
  }
  expect(straight(streetPoint(804, 201), streetPoint(907, 240), 0)).toBe(true)
})
test('only tree trunks, solid walls and the locked gates stop a walker on land', () => {
  for (const [x, y] of [
    [515, 313],
    [46, 516],
    [242, 309],
    [1319, 465],
    [985, 929],
    [1422, 846],
    [951, 290],
  ]) {
    expect(streetFree(west + x, y), x + ',' + y).toBe(false)
  }
  expect(streetFree(west + 532, 313)).toBe(true)
  expect(streetFree(west + 342, 253)).toBe(true)
  for (const g of gates) {
    const p = streetPoint(g.x, 310)
    expect(streetRoute(plaza, p)).toEqual([])
    expect(streetFree(p.x, p.y, g.bit)).toBe(true)
    expect(streetFree(p.x + 24, p.y, g.bit)).toBe(false)
  }
})
test('promenade replaces the outdoor table, with walkable boards and intact banks', () => {
  for (const [x, y] of [
    [1128, 718],
    [1103, 739],
    [1154, 701],
    [1288, 674],
    [1428, 963],
    [1364, 945],
    [397, 646],
    [403, 796],
    [500, 649],
    [175, 855],
  ]) {
    expect(streetFree(west + x, y), x + ',' + y).toBe(true)
  }
  for (const [x, y] of [
    [1109, 626],
    [1444, 709],
    [443, 706],
    [400, 768],
    [690, 841],
    [1455, 974],
    [1050, 762],
    [1190, 661],
  ]) {
    expect(streetFree(west + x, y), x + ',' + y).toBe(false)
  }
})
test('actual entrances work even where an activity also has a host at a garden gate', () => {
  expect(nearby(streetPoint(1205, 225))?.id).toBe('brewer')
  expect(nearby(streetPoint(358, 367))?.id).toBe('tailor')
})
test('close views allow steps out onto piers, while open water and posts stay solid', () => {
  for (const [x, y] of [
    [460, 491],
    [1125, 416],
    [1390, 459],
    [1686, 372],
    [2140, 421],
  ]) {
    expect(free(x, y), x + ',' + y).toBe(true)
    expect(route({ x, y: 336 }, { x, y }).at(-1)).toEqual({ x, y })
  }
  for (const [x, y] of [
    [404, 485],
    [1040, 416],
    [1340, 459],
    [1650, 456],
    [2430, 421],
  ])
    expect(free(x, y)).toBe(false)
})

test('a step at each new lane boundary and each original saved exit returns to town', () => {
  const w = summer()
  for (const [x, dx] of [
    [19, -1],
    [90, -1],
    [926, 1],
    [914, 1],
    [1010, -1],
    [1028, -1],
    [1835, 1],
    [1860, 1],
    [1944, -1],
    [1950, -1],
    [2840, 1],
    [2850, 1],
  ]) {
    const p = { ...w, x, y: 325 }
    expect(free(p.x, p.y)).toBe(true)
    expect(outdoors(walk(p, dx, 0))).toBe(true)
  }
})
test('footstep sounds follow the ground, independent of walkability', () => {
  expect(surfaceAt(streetPoint(63, 86))).toBe('grass')
  expect(surfaceAt(streetPoint(1128, 718))).toBe('wood')
  expect(surfaceAt(streetPoint(87, 704))).toBe('stone')
  expect(surfaceAt(plaza)).toBe('stone')
  expect(surfaceAt({ x: 460, y: 491 })).toBe('wood')
})

test('shopfronts and home entries can be approached at the actual doorstep', () => {
  for (const { site, x, y } of entrances) {
    const point = streetPoint(x, y)
    expect.soft(streetFree(point.x, point.y), site).toBe(true)
    expect.soft(streetRoute(plaza, point).at(-1), site).toEqual(point)
    expect.soft(nearby(point)?.id, site).toBe(site)
  }
})
test('narrow clearances behind the island tea stools are reachable in both directions', () => {
  const p = streetPoint(1514, 895)
  for (const [start, end] of [
    [plaza, p],
    [p, plaza],
  ]) {
    const path = streetRoute(start, end)
    expect(path.at(-1)).toEqual(end)
    let at = start
    for (const next of path) {
      expect(straight(at, next, 0)).toBe(true)
      at = next
    }
  }
})
