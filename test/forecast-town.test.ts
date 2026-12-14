import { expect, test } from 'vitest'
import { forecast } from '../src/sim/forecast'
import { waitFor } from '../src/sim/world'
import { minute } from '../src/content'
import { counter, learn, processBatch, summer, visit } from './next'
import { tomorrow } from './friends'
import { reload, play, restock, serve, steam, until } from './play'

function fullBoard() {
  const first = play(counter(summer()), { type: 'open' })
  const earned = serve(until(first, (w) => !!w.tickets.length))
  const tea = play(
    visit(earned, 'allotment'),
    { type: 'reap', plot: 'tea' },
    { type: 'reap', plot: 'tree' },
  )
  let home = tea
  for (let i = 0; i < 6; i++) home = tomorrow(home)
  const built = play(
    counter(home),
    { type: 'install', key: 'roaster' },
    { type: 'install', key: 'pantry' },
  )
  const shop = restock(restock(built, 'kit', 2), 'flour', 2)
  const jars = play(processBatch(shop, 'preserve'), { type: 'wait' })
  const yellow = play(processBatch(jars, 'yellowTea'), { type: 'wait' })
  const roast = play(processBatch(yellow, 'dawnRoast'), { type: 'wait' })
  const buns = play(steam(steam(roast)), { type: 'batch', method: 'light' }, { type: 'wait' })
  const ready = play(learn(buns, 'pearTart'), { type: 'wait' })
  return play(
    ready,
    { type: 'period', period: 'afternoon' },
    { type: 'menu', item: 'bun', price: -1 },
    { type: 'drink', method: 'yellowTea' },
    { type: 'drink', method: 'dawnRoast' },
    { type: 'train', drink: 'dawnRoast' },
    { type: 'train', drink: 'yellowTea' },
    { type: 'coverage', coverage: 'full' },
  )
}

test('a crowded holiday plan prices only tickets the assistant can actually finish in the booked hour', () => {
  const prepared = fullBoard()
  const snapshot = structuredClone(prepared)
  const f = forecast(prepared)
  expect(prepared).toEqual(snapshot)
  const start = play(prepared, { type: 'open' }, { type: 'cross' })
  const end = waitFor(start, start.service!.until)
  const actual = reload(end).ledger.filter((e) => e.day === end.day && e.kind === 'sale')
  expect(f.tickets).toBe(actual.length)
  expect(f.sales).toBe(actual.reduce((n, e) => n + e.delta, 0))
  expect(f.inputs).toBe(actual.reduce((n, e) => n + e.cost, 0))
  expect(f.visits.some((v) => v.reason.includes('still waiting'))).toBe(true)
  const longer = play(prepared, { type: 'duration', minutes: 120 })
  expect(forecast(longer).tickets).toBeGreaterThan(f.tickets)
})

test('a batch due during service can be sold on the same shift and is shown at the right point in the estimate', () => {
  const morning = restock(counter(summer()), 'kit')
  const start = waitFor(morning, 60 * minute)
  const ready = play(
    start,
    { type: 'batch', method: 'tuanzi' },
    { type: 'coverage', coverage: 'full' },
  )
  const forecasted = forecast(ready)
  const shift = play(ready, { type: 'open' })
  const result = waitFor(shift, shift.service!.until)
  expect(result.ledger.filter((e) => e.day === result.day && e.kind === 'sale')).toHaveLength(3)
  expect(forecasted.tickets).toBe(3)
  expect(forecasted.sales).toBe(27)
})

test('later customers give the second and third hours a purpose. Waiting stops at a paid handover before the next order', () => {
  const start = restock(counter(summer()), 'tea', 10)
  const hour = play(
    start,
    { type: 'duration', minutes: 120 },
    { type: 'coverage', coverage: 'hour' },
  )
  const f = forecast(hour)
  expect(f.player).toBeGreaterThan(0)
  expect(f.visits.some((v) => v.at > 120 * minute)).toBe(true)
  const service = play(hour, { type: 'open' })
  const near = waitFor(service, service.tick + 55 * minute)
  const lastBrew = play(near, { type: 'wait' })
  expect(lastBrew.tick).toBe(service.tick + 56 * minute)
  const handover = play(lastBrew, { type: 'wait' })
  expect(handover.tick).toBe(service.tick + 60 * minute)
  expect(handover.shift).toBeNull()
  expect(handover.service).toBeTruthy()
  const late = until(reload(handover), (w) => !!w.tickets.length)
  expect(late.tickets[0].actor).toBeNull()
  expect(serve(late).ledger.at(-1)?.actor).toBe('player')
  const full = play(
    hour,
    { type: 'duration', minutes: 180 },
    { type: 'coverage', coverage: 'full' },
  )
  const projection = forecast(full)
  expect(projection.tickets).toBeGreaterThan(f.tickets)
  const longer = play(full, { type: 'open' })
  const closed = waitFor(longer, longer.service!.until)
  expect(closed.visits.length).toBe(projection.visits.length)
  expect(closed.ledger.filter((r) => r.day === full.day && r.kind === 'sale')).toHaveLength(
    projection.tickets,
  )
  expect(new Set(closed.visits.map((v) => v.at)).size).toBe(closed.visits.length)
})
