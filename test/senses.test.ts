import { dateLabel } from '../src/sim/calendar'
import { summer, counter, processBatch, visit } from './next'
import { test, expect } from 'vitest'
import { createClock } from '../src/runtime'
import { readSettings } from '../src/game/settings'
import { soundscape, makeTrack, sampleRate, lastCue } from '../src/game/sound'
import { light, effects, atmosphere } from '../src/game/atmosphere'
import { begun, walk, play, tick, breakfast, serve, reload } from './play'
import { minute, night } from '../src/content'

test('the lake and courtyard trade places in the mix while muted buses remain silent', () => {
  const a = begun(),
    b = walk(a, 'bench')
  const settings = readSettings(null, true)
  expect(settings.reduced).toBe(true)
  expect(readSettings('bad', true)).toEqual(settings)
  expect(readSettings('{"music":101}', true)).toEqual(settings)
  const near = soundscape(a, settings, true),
    far = soundscape(b, settings, true)
  expect(near.kitchen).toBeGreaterThan(far.kitchen)
  expect(near.water).toBeLessThan(far.water)
  expect(near.music).toBeGreaterThan(0)
  expect(soundscape(a, { ...settings, music: 0 }, true)).toEqual({ ...near, music: 0 })
  expect(soundscape(a, { ...settings, ambience: 0 }, true)).toMatchObject({
    water: 0,
    kitchen: 0,
    signal: 0,
  })
  expect(Object.values(soundscape(b, settings, false)).every((n) => n === 0)).toBe(true)
})

test('the morning, evening and night washes change without advancing effects while paused', () => {
  expect(light(300 * minute).night).toBe(0)
  expect(light(720 * minute).gold).toBeGreaterThan(0.1)
  expect(light(night).night).toBeGreaterThan(0.35)
  const steaming = play(begun(), { type: 'batch', method: 'tuanzi' })
  const later = tick(steaming, 30)
  expect(effects(later, false).steam).toContain('Steamer')
  expect(effects(later, false).phase).not.toEqual(effects(steaming, false).phase)
  expect(effects(later, true).phase).toEqual(effects(steaming, true).phase)
  expect(effects(tick(later, 570), false).steam).toHaveLength(0)
  const dialog = play(later, { type: 'panel', page: 'counter' })
  expect(effects(tick(dialog, 600), false)).toEqual(effects(dialog, false))
})

test('a bell follows the change of receipt once, never the rendering of an existing sale', () => {
  const offered = breakfast(),
    paid = serve(offered)
  expect(lastCue(offered, paid)).toBe('bell')
  expect(lastCue(paid, reload(paid))).toBeNull()
  expect(lastCue(undefined, paid)).toBeNull()
  expect(lastCue(paid, play(paid, { type: 'rest' }))).toBeNull()
})

test.each([
  'water',
  'kitchen',
  'music',
  'bell',
  'lid',
  'eaves',
  'dusk',
  'workshop',
  'knock',
  'brass',
  'call',
  'echo',
] as const)('the original %s track is audible, finite and has headroom', (name) => {
  const samples = makeTrack(name)
  expect(samples.length).toBeGreaterThan(sampleRate * 0.2)
  let peak = 0,
    sum = 0
  for (const x of samples) {
    peak = Math.max(peak, Math.abs(x))
    sum += x * x
  }
  expect(peak).toBeLessThan(0.92)
  expect(Math.sqrt(sum / samples.length)).toBeGreaterThan(0.003)
  expect(Math.abs(samples[0])).toBeLessThan(0.001)
  expect(Math.abs(samples.at(-1)!)).toBeLessThan(0.001)
})

test('a relaxed day uses the same ticks at half speed and keeps the pause rule', () => {
  const clock = createClock()
  clock.frame(0, 0.5)
  expect(clock.frame(99, 0.5)).toBe(0)
  expect(clock.frame(100, 0.5)).toBe(1)
  clock.pause('menu', true)
  expect(clock.frame(110, 0.5)).toBe(0)
  clock.pause('menu', false)
  expect(clock.frame(10000, 0.5)).toBe(0)
  expect(clock.frame(10100, 0.5)).toBe(1)
})

test('canal weather follows the same frozen clock and a quiet winter has no summer fireflies', () => {
  const a = summer()
  const rainy = play(a, { type: 'rest' }, { type: 'rest' })
  expect(effects(rainy, false).weather).toBe('rain')
  const settings = readSettings(null, true)
  expect(soundscape(a, settings, true).eaves).toBe(0)
  expect(soundscape(rainy, settings, true).eaves).toBeGreaterThan(0)
  expect(soundscape(rainy, settings, false).eaves).toBe(0)
  expect(soundscape(rainy, { ...settings, ambience: 0 }, true).eaves).toBe(0)
  const evening = play(a, { type: 'panel', page: 'home' }, { type: 'dusk' })
  expect(soundscape(a, settings, true).dusk).toBe(0)
  expect(soundscape(evening, settings, true).dusk).toBeGreaterThan(0)
  expect(soundscape(evening, settings, false).dusk).toBe(0)
  const paused = play(rainy, { type: 'panel', page: 'journal' })
  expect(effects(tick(paused, 1800), false)).toEqual(effects(paused, false))
  let later = rainy
  for (let i = 0; i < 16; i++) later = play(later, { type: 'rest' })
  expect(effects(later, false)).toMatchObject({ weather: 'snow', fireflies: false })
  expect(dateLabel(later)).toContain('Snow')
  expect(soundscape(later, settings, true).eaves).toBe(0)
  const snowy = play(later, { type: 'panel', page: 'home' }, { type: 'dusk' })
  expect(soundscape(snowy, settings, true).dusk).toBe(0)
  expect(effects(a, true)).toMatchObject({ weather: 'clear', fireflies: true, phase: 0 })
})

test('a workshop finishing across the canal signals once, then stays quiet on reload', () => {
  const garden = play(visit(summer(), 'allotment'), { type: 'reap', plot: 'tea' })
  const working = play(processBatch(counter(garden), 'yellowTea'), { type: 'cross' })
  const finished = play(working, { type: 'wait' })
  expect(lastCue(working, finished)).toBe('workshop')
  expect(lastCue(finished, reload(finished))).toBeNull()
})

test('at 22:00 the marker still follows the player from the counter to the bench', () => {
  const pointers: number[] = []
  const ink = {
    setDepth() {
      return this
    },
    setPosition() {
      return this
    },
    clear() {
      return this
    },
    fillStyle() {
      return this
    },
    fillRect() {
      return this
    },
    fillCircle() {
      return this
    },
    fillEllipse() {
      return this
    },
    lineStyle() {
      return this
    },
    lineBetween() {
      return this
    },
    strokeCircle() {
      return this
    },
    fillTriangle(x: number) {
      pointers.push(x)
      return this
    },
  }
  const scene = { add: { graphics: () => ink } }
  const draw = atmosphere(scene as unknown as Parameters<typeof atmosphere>[0])
  const dark = tick(begun(), night)
  const moved = walk(dark, 'bench')
  expect(moved.tick).toBe(dark.tick)
  draw(dark, false)
  draw(moved, false)
  expect(pointers).toHaveLength(2)
  expect(pointers[1]).toBeGreaterThan(pointers[0])
})
