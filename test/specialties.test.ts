import { expect, test } from 'vitest'
import { methods, type Special } from '../src/content'
import { decode } from '../src/save'
import { available } from '../src/sim/demand'
import { forecast } from '../src/sim/forecast'
import { apply, type World } from '../src/sim/world'
import { begun, play, reload, restock, serve, staffed, tick, until, walk } from './play'
import { summer, counter } from './next'

function stocked() {
  return walk(play(summer(), { type: 'rest' }), 'counter')
}
function trial(w: World, method: Special) {
  return play(w, { type: 'panel', page: 'specialties' }, { type: 'learn', method })
}
function cook(w: World, method: Special) {
  const a = trial(w, method)
  return play(a, { type: 'practice', step: 0 }, { type: 'practice', step: 1 }, { type: 'record' })
}
test('the introductory menu and supplier stay small. A lesson can be paused, resumed or cancelled', () => {
  const first = begun()
  expect(apply(first, { type: 'panel', page: 'specialties' })).toBe(first)
  const cart = walk(first, 'supplier')
  expect(apply(cart, { type: 'buy', item: 'noodleKit', count: 1 })).toBe(cart)
  const kitchen = restock(counter(summer()), 'noodleKit')
  expect(apply(kitchen, { type: 'batch', method: 'noodles' })).toBe(kitchen)
  const a = trial(kitchen, 'noodles')
  expect(apply(a, { type: 'record' })).toBe(a)
  expect(apply(a, { type: 'practice', step: 1 })).toBe(a)
  const setup = reload(play(a, { type: 'practice', step: 0 }))
  expect(tick(setup, 2000)).toBe(setup)
  expect(setup.tick).toBe(a.tick)
  const left = play(setup, { type: 'panel', page: '' })
  expect(left.stock).toEqual(kitchen.stock)
  expect(left.town?.learned).toEqual([])
  expect(left.town?.lesson).toBeNull()
  expect(left.jobs).toEqual([])
})
test('one fryer batch, two for a household and a repeat from the saved method', () => {
  const kitchen = restock(stocked(), 'flour', 2)
  const frying = cook(kitchen, 'youtiao')
  expect(frying.stock.flour).toBe(1)
  expect(frying.town?.learned).toEqual(['youtiao'])
  expect(apply(frying, { type: 'batch', method: 'youtiao' })).toBe(frying)
  const done = play(reload(frying), { type: 'wait' })
  expect(done.lots).toMatchObject([{ method: 'youtiao', qty: 4, cost: 150 }])
  const planned = play(done, { type: 'menu', item: 'special', limit: 2 })
  expect(forecast(planned).visits.find((v) => v.guest === 'Ferry household')?.order).toContain(
    '2 × Youtiao',
  )
  const waiting = until(play(planned, { type: 'open' }), (s) => s.tickets.length > 0)
  const paid = reload(serve(waiting))
  expect(paid.ledger.at(-1)).toMatchObject({ kind: 'sale', cost: 300, delta: 8 })
  expect(available(paid, 'youtiao')).toBe(0)
  expect(paid.sold.special).toBe(2)
  const repeat = play(paid, { type: 'close' }, { type: 'batch', method: 'youtiao' })
  expect(repeat.stock.flour).toBe(0)
  expect(repeat.jobs[0].ready - repeat.tick).toBe(methods.youtiao.duration * 30)
  const noRoom = play(repeat, { type: 'wait' })
  expect(noRoom.lots.reduce((n, l) => n + l.qty, 0)).toBe(6)
  expect(apply(noRoom, { type: 'batch', method: 'youtiao' })).toBe(noRoom)
})
test('one specialty on the chalkboard. The customer sees the exact forecast price and the assistant sells it from afar', () => {
  const kitchen = restock(restock(stocked(), 'flour'), 'noodleKit')
  const first = play(cook(kitchen, 'youtiao'), { type: 'wait' })
  const w = play(cook(first, 'noodles'), { type: 'wait' })
  expect(w.plan.special).toBe('noodles')
  expect(available(w, 'youtiao')).toBe(0)
  expect(available(w, 'noodles')).toBe(3)
  const high = play(w, { type: 'menu', item: 'special', price: 1 })
  const order = (w: World) => forecast(w).visits.find((v) => v.guest === 'Net mender')
  expect(order(high)?.order).toBe('')
  expect(order(w)?.order).toContain('Rice noodles')
  const alternative = play(w, { type: 'special', method: 'youtiao' })
  expect(available(alternative, 'noodles')).toBe(0)
  expect(order(alternative)?.order).toContain('Youtiao')
  const preview = forecast(play(w, { type: 'coverage', coverage: 'full' }))
  const away = play(staffed(w), { type: 'cross' })
  const ticket = until(away, (s) =>
    s.tickets.some((t) => t.food === 'noodles' && t.actor === 'helper'),
  )
  expect(apply(ticket, { type: 'special', method: 'youtiao' })).toBe(ticket)
  expect(
    decode(
      JSON.stringify({ version: 2, revision: 1, world: { ...ticket, plan: alternative.plan } }),
    ),
  ).toBeNull()
  const end = until(reload(ticket), (s) => !s.service)
  const sales = end.ledger.filter((e) => e.kind === 'sale' && e.day === end.day)
  expect(sales.find((s) => s.detail.includes('Net mender'))).toMatchObject({
    cost: 300,
    actor: 'helper',
    delta: 7,
    playerZone: 'canal',
  })
  expect(sales.reduce((n, r) => n + r.delta, 0)).toBe(preview.sales)
  expect(sales.reduce((n, r) => n + r.cost, 0)).toBe(preview.inputs)
  expect(end.cash - w.cash).toBe(preview.sales - preview.wages)
  expect(reload(end)).toEqual(end)
})
