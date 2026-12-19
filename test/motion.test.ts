import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { createClock } from '../src/runtime'
import { advance, boot, current, mode, preview, ready, restore, travel } from '../src/game/session'
import { decode, encode } from '../src/save'
import { free, move, nearby, streetCast } from '../src/sim/map'
import { doorstep, gates, plaza, streetPoint, west } from '../src/sim/streets'
import { apply, walk } from '../src/sim/world'
import { summer } from './next'

const outside = () => ({ ...apply(summer(), { type: 'townWalk' }), ...plaza })

test('keyboard and click travel use active milliseconds, including frames between shop ticks', async () => {
  await boot()
  ready()
  const start = outside()
  for (const pace of [1, 0.5] as const) {
    preview(start)
    await restore()
    mode('live')
    const clock = createClock()
    clock.frame(0, pace)
    const frame = (now: number, dx: number) =>
      advance(clock.frame(now, pace), dx, 0, clock.activeMs)
    frame(16, -1)
    expect(current().tick).toBe(start.tick)
    expect(current().x).toBeCloseTo(start.x - 1.92)
    frame(100, -1)
    expect(current().x).toBeCloseTo(start.x - 12)
    travel(start.x - 60, start.y)
    frame(200, 0)
    expect(current().x).toBeCloseTo(start.x - 24)
    expect(current().tick - start.tick).toBe(4 * pace)
    const saved = current()
    clock.pause('hidden', true)
    frame(203, 0)
    clock.pause('hidden', false)
    frame(4000, 0)
    frame(8000, 0)
    expect(current()).toBe(saved)
    frame(8010, 1)
    expect(current().x).toBeCloseTo(saved.x + 1.2)
  }
})

test('feet stop at the camphor planter, café tables, shop steps and east house', () => {
  for (const [x, y] of [
    [670, 489],
    [302, 566],
    [476, 550],
    [1319, 465],
    [864, 547],
    [647, 234],
    [707, 237],
  ]) {
    expect(free(west + x, y), x + ',' + y).toBe(false)
  }
  let p = doorstep('camphor')
  for (let i = 0; i < 60; i++) p = move(p, 0, -1, 0.75)
  expect(p.y).toBeGreaterThan(496)
  expect(p.y).toBeLessThan(498)
  expect(nearby(p)?.id).toBe('camphor')
  expect(free(west + 676, 234)).toBe(true)
})

test.each(gates)('the closed $name stops a walk in front of the doors', (g) => {
  let w = { ...outside(), ...streetPoint(g.x, g.y + 14) }
  expect(free(w.x, w.y)).toBe(true)
  for (let i = 0; i < 50; i++) w = walk(w, 0, -1, undefined, 1)
  expect(w.y).toBe(g.y + 11)
  expect(nearby(w)).toBeUndefined()
})

test('a prior walk on a newly solid pixel resumes safely, water remains invalid', () => {
  const original = outside()
  const raw = JSON.parse(encode(original, 45))
  Object.assign(raw.world, streetPoint(670, 489))
  expect(decode(JSON.stringify(raw))).toEqual({
    world: { ...original, ...doorstep('camphor') },
    version: 2,
    revision: 45,
  })
  Object.assign(raw.world, streetPoint(1320, 467))
  const loaded = decode(JSON.stringify(raw))!.world
  expect(free(loaded.x, loaded.y)).toBe(true)
  expect(decode(encode(loaded, 46))?.world).toEqual(loaded)
  Object.assign(raw.world, streetPoint(612, 703))
  expect(decode(JSON.stringify(raw))).toBeNull()
})

test('standing hosts stay on the pavement at all times of day', () => {
  const start = outside()
  for (const tick of [0, 9000, 16000, 24500, 28800]) {
    for (const p of streetCast({ ...start, tick })) {
      if (p.id !== 'gallery') expect(free(p.x, p.y), p.name + ' at ' + p.id).toBe(true)
    }
  }
})
