import { expect, test } from 'vitest'
import { apply } from '../src/sim/world'
import { closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { spaces } from '../src/sim/production'
import { decode } from '../src/save'
import { begun, serve, play, reload, restock, staffed, steam, until } from './play'
import { counter, summer, visit } from './next'

test('two ovens can share the pantry once each, wages stay reserved and receipts survive rest', () => {
  const first = begun()
  expect(apply(first, { type: 'install', key: 'pantry' })).toBe(first)
  const a = restock(counter(summer()), 'flour', 3)
  const b = play(a, { type: 'install', key: 'pantry' }, { type: 'install', key: 'secondOven' })
  expect(spaces(b)).toBe(spaces(a) + 2)
  expect(apply(b, { type: 'install', key: 'pantry' })).toBe(b)
  expect(closeBooks(b).improvements).toBe(a.cash - b.cash)
  const firstBatch = play(b, { type: 'batch', method: 'light' })
  const secondBatch = play(reload(firstBatch), { type: 'batch', method: 'light' })
  expect(apply(secondBatch, { type: 'batch', method: 'light' })).toBe(secondBatch)
  const done = play(reload(secondBatch), { type: 'wait' })
  expect(done.lots.filter((l) => l.method === 'light')).toHaveLength(2)
  expect(
    decode(
      JSON.stringify({
        version: 2,
        revision: 2,
        world: { ...secondBatch, town: { ...b.town, improvements: [] } },
      }),
    ),
  ).toBeNull()
  const covered = staffed(done)
  expect(apply(covered, { type: 'install', key: 'canopy' })).toBe(covered)
  expect(reload(play(covered, { type: 'rest' })).town?.improvements).toEqual([
    'pantry',
    'secondOven',
  ])
})
test('the canopy makes room for a rainy day visitor. Takeaway stays available without it', () => {
  const wet = play(summer(), { type: 'rest' }, { type: 'rest' })
  const kitchen = steam(restock(restock(wet, 'kit'), 'tea', 2))
  const roof = play(kitchen, { type: 'install', key: 'canopy' })
  expect(forecast(roof).sales).toBeGreaterThan(forecast(kitchen).sales)
  const walker = (w: typeof wet) =>
    until(staffed(w), (s) => s.visits.some((v) => v.name === 'Walker'))
  expect(walker(kitchen).visits.at(-1)?.reason).toMatch(/Rain.*takeaway/)
  expect(walker(roof).tickets.at(-1)?.dine).toBe(true)
  const paid = until(walker(roof), (s) => !s.service)
  expect(closeBooks(paid).sales).toBe(forecast(roof).sales)
  expect(reload(paid)).toEqual(paid)
})
test('irrigation tends both unwatered mornings. Shelter permits a small coffee harvest', () => {
  const a = play(
    counter(summer()),
    { type: 'install', key: 'irrigation' },
    { type: 'install', key: 'glasshouse' },
  )
  expect(apply(a, { type: 'install', key: 'roaster' })).toBe(a)
  const plot = play(visit(a, 'allotment'), { type: 'plant', crop: 'beans' })
  expect(apply(plot, { type: 'tend', plot: 'row' })).toBe(plot)
  const grown = play(plot, { type: 'rest' }, { type: 'rest' })
  const harvested = play(
    visit(grown, 'allotment'),
    { type: 'reap', plot: 'row' },
    { type: 'reap', plot: 'coffee' },
  )
  expect(reload(harvested).town?.land.basket).toMatchObject({ green: 1, beans: 2 })
})

test('a shop which spends down to zero can still make a sale without a loan or raw sales', () => {
  const plan = play(
    counter(summer()),
    { type: 'install', key: 'canopy' },
    { type: 'install', key: 'glasshouse' },
  )
  const supplies = restock(restock(plan, 'seed', 4), 'tea', 3)
  expect(supplies.cash).toBe(0)
  const day = play(supplies, { type: 'rest' }, { type: 'rest' })
  const next = counter(day)
  const ticket = until(play(next, { type: 'open' }), (s) => !!s.tickets.length)
  const cash = serve(ticket)
  expect(cash.ledger.at(-1)).toMatchObject({ kind: 'sale', delta: 3 })
  expect(cash.cash).toBe(3)
  expect(cash.shift).toBeNull()
})
