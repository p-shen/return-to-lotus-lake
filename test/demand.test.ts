import { test, expect } from 'vitest'
import { apply } from '../src/sim/world'
import { freePortions } from '../src/sim/production'
import { dayTwo, play, begun, steam, restock, serve, until, tick, reload } from './play'
import { morningEnd, minute } from '../src/content'

function promise() {
  const second = serve(until(play(dayTwo(), { type: 'open' }), (s) => s.tickets.length > 0))
  const made = steam(restock(play(second, { type: 'close' }), 'kit'))
  return play(made, { type: 'promise' })
}

test('a guest takes three of four fresh portions at the agreed price, even with the item off the board', () => {
  const w = promise()
  expect(w.household.usual).toBe(2)
  expect(w.household.request).toBe(false)
  expect(w.preorder?.holds).toEqual([{ lot: w.lots[0].id, qty: 3 }])
  expect(freePortions(w, 'tuanzi')).toBe(1)
  const next = play(
    reload(w),
    { type: 'rest' },
    { type: 'menu', item: 'tuanzi', price: 1, limit: 0 },
    { type: 'open' },
  )
  const arrived = until(next, (w) => w.tickets.length > 0)
  expect(arrived.tickets[0]).toMatchObject({ qty: 3, price: 6, preorder: true })
  expect(freePortions(arrived, 'tuanzi')).toBe(1)
  const paid = serve(reload(arrived))
  expect(paid.cash).toBe(w.cash + 18)
  expect(paid.preorder).toBeNull()
  expect(paid.lots[0].qty).toBe(1)
  expect(paid.household.visited).toBe(true)
})

test('the guest wants fresh portions, late pickup releases holds and never posts a sale', () => {
  const w = promise()
  const next = play(w, { type: 'rest' })
  expect(freePortions(next, 'tuanzi')).toBe(1)
  const expired = tick(reload(next), morningEnd)
  expect(freePortions(expired, 'tuanzi')).toBe(4)
  expect(expired.preorder).toBeNull()
  expect(expired.cash).toBe(w.cash)
  expect(apply(expired, { type: 'promise' })).toBe(expired)
})

test('prices change budget eligibility and a closed window does not spawn a second customer list', () => {
  const w = play(steam(begun()), { type: 'menu', item: 'tuanzi', price: 1 }, { type: 'open' })
  const early = tick(w, 21 * minute)
  expect(early.tickets).toHaveLength(0)
  const next = play(
    early,
    { type: 'close' },
    { type: 'menu', item: 'tuanzi', price: 0 },
    { type: 'open' },
  )
  const t = tick(next, 14 * minute)
  expect(t.tickets.map((o) => o.guest)).toEqual(['Neighbor'])
  const x = tick(serve(t), 46 * minute)
  expect(x.service).toBeNull()
  expect(apply(x, { type: 'open' })).toBe(x)
})

test('a menu quantity caps sales and supports a low priced tea fallback', () => {
  const w = play(
    steam(begun()),
    { type: 'menu', item: 'tuanzi', limit: 2 },
    { type: 'menu', item: 'tea', price: -1 },
    { type: 'open' },
  )
  const a = serve(tick(w, 5 * minute))
  const b = play(a, { type: 'panel', page: '' })
  const c = until(b, (w) => w.tickets.length > 0)
  expect(c.tickets[0]).toMatchObject({ guest: 'Commuter', drink: 'tea', drinkPrice: 2, food: null })
  expect(freePortions(c, 'tuanzi')).toBe(2)
})

test('dine in holds one of four seats until clearing, a full courtyard offers takeaway', () => {
  const w = play(
    restock(begun(), 'coffee', 1),
    { type: 'period', period: 'afternoon' },
    { type: 'open' },
  )
  const a = until(w, (w) => !!w.tickets.length)
  const seated = serve(a)
  expect(seated.seats).toHaveLength(1)
  expect(tick(seated, 21 * minute).seats).toHaveLength(1)
  expect(tick(seated, 22 * minute).seats).toHaveLength(0)
  const full = {
    ...w,
    seats: Array.from({ length: 4 }, (_, i) => ({ guest: 'Diner', seat: i, at: w.tick })),
  }
  const visitor = until(full, (w) => !!w.tickets.length)
  expect(visitor.tickets[0].dine).toBe(false)
  expect(serve(visitor).seats).toHaveLength(4)
})

test('afternoon coffee is brewed from purchased beans and paid once', () => {
  const w = play(
    restock(begun(), 'coffee'),
    { type: 'period', period: 'afternoon' },
    { type: 'open' },
  )
  const a = tick(w, 30 * minute)
  expect(a.tickets[1]).toMatchObject({ guest: 'Diner', drink: 'coffee' })
  const b = serve(play(a, { type: 'cancel', id: a.tickets[0].id }))
  expect(b.stock.coffee).toBe(0)
  expect(b.cash).toBe(14)
  expect(b.ledger.at(-1)).toMatchObject({ cost: 200, delta: 4 })
})

test('closing over the reserved visit frees breakfast once and prevents paying for an impossible pickup', () => {
  const planned = play(
    promise(),
    { type: 'rest' },
    { type: 'menu', item: 'tuanzi', limit: 0 },
    { type: 'menu', item: 'bun', limit: 0 },
    { type: 'menu', item: 'tea', limit: 0 },
    { type: 'menu', item: 'coffee', limit: 0 },
    { type: 'open' },
    { type: 'close' },
  )
  const before = tick(planned, minute * 5 - 1)
  expect(before.preorder).not.toBeNull()
  const honored = tick(play(before, { type: 'open' }), 1)
  expect(honored.tickets[0].preorder).toBe(true)
  const missed = tick(reload(before), 1)
  expect(missed.preorder).toBeNull()
  expect(missed.message).toContain('pickup missed')
  expect(freePortions(missed, 'tuanzi')).toBe(4)
  expect(apply(missed, { type: 'open' })).toBe(missed)
  const offered = play(missed, { type: 'menu', item: 'tuanzi', limit: 4 }, { type: 'open' })
  const later = until(offered, (s) => !!s.tickets.length)
  expect(later.tickets[0].guest).toBe('Walker')
  expect(later.visits.filter((v) => v.name === 'Household')).toHaveLength(1)
})
