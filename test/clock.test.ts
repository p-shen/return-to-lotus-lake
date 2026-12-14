import { minute } from '../src/content'
import { begun, play, breakfast } from './play'
import { test, expect } from 'vitest'
import { createClock } from '../src/runtime'
import { step, nearby, apply } from '../src/sim/world'

test('overlapping pauses discard elapsed time and partial ticks', () => {
  const clock = createClock()
  clock.frame(0)
  clock.frame(49)
  clock.pause('dialogue', true)
  clock.pause('hidden', true)
  clock.pause('hidden', false)
  expect(clock.frame(60000)).toBe(0)
  clock.pause('dialogue', false)
  expect(clock.frame(60001)).toBe(0)
  expect(clock.frame(60050)).toBe(0)
  expect(clock.frame(60051)).toBe(1)
  expect(clock.frame(90000)).toBe(0)
})
test('24 active minutes stop at 22:00', () => {
  let w = begun()
  for (let i = 0; i < 28801; i++) w = step(w, 0, 0)
  expect(w.tick).toBe(28800)
})
test('reach the garden and stop at the bed', () => {
  let w = begun()
  for (let i = 0; i < 12; i++) w = step(w, 0, -1)
  for (let i = 0; i < 100; i++) w = step(w, 1, 0)
  expect(nearby(w)?.name).toBe('Kitchen garden')
  expect(w.x).toBeLessThan(705)
})

test('staying out for lanterns is an explicit wait that finishes work without ending a day or a live shift', () => {
  const start = begun()
  expect(apply(start, { type: 'dusk' })).toBe(start)
  const brewing = play(start, { type: 'batch', method: 'tuanzi' }, { type: 'panel', page: 'home' })
  const after = play(brewing, { type: 'dusk' })
  expect(after.tick).toBe(810 * minute)
  expect(after.day).toBe(1)
  expect(after.lots[0].qty).toBe(4)
  expect(after.panel).toBe('')
  const playing = play(breakfast(), { type: 'panel', page: 'home' })
  expect(apply(playing, { type: 'dusk' })).toBe(playing)
  const already = play(after, { type: 'panel', page: 'home' })
  expect(apply(already, { type: 'dusk' })).toBe(already)
})
