import { test, expect } from 'vitest'
import { minute, night } from '../src/content'
import { streetCast } from '../src/sim/map'
import { streetPoint, streetFree } from '../src/sim/streets'
import { shopOpen, occupants, withinEarshot } from '../src/sim/townLife'
import { summer } from './next'
import { reload } from './play'

test('walking a school route, visiting the waterfront and keeping one position on reload', () => {
  const start = summer()
  const at = (n: number) => streetCast({ ...start, tick: n * minute })
  expect(at(15).some((p) => p.moving)).toBe(true)
  expect(at(90).find((p) => p.name === 'Pupil')).toMatchObject({ id: 'school', moving: false })
  expect(at(810).some((p) => p.id === 'gallery')).toBe(true)
  const world = { ...start, tick: 14 * minute }
  expect(streetCast(reload(world))).toEqual(streetCast(world))
})
test('trade hours and evening returns are a function of the clock', () => {
  const w = summer()
  expect(shopOpen(w, 'joinery')).toBe(true)
  expect(shopOpen({ ...w, tick: 780 * minute }, 'joinery')).toBe(false)
  expect(shopOpen({ ...w, tick: 780 * minute }, 'noodleHouse')).toBe(true)
  expect(occupants({ ...w, tick: night }, 'binderHome')).toContain('Bookbinder')
  expect(occupants({ ...w, tick: night }, 'boatHome')).toContain('Boatwright')
})
test('street walkers take legal steps and never teleport as time advances', () => {
  const world = summer()
  const waves = new Set<string>()
  let prior = streetCast({ ...world, tick: 0 })
  for (let tick = 1; tick <= night; tick += 13) {
    const now = streetCast({ ...world, tick })
    for (const p of now) {
      if (p.moving) waves.add(p.name)
      const before = prior.find((a) => a.name === p.name)
      if (!streetFree(p.x, p.y)) throw new Error('Off land ' + p.name + ' at ' + tick)
      if (before && Math.hypot(before.x - p.x, before.y - p.y) > 65)
        throw new Error('Jump ' + p.name + ' at ' + tick)
    }
    prior = now
  }
  expect(waves.size).toBeGreaterThan(20)
})
test('a greeting cannot reach through a wall or across the map', () => {
  const w = summer()
  const person = streetCast(w)[0]
  expect(withinEarshot({ ...w, x: person.x, y: person.y }, person)).toBe(true)
  expect(withinEarshot({ ...w, x: person.x - 500, y: person.y }, person)).toBe(false)
  const from = streetPoint(647, 216),
    beyond = streetPoint(647, 252)
  expect(streetFree(from.x, from.y) && streetFree(beyond.x, beyond.y)).toBe(true)
  expect(withinEarshot({ ...w, ...from }, beyond)).toBe(false)
})

test('rain changes evening routes and seasonal detours change the walk', () => {
  const w = summer()
  const walker = (day: number, n: number) =>
    streetCast({ ...w, day: w.town!.since + day - 1, tick: n * minute }).find(
      (p) => p.name === 'Walker',
    )
  expect(walker(1, 789)?.id).toBe('gallery')
  expect(walker(3, 789)?.id).toBe('pavilion')
  expect(walker(1, 135)?.id).toBe('bank')
  expect(walker(9, 135)?.id).toBe('allotment')
  expect(walker(17, 135)?.id).toBe('roastery')
  expect(walker(25, 135)?.id).toBe('camphor')
})
test('residents greet a familiar player, visit them and exchange passing remarks', () => {
  const w = summer()
  const usual = streetCast({ ...w, tick: 780 * minute }).find((p) => p.name === 'Bookbinder')!
  const close = {
    ...w,
    tick: 780 * minute,
    town: {
      ...w.town!,
      people: {
        ...w.town!.people,
        bond: { who: 'binder' as const, since: w.day, dates: 1, preference: null, wedding: null },
      },
    },
  }
  const friend = streetCast(close).find((p) => p.name === 'Bookbinder')!
  expect(friend.id).toBe('terrace')
  expect(friend.line).not.toBe(usual.line)
  const classTime = 96 * minute
  const school = (tick: number, name: string) =>
    streetCast({ ...w, tick }).find((p) => p.name === name)!
  expect(school(classTime, 'Pupil').chat).toContain('ducks')
  expect(school(classTime + 60, 'Teacher').chat).toContain('boat')
})
