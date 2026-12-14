import { test, expect } from 'vitest'
import { minute } from '../src/content'
import { spendable } from '../src/sim/economy'
import { settleShift } from '../src/sim/helper'
import { apply } from '../src/sim/world'
import { begun, hire, staffed, play, walk, until, tick, reload, restock } from './play'

test('two successful services unlock training, then a wage hold protects spendable cash', () => {
  expect(apply(begun(), { type: 'hire' }).helper.hired).toBe(false)
  const prepared = hire()
  const w = staffed(prepared)
  expect(w.shift?.wage).toBe(10)
  expect(spendable(w)).toBe(prepared.cash - 10)
  const atCart = walk(w, 'supplier')
  expect(apply(atCart, { type: 'buy', item: 'tea', count: spendable(w) + 1 })).toBe(atCart)
  const ended = play(atCart, { type: 'close' })
  expect(ended.cash).toBe(prepared.cash - 10)
  expect(ended.shift).toBeNull()
  expect(ended.ledger.filter((e) => e.kind === 'wage')).toHaveLength(1)
  expect(settleShift(ended, w.shift!.id)).toBe(ended)
  const poor = { ...prepared, cash: 9 }
  const wants = play(poor, { type: 'coverage', coverage: 'full' })
  expect(apply(wants, { type: 'open' })).toBe(wants)
})

test('a trained worker serves an actual household ticket at full quality while the player is at the bench', () => {
  const open = staffed(hire())
  const bench = walk(open, 'bench')
  expect(bench.tickets).toHaveLength(0)
  const brewing = until(bench, (w) => w.tickets[0]?.cup === 'brewing')
  expect(brewing.tickets[0]).toMatchObject({ actor: 'helper', packed: true, qty: 2 })
  const paused = reload(play(brewing, { type: 'panel', page: 'inspect' }))
  expect(tick(paused, 3000)).toEqual(paused)
  const resumed = play(paused, { type: 'panel', page: '' })
  const a = tick(resumed, 150),
    b = tick(brewing, 150)
  expect(a).toEqual(b)
  expect(a.ledger.at(-1)).toMatchObject({
    actor: 'helper',
    playerZone: 'bench',
    delta: 15,
    cost: 500,
    kind: 'sale',
    key: 'sale/' + brewing.tickets[0].id,
  })
  expect(a.cash).toBe(open.cash + 15)
  expect(a.lots[0].qty).toBe(2)
  expect(a.stock.tea).toBe(1)
  expect(a.awayReceipt?.key).toBe(a.ledger.at(-1)?.key)
  const closed = tick(reload(a), 60 * minute)
  expect(closed.cash).toBe(open.cash + 30 - 10)
  expect(closed.lots).toHaveLength(0)
  expect(closed.ledger.filter((e) => e.kind === 'wage')).toHaveLength(1)
  expect(closed.service).toBeNull()
})

test('untrained coffee stays off a covered menu and training earns the same unit price', () => {
  const available = restock(hire(), 'coffee')
  const afternoon = play(available, { type: 'period', period: 'afternoon' })
  const untrained = tick(staffed(afternoon), 60 * minute)
  expect(untrained.stock.coffee).toBe(1)
  const trained = tick(staffed(play(afternoon, { type: 'train', drink: 'coffee' })), 60 * minute)
  expect(trained.stock.coffee).toBe(0)
  expect(
    trained.ledger.filter((e) => e.actor === 'helper' && e.kind === 'sale').map((e) => e.delta),
  ).toEqual([3, 4])
})

// Hold the only kettle with a late tea. The commuter's six-minute coffee
// can then finish at the shift bell, or a minute into the owner's turn.
function closingCoffee(handover: boolean) {
  const trained = play(restock(hire(), 'coffee'), { type: 'train', drink: 'coffee' })
  const active = handover
    ? play(
        trained,
        { type: 'duration', minutes: 120 },
        { type: 'coverage', coverage: 'hour' },
        { type: 'open' },
      )
    : staffed(trained)
  const first = until(active, (w) => !!w.tickets.length)
  const id = first.tickets[0].id
  const packed = play(first, { type: 'accept', id }, { type: 'pack', id })
  const commuter = until(packed, (w) => w.tickets.some((t) => t.guest === 'Commuter'))
  const withTea = play(tick(commuter, handover ? minute : 0), { type: 'brew', id })
  const ready = until(withTea, (w) => w.tickets.find((t) => t.id === id)?.cup === 'ready')
  const served = play(ready, { type: 'serve', id })
  const before = tick(served, served.shift!.until - served.tick - 1)
  expect(before.tickets).toMatchObject([{ actor: 'helper', drink: 'coffee', cup: 'brewing' }])
  expect(before.jobs[0].ready).toBe(before.shift!.until + (handover ? minute : 0))
  return reload(before)
}

test('final scheduled handover settles before closing and pays both exactly once', () => {
  const brewing = closingCoffee(false)
  const w = tick(brewing, 1)
  expect(w.cash).toBe(brewing.cash + 4 - 10)
  expect(w.ledger.slice(-2).map((e) => e.key)).toEqual([
    'sale/' + brewing.tickets[0].id,
    'wage/' + brewing.shift!.id,
  ])
  expect(tick(reload(w), 100).cash).toBe(w.cash)
  expect(settleShift(w, brewing.shift!.id)).toBe(w)
})

test('a shorter shift returns an unfinished ticket without re-reserving ingredients', () => {
  const brewing = closingCoffee(true)
  const w = tick(brewing, 1)
  expect(w.service).not.toBeNull()
  expect(w.shift).toBeNull()
  expect(w.tickets[0].actor).toBe('player')
  expect(w.cash).toBe(brewing.cash - 10)
  const ready = tick(reload(w), minute)
  const sold = play(ready, { type: 'serve', id: ready.tickets[0].id })
  expect(sold.stock.coffee).toBe(0)
  expect(sold.cash).toBe(brewing.cash - 10 + 4)
  expect(sold.lots).toHaveLength(0)
})
