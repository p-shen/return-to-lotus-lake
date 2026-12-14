import { expect, test } from 'vitest'
import { decode, encode } from '../src/save'
import { apply, step } from '../src/sim/world'
import { calendar } from '../src/sim/calendar'
import { minute, night } from '../src/content'
import { free, nearby, route, townPlaces, zone } from '../src/sim/map'
import { play, reload, until, walk, begun, staffed, restock, steam, tick } from './play'
import brewing from './fixtures/v1-brew.json'
import supper from './fixtures/v1-meal.json'

const old = (fixture: unknown) => decode(JSON.stringify(fixture))!.world
function home() {
  return play(old(supper), { type: 'rest' }, { type: 'panel', page: 'home' })
}

test('read actual version 1 snapshots from the last chapter, preserve jobs, receive exactly one payment', () => {
  const imported = old(brewing)
  expect(imported.town).toBeNull()
  expect(JSON.parse(encode(imported, 43)).version).toBe(2)
  expect(imported.jobs[0].link).toBe(imported.tickets[0].id)
  const paid = until(reload(imported), (s) => !!s.awayReceipt)
  expect(paid.cash).toBe(brewing.world.cash + 15)
  expect(paid.ledger.filter((e) => e.key === 'sale/' + imported.tickets[0].id)).toHaveLength(1)
  expect(old(supper).story.meal).toEqual(supper.world.story.meal)
  const fake = structuredClone(brewing)
  fake.world.tickets[0].holds[0].lot = 'l99999'
  expect(decode(JSON.stringify(fake))).toBeNull()
  expect(decode(JSON.stringify({ ...supper, version: 3 }))).toBeNull()
})

test('a new season only starts on an explicit invitation after supper', () => {
  const w = play(begun(), { type: 'panel', page: 'home' })
  expect(apply(w, { type: 'explore' })).toBe(w)
  const ready = home()
  expect(ready.day).toBe(9)
  expect(play(ready, { type: 'rest' }).town).toBeNull()
  const lane = play(ready, { type: 'explore' })
  expect(lane.town?.since).toBe(9)
  expect(lane.tick).toBe(3 * minute)
  expect(zone(lane)).toBe('canal')
  expect(lane.cash).toBe(ready.cash)
  expect(lane.story).toEqual(ready.story)
  expect(reload(lane)).toEqual(lane)
  expect(calendar(lane)).toMatchObject({ season: 'summer', day: 1, year: 1 })
  const back = play(lane, { type: 'cross' })
  expect(back.tick).toBe(6 * minute)
  expect(zone(back)).toBe('lane')
  expect(back.town).toEqual(lane.town)
  const stopped = play(lane, { type: 'panel', page: 'journal' })
  expect(apply(stopped, { type: 'cross' })).toBe(stopped)
  const next = play(lane, { type: 'rest' })
  expect(zone(next)).toBe('counter')
  expect(next.town?.since).toBe(9)
})

test('each canal destination is walkable from every other one and opens only next to it', () => {
  let w = play(home(), { type: 'explore' })
  expect(townPlaces).toHaveLength(5)
  for (const from of townPlaces)
    for (const to of townPlaces)
      for (const site of [from, to]) {
        const path = route(w, site.approach)
        for (const point of path) {
          for (let i = 0; i < 220 && (w.x !== point.x || w.y !== point.y); i++) {
            w = step(w, 0, 0, point)
            expect(free(w.x, w.y)).toBe(true)
          }
        }
        expect(nearby(w)?.id).toBe(site.id)
        const talk = play(w, { type: 'panel', page: site.id })
        expect(reload(talk)).toEqual(talk)
        expect(tick(talk, 30)).toBe(talk)
        w = play(talk, { type: 'panel', page: '' })
      }
  const copy = { ...begun(), x: w.x, y: w.y }
  expect(decode(JSON.stringify({ version: 2, revision: 0, world: copy }))).toBeNull()
})

test('the same service continues on the canal and a new year never takes money or ages relationships', () => {
  const start = play(home(), { type: 'explore' }, { type: 'rest' })
  const kitchen = steam(restock(restock(start, 'kit'), 'tea', 2))
  const lane = play(staffed(kitchen), { type: 'cross' })
  const served = until(reload(lane), (s) => !!s.service?.sold)
  expect(served.ledger.at(-1)).toMatchObject({ actor: 'helper', playerZone: 'canal', delta: 15 })
  let current = play(served, { type: 'rest' })
  const cash = current.cash
  const seasons = new Set([calendar(current).season])
  for (let i = 0; i < 30; i++) {
    current = play(current, { type: 'rest' })
    seasons.add(calendar(current).season)
  }
  expect(calendar(current)).toMatchObject({ year: 2, season: 'summer', day: 1 })
  expect(seasons.size).toBe(4)
  expect(current.cash).toBe(cash)
  expect(current.story.meal).toEqual(start.story.meal)
  expect(walk(reload(current), 'garden').day).toBe(41)
})

test('a trip needs the full three minutes before nightfall, with home always reachable', () => {
  const lastCall = { ...home(), tick: night - 3 * minute }
  const tooLate = { ...lastCall, tick: lastCall.tick + 1 }
  expect(apply(tooLate, { type: 'explore' })).toBe(tooLate)
  const lane = play(lastCall, { type: 'explore' })
  expect(lane.tick).toBe(night)
  expect(apply(lane, { type: 'cross' })).toBe(lane)
  const rested = play(lane, { type: 'panel', page: 'home' }, { type: 'rest' })
  expect(zone(rested)).toBe('counter')
  expect(rested.tick).toBe(0)
})
