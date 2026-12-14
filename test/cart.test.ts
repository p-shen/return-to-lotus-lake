import { expect, test } from 'vitest'
import { decode } from '../src/save'
import { closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { apply } from '../src/sim/world'
import { begun, play, walk, restock, reload, staffed, until } from './play'
import { counter, summer, learn, visit } from './next'

test.each([
  ['seeds', 'seedCake', 0, 2],
  ['beans', 'beanPocket', 0, 2],
  ['roots', 'rootCrisp', 8, 2],
  ['preserves', 'pearTart', 16, 3],
] as const)(
  'buy a seasonal lot of %s instead of growing it and account for its price on every portion',
  (item, method, days, price) => {
    let w = summer()
    for (let i = 0; i < days; i++) w = play(w, { type: 'rest' })
    const cart = walk(counter(w), 'supplier')
    const paid = play(cart, { type: 'market', item })
    expect(paid.cash).toBe(w.cash - price)
    expect(paid.town!.land.basket).toEqual(w.town!.land.basket)
    const prep = restock(paid, 'flour')
    const job = learn(prep, method)
    expect(job.town!.cart[item]).toBe(0)
    const ready = play(
      reload(job),
      { type: 'wait' },
      { type: 'period', period: 'afternoon' },
      { type: 'menu', item: 'tea', limit: 0 },
    )
    const cost = 25 * (6 + price)
    expect(ready.lots.at(-1)).toMatchObject({ method, cart: true, cost })
    expect(forecast(ready).inputs).toBe(2 * cost)
    const end = until(staffed(ready), (s) => !s.service)
    expect(closeBooks(end)).toMatchObject({ purchases: 6 + price, inputs: 2 * cost })
    const bad = structuredClone(ready)
    delete bad.lots.at(-1)!.cart
    expect(decode(JSON.stringify({ version: 2, world: bad, revision: 1 }))).toBeNull()
    const finish = play(reload(end), { type: 'rest' }, { type: 'rest' })
    expect(finish.history.at(-1)!.loss).toBe(cost * 2)
  },
)
test('the seasonal list leaves the first chapter alone and the cart never spends an agreed wage', () => {
  const before = walk(begun(), 'supplier')
  expect(apply(before, { type: 'market', item: 'beans' })).toBe(before)
  expect(apply(before, { type: 'market', item: 'scallion' })).toBe(before)
  const closed = walk(counter(summer()), 'supplier')
  expect(apply(closed, { type: 'market', item: 'roots' })).toBe(closed)
  const alternative = play(closed, { type: 'market', item: 'scallion' })
  expect(alternative.stock.scallion).toBe(closed.stock.scallion + 1)
  expect(alternative.cash).toBe(closed.cash - 1)
  const open = staffed({ ...counter(summer()), cash: 11 })
  const cart = walk(open, 'supplier')
  expect(apply(cart, { type: 'market', item: 'beans' })).toBe(cart)
})
test('use home-grown ingredients first and keep any bought filling for another morning', () => {
  const pond = play(visit(summer(), 'bank'), { type: 'dig', part: 'seeds' })
  const paid = play(walk(counter(pond), 'supplier'), { type: 'market', item: 'seeds' })
  const ready = play(learn(restock(paid, 'flour'), 'seedCake'), { type: 'wait' })
  expect(ready.town!.land.basket.seeds).toBe(3)
  expect(ready.town!.cart.seeds).toBe(1)
  expect(ready.lots.at(-1)!.cost).toBe(150)
  expect(reload(ready)).toEqual(ready)
})
