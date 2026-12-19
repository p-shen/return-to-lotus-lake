import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import {
  advance,
  boot,
  clock,
  current,
  mode,
  preview,
  ready,
  restore,
  travel,
  useHud,
  walkingPath,
} from '../src/game/session'
import { streetCast, withinEarshot } from '../src/sim/townLife'
import { plaza } from '../src/sim/streets'
import { summer } from './next'

test('a pointer visit catches the moving neighbor in earshot and pauses, independent of saves', async () => {
  await boot()
  ready()
  const start = { ...summer(), ...plaza, tick: 447 }
  preview(start)
  await restore()
  mode('live')
  const walker = streetCast(start).find(
    (p) => p.moving && Math.hypot(p.x - start.x, p.y - start.y) > 180,
  )!
  expect(walker).toBeTruthy()
  travel(walker.x, walker.y - 22)
  expect(walkingPath().length).toBeGreaterThan(0)
  advance(1, 1, 0)
  expect(walkingPath()).toHaveLength(0)
  const p = streetCast(current()).find((p) => p.name === walker.name)!
  travel(p.x, p.y - 22)
  for (let tick = 0; tick < 550 && useHud.getState().mode === 'live'; tick++) advance(1, 0, 0)
  expect(useHud.getState().mode).toBe('greeting')
  expect(useHud.getState().guest?.name).toBe(walker.name)
  expect(withinEarshot(current(), useHud.getState().guest!)).toBe(true)
  expect(clock.frame(1000)).toBe(0)
  expect(clock.frame(1100)).toBe(0)
  mode('live')
  expect(clock.frame(1200)).toBe(0)
  expect(clock.frame(1300)).toBe(2)
})
