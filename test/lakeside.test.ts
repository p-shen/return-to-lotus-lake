import { test, expect } from 'vitest'
import * as T from 'three'
import { minute } from '../src/content'
import { landing, washingTime } from '../src/sim/lakeside'
import { lakeCrops, lakeArt } from '../src/square/lakeArt'
import { lakeside } from '../src/square/lakeside'
import { release } from '../src/square/release'
import { summer } from './next'

test('summer unloading, splitting and shelling all stay west of the passenger aisle', () => {
  const start = summer()
  const dock = new T.Group()
  const display = lakeside(start, false)
  display.shore(dock)
  const boat = display.layers.get('pods')!
  const crop = lakeCrops.find((c) => c.site === 'pods')!
  for (const [time, phase] of [
    [0, 'unload'],
    [119, 'unload'],
    [120, 'split'],
    [329, 'split'],
    [330, 'shells'],
    [479, 'shells'],
    [480, undefined],
  ] as const) {
    const w = { ...start, tick: time * minute }
    expect(landing(w)).toBe(phase)
    expect(lakeArt(w, crop)).toBe(phase && 'shore-pods-' + phase)
    display.update(w, false)
    expect(boat.visible).toBe(!!phase)
    expect(display.target.hidden).toBe(!phase)
    expect(new T.Box3().setFromObject(boat).max.x).toBeLessThan(355)
  }
  release(dock)
})

test('washing comes in house by house before the wet day and stays in during rain and snow', () => {
  const w = summer()
  const when = (day: number, m: number) => ({ ...w, day: w.day + day - 1, tick: m * minute })
  const outdoor = lakeCrops.filter((c) => c.site !== 'pods')
  const all = (day: number, m: number) => outdoor.map((c) => lakeArt(when(day, m), c))
  expect(all(1, 610).every(Boolean)).toBe(true)
  expect(all(1, 760).some(Boolean)).toBe(false)
  for (const d of [2, 5, 18]) {
    expect(washingTime(when(d, 574), 'noodleHouse')).toBe(0.5)
    expect(washingTime(when(d, 574), 'roastery')).toBe(0)
    expect(washingTime(when(d, 589), 'binderHome')).toBeGreaterThan(0)
    expect(all(d, 607).some(Boolean)).toBe(false)
    expect(all(d + 1, 0).some(Boolean)).toBe(false)
    expect(all(d + 1, 510).some(Boolean)).toBe(false)
    expect(all(d + 2, 15).every(Boolean)).toBe(true)
  }
})
