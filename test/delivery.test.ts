import { expect, test } from 'vitest'
import { decode } from '../src/save'
import { apply, type World } from '../src/sim/world'
import { closeBooks } from '../src/sim/economy'
import { tomorrow } from './friends'
import { counter, summer } from './next'
import { play, reload, walk, steam, staffed, until, tick } from './play'

const arrange = { type: 'standing', list: 'breakfast' } as const
const cancel = { type: 'standing', list: null } as const

function cart(w: World) {
  return play(walk(w, 'supplier'), { type: 'panel', page: 'supplier' })
}

function meet() {
  const hello = play(cart(counter(summer())), {
    type: 'visitNeighbor',
    who: 'supplier',
    choice: 'second',
  })
  return play(hello, { type: 'panel', page: '' }, { type: 'panel', page: 'supplier' })
}

test('a cart visit can earn a morning delivery without buying affection or losing basic supplies', () => {
  const start = cart(counter(summer()))
  const bought = play(start, { type: 'buy', item: 'tea', count: 1 })
  expect(apply(bought, arrange)).toBe(bought)
  const tampered = structuredClone(start)
  tampered.town!.standing = 'breakfast'
  expect(decode(JSON.stringify({ version: 2, revision: 1, world: tampered }))).toBeNull()
  const ordinary = tomorrow(meet())
  expect(ordinary.cash).toBe(start.cash)
  expect(ordinary.stock).toEqual(start.stock)
  expect(apply(ordinary, arrange)).toBe(ordinary)
})

test('morning orders top up missing amounts, survive reload and never bill for a day off twice', () => {
  const arranged = play(meet(), arrange)
  const home = play(arranged, { type: 'panel', page: 'home' })
  expect(tick(home, 28800)).toBe(home)
  expect(home.stock).toMatchObject({ kit: 0, tea: 1 })
  const filled = reload(play(reload(home), { type: 'rest' }))
  expect(filled.stock).toMatchObject({ kit: 1, tea: 2 })
  expect(filled.cash).toBe(home.cash - 9)
  expect(closeBooks(filled)).toMatchObject({ purchases: 9, cashChange: -9, operating: 0 })
  expect(filled.ledger.at(-1)).toMatchObject({
    tick: 0,
    kind: 'purchase',
    day: home.day + 1,
    delta: -9,
    detail: 'Morning delivery · 1 × Tuanzi kit, 1 × Prepared tea',
  })
  const later = tomorrow(filled)
  expect(later.cash).toBe(filled.cash)
  expect(later.ledger.filter((e) => e.day === later.day)).toHaveLength(0)
  const sold = until(staffed(steam(later)), (w) => !w.service)
  expect(sold.stock).toMatchObject({ kit: 0, tea: 0 })
  const second = reload(tomorrow(sold))
  expect(closeBooks(second).purchases).toBe(10)
  const stop = play(steam(second), { type: 'panel', page: 'home' }, cancel, { type: 'rest' })
  expect(reload(stop).town?.standing).toBeNull()
  expect(stop.stock.kit).toBe(0)
  expect(stop.cash).toBe(second.cash)
})

test('a whole delivery waits if it would leave less than the assistant wage', () => {
  const signed = play(meet(), arrange, { type: 'buy', item: 'coffee', count: 36 })
  expect(signed.cash).toBe(17)
  const skipped = reload(tomorrow(signed))
  expect(skipped.cash).toBe(signed.cash)
  expect(skipped.stock).toEqual(signed.stock)
  expect(skipped.message).toContain('Delivery skipped')
  expect(skipped.town?.standing).toBe('breakfast')
})

test('an early close returns unbrewed stock before the cart bills and keeps the wage settlement on yesterday’s books', () => {
  const signed = play(meet(), arrange)
  const busy = until(staffed(walk(signed, 'counter')), (w) => w.tickets[0]?.cup === 'reserved')
  expect(busy.stock.tea).toBe(0)
  const next = reload(tomorrow(busy))
  expect(next.history.at(-1)).toMatchObject({ wages: 10, purchases: 0 })
  expect(next.stock).toMatchObject({ tea: 2, kit: 1 })
  expect(closeBooks(next)).toMatchObject({ purchases: 9, wages: 0 })
  expect(next.cash).toBe(signed.cash - 19)
})
