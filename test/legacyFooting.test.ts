import { test, expect } from 'vitest'
import { decode, encode } from '../src/save'
import { free, nearby } from '../src/sim/map'
import { doorstep, streetPoint } from '../src/sim/streets'
import { begun, reload } from './play'
import { summer } from './next'

test('a first-chapter save beside the supplier recovers in either envelope', () => {
  for (const version of [1, 2]) {
    const raw = JSON.parse(encode(begun(), 8))
    raw.version = version
    if (version === 1) delete raw.world.town
    Object.assign(raw.world, { x: 120, y: 440.5, panel: 'supplier' })
    expect(free(raw.world.x, raw.world.y)).toBe(false)
    const resumed = decode(JSON.stringify(raw))
    expect(resumed?.revision).toBe(8)
    const w = resumed!.world
    expect(nearby(w)?.id).toBe('supplier')
    expect(w.panel).toBe('supplier')
    expect(reload(w)).toEqual(w)
  }
})

test.each([
  [807, 404, 'terrace'],
  [1330, 340, 'bridge'],
  [1315, 337, 'landing'],
] as const)('close view at %i, %i keeps the original interaction', (x, y, panel) => {
  const raw = JSON.parse(encode(summer(), 12))
  delete raw.world.town.pastimes
  Object.assign(raw.world, { x, y, panel })
  expect(free(x, y)).toBe(false)
  expect(nearby(raw.world)?.id).toBe(panel)
  const w = decode(JSON.stringify(raw))!.world
  expect(nearby(w)?.id).toBe(panel)
  expect(w.panel).toBe(panel)
  expect(reload(w)).toEqual(w)
})

test.each([
  [129, 989, 'nets'],
  [496, 571, 'quay'],
  [833, 549, 'bank'],
  [1059, 225, 'brewer'],
  [1405, 983, 'teaIsle'],
] as const)('old %i, %i was walkable but the nearest doorway changed', (x, y, panel) => {
  const original = { ...summer(), ...doorstep(panel), panel }
  const raw = JSON.parse(encode(original, 14))
  delete raw.world.town.pastimes
  Object.assign(raw.world, streetPoint(x, y))
  expect(free(raw.world.x, raw.world.y)).toBe(true)
  expect(nearby(raw.world)?.id).not.toBe(panel)
  expect(decode(JSON.stringify(raw))?.world).toEqual(original)
  raw.world.panel = ''
  expect(decode(JSON.stringify(raw))?.world).toMatchObject(streetPoint(x, y))
})

test('invalid locations and unrelated corruption still block an import', () => {
  const raw = JSON.parse(encode(summer(), 2))
  Object.assign(raw.world, streetPoint(833, 549), { panel: 'bank' })
  expect(decode(JSON.stringify(raw))).toBeNull()
  raw.world.panel = ''
  delete raw.world.town.pastimes
  for (const point of [{ x: 120, y: 434 }, { x: 1300, y: 340 }, streetPoint(612, 703)]) {
    Object.assign(raw.world, point)
    expect(decode(JSON.stringify(raw))).toBeNull()
  }
  Object.assign(raw.world, streetPoint(833, 549), { panel: 'bank', tick: -1 })
  expect(decode(JSON.stringify(raw))).toBeNull()
})
