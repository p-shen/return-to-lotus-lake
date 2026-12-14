import { test, expect } from 'vitest'
import { minute } from '../src/content'
import { forecast } from '../src/sim/forecast'
import { closeBooks } from '../src/sim/economy'
import { play, hire, steam, begun, tick, serve, until, walk, restock, reload } from './play'

test('forecasting a covered morning changes nothing and agrees with all four actual tickets', () => {
  const prepared = play(hire(), { type: 'coverage', coverage: 'full' })
  const copy = structuredClone(prepared)
  const f = forecast(prepared)
  expect(prepared).toEqual(copy)
  expect(f).toMatchObject({ tickets: 4, sales: 30, inputs: 1000, wages: 10, operating: 1000 })
  expect(f.visits.map((v) => v.guest)).toEqual(['Household', 'Walker', 'Neighbor', 'Commuter'])
  const end = tick(play(prepared, { type: 'open' }), 60 * minute)
  const actual = closeBooks(end)
  expect(actual.operating).toEqual(f.operating)
  expect(actual.sales).toEqual(f.sales)
  expect(
    end.ledger.filter((e) => e.day === end.day && e.kind === 'sale').map((e) => e.detail),
  ).toEqual(f.visits.map((v) => v.guest + ' • ' + v.order))
})

test('show the cost of high prices and the limits of an untrained shift', () => {
  const solo = play(steam(begun()), { type: 'menu', item: 'tuanzi', price: 1 })
  const f = forecast(solo)
  expect(f).toMatchObject({ tickets: 2, sales: 10, inputs: 300, wages: 0, operating: 700 })
  expect(f.visits[0].reason).toContain('6')
  expect(f.visits[1].reason).toContain('mild')
  const old = play(
    hire(),
    { type: 'menu', item: 'tuanzi', limit: 2 },
    { type: 'menu', item: 'tea', limit: 0 },
    { type: 'coverage', coverage: 'full' },
  )
  const w = restock(old, 'coffee')
  expect(forecast(w)).toMatchObject({
    tickets: 1,
    sales: 12,
    inputs: 400,
    wages: 10,
    operating: -200,
  })
})

test('a guest reservation is counted once, respects a locked price and is separate from the walk-in cap', () => {
  const promised = play(
    hire(),
    { type: 'promise' },
    { type: 'rest' },
    { type: 'menu', item: 'tuanzi', limit: 1, price: -1 },
  )
  expect(forecast(promised)).toMatchObject({ tickets: 3, sales: 26, inputs: 900, operating: 1700 })
  const paid = serve(until(play(promised, { type: 'open' }), (s) => !!s.tickets.length))
  const later = play(paid, { type: 'close' })
  const f = forecast(later)
  expect(f.visits.map((v) => v.guest)).toEqual(['Walker', 'Neighbor', 'Commuter'])
  expect(f).toMatchObject({ tickets: 2, sales: 8, inputs: 300 })
})

test('an experimental second bake leaves the approved menu in place until service ends', () => {
  const harvest = play(walk(begun(), 'garden'), { type: 'bed', index: 0, action: 'harvest' })
  const prepared = restock(harvest, 'flour')
  const first = play(
    prepared,
    { type: 'trial', method: 'light' },
    { type: 'spread' },
    { type: 'fold', side: 'left' },
    { type: 'fold', side: 'right' },
    { type: 'bake' },
    { type: 'wait' },
  )
  const service = play(first, { type: 'open' })
  const experiment = play(
    service,
    { type: 'trial', method: 'generous' },
    { type: 'spread' },
    { type: 'fold', side: 'left' },
    { type: 'fold', side: 'right' },
    { type: 'bake' },
  )
  expect(experiment.plan).toEqual(first.plan)
  const walker = until(reload(experiment), (w) => !!w.tickets.length)
  expect(walker.tickets[0].food).toBe('light')
})

test('the very first generous recipe learned during service is listable after closing', () => {
  const harvest = play(walk(begun(), 'garden'), { type: 'bed', index: 0, action: 'harvest' })
  const trial = play(
    walk(harvest, 'counter'),
    { type: 'open' },
    { type: 'trial', method: 'generous' },
    { type: 'spread' },
    { type: 'fold', side: 'left' },
    { type: 'fold', side: 'right' },
    { type: 'bake' },
  )
  const baked = tick(trial, 25 * minute)
  expect(baked.plan.bun).toBe('light')
  const closed = play(reload(baked), { type: 'close' })
  expect(closed.plan.bun).toBe('generous')
  const reopened = play(closed, { type: 'open' })
  const buyer = until(reopened, (s) => !!s.tickets.length)
  expect(buyer.tickets[0]).toMatchObject({ guest: 'Neighbor', food: 'generous' })
  expect(serve(buyer).cash).toBe(18)
})
