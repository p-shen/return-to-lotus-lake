import { expect, test } from 'vitest'
import { accept, handover } from '../src/sim/service'
import { apply, newGame } from '../src/sim/world'
import { begun, breakfast, play, reload, tick } from './play'

test('Grandma waits for the choice and an ordinary tick never closes a dialogue', () => {
  const w = newGame()
  expect(w.panel).toBe('intro')
  const question = play(w, { type: 'panel', page: 'ask' })
  expect(tick(question, 1000)).toEqual(question)
  expect(play(reload(question), { type: 'handover' }).panel).toBe('')
})

test('the steamer consumes one kit and produces one batch across a reload', () => {
  const w = play(begun(), { type: 'batch', method: 'tuanzi' })
  expect(w.stock.kit).toBe(0)
  expect(w.lots).toHaveLength(0)
  const full = { ...w, stock: { ...w.stock, kit: 1 } }
  expect(apply(full, { type: 'batch', method: 'tuanzi' })).toBe(full)
  const before = tick(w, 599)
  expect(before.lots).toHaveLength(0)
  const after = tick(reload(before), 1)
  expect(after.jobs).toHaveLength(0)
  expect(after.lots.map((l) => l.qty)).toEqual([4])
  expect(tick(reload(after), 900).lots).toEqual(after.lots)
})

test('reserve the last portion once and require a packing action before payment', () => {
  const w = breakfast()
  const tiny = { ...w.tickets[0], qty: 1, drink: null, drinkPrice: 0 }
  const remaining = {
    ...w,
    lots: [{ ...w.lots[0], qty: 1 }],
    tickets: [
      { ...tiny, id: 't1' },
      { ...tiny, id: 't2' },
    ],
  }
  const a = accept(remaining, 't1', 'player')
  expect(accept(a, 't2', 'player')).toBe(a)
  expect(handover(a, 't1', 'player')).toBe(a)
  const b = handover(play(a, { type: 'pack', id: 't1' }), 't1', 'player')
  expect(b.cash).toBe(w.cash + 6)
  expect(handover(b, 't1', 'player')).toBe(b)
  expect(b.lots).toHaveLength(0)
})

test('two household portions and one tea become exactly one fifteen-coin receipt', () => {
  const offered = breakfast()
  const t = offered.tickets[0]
  expect(t).toMatchObject({ qty: 2, food: 'tuanzi', drink: 'tea' })
  const id = t.id
  const accepted = play(offered, { type: 'accept', id }, { type: 'pack', id }, { type: 'brew', id })
  expect(accepted.stock.tea).toBe(1)
  const soon = reload(tick(accepted, 119))
  expect(apply(soon, { type: 'serve', id })).toBe(soon)
  const paid = play(tick(soon, 1), { type: 'serve', id })
  expect(paid.lots[0].qty).toBe(2)
  expect(paid.cash).toBe(27)
  expect(paid.ledger).toMatchObject([{ key: 'sale/' + id, delta: 15, cost: 500, actor: 'player' }])
  expect(paid.tickets).toHaveLength(0)
  const loaded = reload(paid)
  expect(apply(loaded, { type: 'serve', id })).toBe(loaded)
  expect(loaded.household.usual).toBe(2)
})

test('declining a brewing ticket releases food without cloning tea leaves or losing the cup', () => {
  const w = breakfast()
  const id = w.tickets[0].id
  const a = play(w, { type: 'accept', id }, { type: 'brew', id }, { type: 'cancel', id })
  expect(a.lots[0].qty).toBe(4)
  expect(a.stock.tea).toBe(1)
  const after = tick(reload(a), 120)
  expect(after.cups.tea).toBe(1)
  expect(after.cash).toBe(w.cash)
})

test('rest freezes unfinished work until the remaining active ticks pass', () => {
  const w = tick(play(begun(), { type: 'batch', method: 'tuanzi' }), 500)
  const morning = play(w, { type: 'rest' })
  expect(morning.day).toBe(2)
  expect(tick(morning, 99).lots).toHaveLength(0)
  expect(tick(morning, 100).lots[0].qty).toBe(4)
})
