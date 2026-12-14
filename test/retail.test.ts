import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { decode } from '../src/save'
import { available } from '../src/sim/demand'
import { canRecover, closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { apply } from '../src/sim/world'
import { counter, learn, processBatch, summer, visit } from './next'
import { play, reload, restock, serve, staffed, until, walk } from './play'

function packed(after = 0) {
  let w = summer()
  for (let i = 0; i < after; i++) w = play(w, { type: 'rest' })
  const tree = play(visit(w, 'allotment'), { type: 'reap', plot: 'tree' })
  const homemade = play(processBatch(counter(tree), 'preserve'), { type: 'wait' })
  const job = learn(homemade, 'pearJar')
  expect(job.town?.land.basket.preserves).toBe(0)
  expect(job.jobs.at(-1)?.ready).toBe(homemade.tick + 6 * minute)
  const ready = play(
    reload(job),
    { type: 'wait' },
    { type: 'period', period: 'afternoon' },
    { type: 'menu', item: 'tea', limit: 0 },
  )
  expect(ready.lots.at(-1)).toMatchObject({ method: 'pearJar', qty: 2, cost: 100 })
  return ready
}

test('a jar goes home through the counter once, with finite demand and an intact second jar', () => {
  const w = packed()
  expect(forecast(w)).toMatchObject({ tickets: 1, sales: 4, inputs: 100 })
  const expensive = play(w, { type: 'menu', item: 'special', price: 1 })
  expect(forecast(expensive).sales).toBe(0)
  const offered = until(play(w, { type: 'open' }), (s) => !!s.tickets.length)
  const [t] = offered.tickets
  expect(t).toMatchObject({ guest: 'Homebound passenger', food: 'pearJar', qty: 1, dine: false })
  const held = reload(play(offered, { type: 'accept', id: t.id }))
  expect(available(held, 'pearJar')).toBe(1)
  const canceled = play(held, { type: 'cancel', id: t.id })
  expect(available(canceled, 'pearJar')).toBe(2)
  const paid = reload(serve(held))
  expect(apply(paid, { type: 'serve', id: t.id })).toBe(paid)
  expect(paid.seats).toHaveLength(0)
  expect(paid.ledger.at(-1)).toMatchObject({ delta: 4, cost: 100, actor: 'player' })
  const shut = play(paid, { type: 'close' })
  expect(forecast(shut).sales).toBe(0)
  const again = until(play(shut, { type: 'open' }), (s) => !s.service)
  expect(closeBooks(again)).toMatchObject({ sales: 4, purchases: 2, inputs: 100 })
  const day2 = reload(play(again, { type: 'rest' }))
  expect(day2.lots).toHaveLength(1)
  expect(day2.lots[0]).toMatchObject({ method: 'pearJar', qty: 1 })
  const day3 = reload(play(day2, { type: 'rest' }))
  expect(day3.lots).toHaveLength(0)
  expect(day3.history.at(-1)?.loss).toBe(0)
  expect(day3.town?.land.basket.preserves).toBe(1)
  expect(play(day3, { type: 'rest' }).town?.land.basket.preserves).toBe(1)
  // Use the last jar in a tart. Its one-coin cost belongs to that batch exactly once.
  const tart = play(learn(restock(day3, 'flour'), 'pearTart'), { type: 'wait' })
  expect(tart.town?.land.basket.preserves).toBe(0)
  expect(tart.lots[0]).toMatchObject({ method: 'pearTart', qty: 4, cost: 175 })
  expect(reload(tart)).toEqual(tart)
})

test('a holiday brings a second takeaway. The assistant honors the price, menu limit and wage', () => {
  const w = packed(6)
  const capped = play(w, { type: 'menu', item: 'special', limit: 1 })
  expect(forecast(capped)).toMatchObject({ tickets: 1, sales: 4 })
  expect(forecast(play(w, { type: 'menu', item: 'special', price: 1 }))).toMatchObject({
    tickets: 1,
    sales: 5,
  })
  const open = play(staffed(w), { type: 'cross' })
  const first = until(open, (s) => s.service?.sold === 1)
  const done = until(reload(first), (s) => !s.service)
  expect(closeBooks(done)).toMatchObject({ sales: 8, inputs: 200, wages: 10, operating: -400 })
  expect(done.lots).toHaveLength(0)
  const sales = done.ledger.filter((e) => e.kind === 'sale' && e.day === done.day)
  expect(sales).toHaveLength(2)
  expect(sales.every((e) => e.actor === 'helper' && e.playerZone === 'canal')).toBe(true)
  expect(reload(done)).toEqual(done)
})

test('cart preserves cannot be relabeled for retail and jars need a recorded home process', () => {
  let w = summer()
  for (let i = 0; i < 8; i++) w = play(w, { type: 'rest' })
  const cart = play(
    walk(w, 'supplier'),
    { type: 'market', item: 'preserves' },
    { type: 'market', item: 'preserves' },
  )
  const ready = play(counter(cart), { type: 'panel', page: 'specialties' })
  expect(ready.town?.cart.preserves).toBe(2)
  expect(apply(ready, { type: 'learn', method: 'pearJar' })).toBe(ready)
  const invalid = packed()
  invalid.town!.craft.records = []
  expect(decode(JSON.stringify({ world: invalid, revision: 2, version: 2 }))).toBeNull()
})

test('two homemade jars support a sale from zero cash before a commission is needed', () => {
  const tree = play(visit(summer(), 'allotment'), { type: 'reap', plot: 'tree' })
  const open = play(
    processBatch(counter(tree), 'preserve'),
    { type: 'wait' },
    { type: 'period', period: 'afternoon' },
    { type: 'open' },
  )
  const tea = serve(until(open, (s) => !!s.tickets.length))
  const cart = walk(play(tea, { type: 'close' }), 'supplier')
  expect(cart.cash).toBe(90)
  const bare = reload(
    play(
      cart,
      { type: 'buy', item: 'seed', count: 22 },
      { type: 'market', item: 'beans' },
      { type: 'rest' },
    ),
  )
  expect(bare.cash).toBe(0)
  expect(bare.lots).toHaveLength(0)
  expect(bare.town?.land.basket.preserves).toBe(2)
  expect(canRecover(bare)).toBe(false)
  expect(apply(bare, { type: 'commission' })).toBe(bare)
  const shop = play(
    learn(bare, 'pearJar'),
    { type: 'wait' },
    { type: 'period', period: 'afternoon' },
    { type: 'open' },
  )
  const paid = serve(until(shop, (s) => !!s.tickets.length))
  expect(paid.cash).toBe(4)
  const shut = restock(play(paid, { type: 'close' }), 'seed')
  const last = reload(play(shut, { type: 'rest' }, { type: 'rest' }))
  expect(last.town?.land.basket.preserves).toBe(1)
  expect(canRecover(last)).toBe(true)
})
