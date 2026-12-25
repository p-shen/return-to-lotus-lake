import { test, expect } from 'vitest'
import { apply, step, waitFor, type World } from '../src/sim/world'
import {
  doorstep,
  gates,
  gateKeys,
  streetFree,
  streetPoint,
  type Address,
} from '../src/sim/streets'
import { nearby, route } from '../src/sim/map'
import { joined, sailTicks, supper } from '../src/sim/courts'
import { minute, night } from '../src/content'
import { encode, decode } from '../src/save'
import { play, reload, staffed, steam, restock } from './play'
import { counter, summer } from './next'

const outside = () => play(summer(), { type: 'townWalk' })
function reach(w: World, id: Address) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  const path = route(w, doorstep(id))
  expect(path.length, id).toBeGreaterThan(0)
  for (const p of path) {
    for (let i = 0; i < 1000 && (w.x !== p.x || w.y !== p.y); i++) w = step(w, 0, 0, p)
    expect([w.x, w.y]).toEqual([p.x, p.y])
  }
  expect(nearby(w)?.id).toBe(id)
  return play(w, { type: 'panel', page: id === 'bench' ? 'inspect' : id })
}

test.each(gates)('$name is an actual shortcut for the keyboard and route planner', (g) => {
  const invite = reach(outside(), g.id)
  const destination = g.id === 'tailor' ? 'school' : 'allotment'
  const walk = reach(invite, destination)
  const key = streetPoint(g.x, 310)
  expect(streetFree(key.x, key.y, gateKeys(invite))).toBe(false)
  expect(route(invite, key)).toEqual([])
  const welcomed = reload(play(invite, { type: 'joinNeighbors', where: g.id, choice: 1 }))
  const direct = reach(welcomed, destination)
  expect(direct.tick - welcomed.tick).toBeLessThan(walk.tick - invite.tick)
  const start = { ...welcomed, ...streetPoint(g.x, g.y), panel: '' as const }
  let middle = start as World
  for (let i = 0; i < 34; i++) middle = step(middle, 0, -1)
  expect(middle.y).toBeLessThan(g.y - 75)
  expect(reload(middle)).toEqual(middle)
  const tomorrow = reload(play(welcomed, { type: 'rest' }))
  expect(streetFree(key.x, key.y, gateKeys(tomorrow))).toBe(true)
  expect(encode(tomorrow, 1)).toBeTruthy()
})

test('one seat per meal, supper remembers the morning and the time boundary preserves the result', () => {
  const meal = reach(outside(), 'noodleHouse')
  const sit = { type: 'joinNeighbors', where: 'gallery', choice: 0 } as const
  const breakfast = play(meal, sit)
  expect(breakfast.tick - meal.tick).toBe(15 * minute)
  expect(apply(breakfast, sit)).toBe(breakfast)
  const later = waitFor(play(breakfast, { type: 'panel', page: '' }), supper)
  const evening = reload(play(later, { type: 'panel', page: 'noodleHouse' }, sit))
  expect(evening.town!.courts.gallery).toMatchObject({ phase: 2, returning: true })
  expect(evening.cash).toBe(meal.cash)
  const late = play({ ...meal, tick: supper - minute }, sit)
  expect(joined(late, 'gallery')).toBe(true)
  expect(reload(late)).toEqual(late)
})

test('both crossings run on the game clock and resume aboard without duplicate work', () => {
  const start = staffed(steam(restock(restock(counter(summer()), 'kit'), 'tea', 2)))
  const pier = reach(play(start, { type: 'townWalk' }), 'northFerry')
  const board = { type: 'board', choice: 0 } as const
  const sailing = play(pier, board)
  const midway = reload(waitFor(sailing, pier.tick + 45))
  expect(apply(midway, { type: 'rest' })).toBe(midway)
  expect(apply(midway, { type: 'panel', page: 'guide' })).toBe(midway)
  const arrival = reload(waitFor(midway, night))
  expect(arrival.panel).toBe('southFerry')
  expect(arrival.tick).toBe(pier.tick + sailTicks)
  expect(arrival).toEqual(waitFor(sailing, night))
  expect(nearby(arrival)?.id).toBe('southFerry')
  const home = reload(waitFor(play(arrival, board), night))
  expect(home.panel).toBe('northFerry')
  expect(home.town!.courts.passage?.repeat).toBe(true)
  const late = { ...pier, tick: night - minute }
  expect(apply(late, board)).toBe(late)
})

test('the summer pod seller makes one real purchase per click and leaves the ferry free', () => {
  const pier = reach(outside(), 'northFerry')
  const buy = { type: 'market', item: 'seeds' } as const
  const bought = reload(play(pier, buy))
  expect(bought.town!.cart.seeds).toBe(pier.town!.cart.seeds + 1)
  expect(bought.cash).toBe(pier.cash - 2)
  expect(bought.ledger.slice(pier.ledger.length)).toMatchObject([
    { kind: 'purchase', delta: -2, detail: '1 × Lotus seeds' },
  ])
  expect(bought.tick).toBe(pier.tick)
  expect(play(bought, { type: 'board', choice: 1 }).town!.courts.ride).toBeTruthy()
  expect(apply(pier, { type: 'market', item: 'beans' })).toBe(pier)
  for (const w of [
    { ...pier, tick: 480 * minute },
    { ...pier, day: pier.day + 8 },
    { ...pier, cash: 1 },
    { ...pier, panel: '' as const },
    reach(pier, 'southFerry'),
  ])
    expect(apply(w, buy)).toBe(w)
})

test('a first-generation outdoor save resumes at the same address on the new painting', () => {
  const original = reach(outside(), 'camphor')
  const raw = JSON.parse(encode(original, 14))
  delete raw.world.town.courts
  raw.world.x = 3200 + 743
  raw.world.y = 576
  const loaded = decode(JSON.stringify(raw))
  expect(loaded?.revision).toBe(14)
  expect(loaded?.world).toEqual(original)
})
