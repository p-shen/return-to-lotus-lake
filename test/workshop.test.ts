import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { apply } from '../src/sim/world'
import { counter, summer, visit, processBatch, learn } from './next'
import { play, reload, restock, serve, staffed, until } from './play'

function grain() {
  const a = play(
    visit(summer(), 'allotment'),
    { type: 'plant', crop: 'grain' },
    { type: 'tend', plot: 'row' },
    { type: 'rest' },
  )
  const next = play(visit(a, 'allotment'), { type: 'tend', plot: 'row' }, { type: 'rest' })
  return counter(play(visit(next, 'allotment'), { type: 'reap', plot: 'row' }))
}
test('mill time, bag cost and input are committed together, even across a mid-lesson save', () => {
  const w = grain()
  const a = play(w, { type: 'panel', page: 'workshop' }, { type: 'study', method: 'mill' })
  expect(apply(a, { type: 'process', method: 'mill' })).toBe(a)
  const b = reload(play(a, { type: 'guide', step: 0 }))
  const left = play(b, { type: 'panel', page: '' })
  expect(left.town?.land.basket.grain).toBe(2)
  expect(left.cash).toBe(w.cash)
  expect(left.town?.craft.records).toEqual([])
  const working = play(b, { type: 'guide', step: 1 }, { type: 'process', method: 'mill' })
  expect(working.cash).toBe(w.cash - 2)
  expect(working.town?.land.basket.grain).toBe(1)
  expect(working.town?.craft.jobs[0].ready).toBe(w.tick + 15 * minute)
  const again = play(working, { type: 'panel', page: 'workshop' })
  expect(apply(again, { type: 'process', method: 'mill' })).toBe(again)
  const next = play(reload(working), { type: 'rest' }, { type: 'wait' })
  expect(next.town?.craft.milled).toBe(1)
  expect(next.stock.flour).toBe(1)
  expect(next.town?.craft.jobs).toHaveLength(0)
  const second = play(
    next,
    { type: 'panel', page: 'workshop' },
    { type: 'process', method: 'mill' },
    { type: 'wait' },
  )
  expect(reload(second).stock.flour).toBe(2)
  expect(second.town?.craft.records).toEqual(['mill'])
  expect(
    apply(play(second, { type: 'panel', page: 'workshop' }), { type: 'process', method: 'mill' })
      .stock.flour,
  ).toBe(2)
})
test('a home-milled bun costs 0.75 in the forecast, actual receipt and spoilage record', () => {
  const fresh = play(processBatch(grain(), 'mill'), { type: 'wait' })
  const ready = play(fresh, { type: 'batch', method: 'light' }, { type: 'wait' })
  expect(ready.town?.craft.milled).toBe(0)
  expect(ready.lots[0]).toMatchObject({ method: 'light', cost: 75 })
  const plan = play(ready, { type: 'menu', item: 'tea', limit: 0 })
  expect(forecast(plan).inputs).toBe(75)
  const paid = serve(until(play(plan, { type: 'open' }), (s) => !!s.tickets.length))
  expect(paid.ledger.at(-1)).toMatchObject({ delta: 6, cost: 75 })
  expect(closeBooks(paid)).toMatchObject({ inputs: 75, purchases: 2 })
  const loss = play(reload(paid), { type: 'rest' }, { type: 'rest' })
  expect(loss.history.at(-1)?.loss).toBe(225)
})
test('an orchard preserve can share station time with milling and become a seasonal tart sold in the afternoon', () => {
  const a = play(visit(grain(), 'allotment'), { type: 'reap', plot: 'tree' })
  const first = processBatch(counter(a), 'preserve')
  const both = processBatch(first, 'mill')
  expect(both.town?.craft.jobs).toHaveLength(2)
  const ready = play(reload(both), { type: 'wait' }, { type: 'wait' })
  expect(ready.town?.land.basket.preserves).toBe(2)
  const full = play(learn(ready, 'pearTart'), { type: 'wait' })
  expect(full.lots[0]).toMatchObject({ method: 'pearTart', qty: 4, cost: 75 })
  expect(full.town?.land.basket.preserves).toBe(1)
  const plan = play(
    full,
    { type: 'period', period: 'afternoon' },
    { type: 'menu', item: 'tea', limit: 0 },
  )
  expect(forecast(plan).sales).toBeGreaterThanOrEqual(14)
  const done = until(play(staffed(plan), { type: 'cross' }), (s) => !s.service)
  expect(closeBooks(done)).toMatchObject({
    sales: forecast(plan).sales,
    inputs: forecast(plan).inputs,
    wages: 10,
  })
  expect(done.ledger.some((e) => e.detail.includes('Pear tart') && e.actor === 'helper')).toBe(true)
  expect(reload(done)).toEqual(done)
})
test.each([
  ['seeds', 'seedCake', 0],
  ['roots', 'rootCrisp', 8],
  ['beans', 'beanPocket', 0],
] as const)('a harvest of %s becomes a limited sale', (part, method, n) => {
  let w = summer()
  for (let i = 0; i < n; i++) w = play(w, { type: 'rest' })
  if (part === 'beans') {
    w = play(
      visit(w, 'allotment'),
      { type: 'plant', crop: 'beans' },
      { type: 'tend', plot: 'row' },
      { type: 'rest' },
    )
    w = play(visit(w, 'allotment'), { type: 'tend', plot: 'row' }, { type: 'rest' })
    w = play(visit(w, 'allotment'), { type: 'reap', plot: 'row' })
  } else w = play(visit(w, 'bank'), { type: 'dig', part })
  const kitchen = restock(counter(w), 'flour')
  const made = play(
    learn(kitchen, method),
    { type: 'wait' },
    { type: 'period', period: 'afternoon' },
    { type: 'menu', item: 'tea', limit: 0 },
  )
  expect(made.town!.land.basket[part]).toBe(kitchen.town!.land.basket[part] - 1)
  const offered = until(play(made, { type: 'open' }), (s) => !!s.tickets.length)
  expect(offered.tickets[0].food).toBe(method)
  expect(reload(serve(offered)).ledger.at(-1)?.cost).toBe(150)
})
