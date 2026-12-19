import { expect, test } from 'vitest'
import { apply, type World } from '../src/sim/world'
import { closeBooks, canRecover } from '../src/sim/economy'
import { spaces } from '../src/sim/production'
import {
  begun,
  hire,
  staffed,
  play,
  tick,
  walk,
  reload,
  restock,
  steam,
  serve,
  until,
} from './play'

// Spend all opening cash on seeds. Use the tea, then leave every prepared portion unsold.
function broke() {
  const empty = restock(begun(), 'seed', 3)
  const warm = steam(empty)
  const opened = play(warm, { type: 'open' })
  const first = until(opened, (w) => w.tickets.length > 0)
  const a = play(
    first,
    { type: 'accept', id: first.tickets[0].id },
    { type: 'brew', id: first.tickets[0].id },
  )
  const closed = play(tick(a, 120), { type: 'close' }, { type: 'rest' })
  const second = until(play(closed, { type: 'open' }), (w) => w.tickets.length > 0)
  const id = second.tickets[0].id
  const refused = tick(play(second, { type: 'accept', id }, { type: 'brew', id }), 120)
  return play(refused, { type: 'rest' })
}

test('recover only once per day through actual steamer work and a collected commission', () => {
  const w = broke()
  expect(w.cash).toBe(0)
  expect(w.stock.tea).toBe(0)
  expect(w.lots).toHaveLength(0)
  expect(canRecover(w)).toBe(true)
  const accepted = play(w, { type: 'commission' })
  expect(accepted.stock.kit).toBe(0)
  const cooking = play(accepted, { type: 'prepare' })
  expect(spaces(cooking)).toBe(1)
  expect(apply(cooking, { type: 'collect' })).toBe(cooking)
  const ready = tick(reload(tick(cooking, 200)), 400)
  expect(ready.cash).toBe(0)
  expect(ready.lots).toHaveLength(0)
  expect(spaces(ready)).toBe(1)
  const paid = play(reload(ready), { type: 'collect' })
  expect(paid.cash).toBe(8)
  expect(spaces(paid)).toBe(2)
  expect(apply(paid, { type: 'collect' })).toBe(paid)
  const brokeAgain = restock(paid, 'seed', 2)
  expect(apply(brokeAgain, { type: 'commission' })).toBe(brokeAgain)
  expect(canRecover(play(brokeAgain, { type: 'rest' }))).toBe(true)
  const restarted = play(steam(restock(paid, 'kit')), { type: 'open' })
  const sold = serve(until(restarted, (w) => w.tickets.length > 0))
  expect(sold.cash).toBe(12)
  expect(sold.shelf).toBe(false)
})

test('a short staffed service covers its supplies and wage, including replacement stock', () => {
  const w = hire()
  const end = tick(staffed(w), 1800)
  expect(end.cash).toBe(w.cash + 20)
  expect(closeBooks(end)).toMatchObject({
    sales: 30,
    inputs: 1000,
    wages: 10,
    operating: 1000,
    purchases: 10,
    cashChange: 10,
  })
  const resupplied = restock(restock(end, 'kit'), 'tea', 2)
  expect(resupplied.cash).toBe(w.cash + 10)
  expect(closeBooks(resupplied)).toMatchObject({ operating: 1000, cashChange: 0, purchases: 20 })
  const next = play(resupplied, { type: 'rest' })
  expect(next.history.at(-1)).toEqual(closeBooks(resupplied))
  expect(closeBooks(next).sales).toBe(0)
})

test('buying an optional shelf adds one batch slot and never changes eligibility to hire', () => {
  const w = { ...begun(), cash: 30 } satisfies World
  expect(spaces(w)).toBe(2)
  const a = play(walk(w, 'supplier'), { type: 'panel', page: 'supplier' }, { type: 'shelf' })
  expect(a.cash).toBe(12)
  expect(spaces(a)).toBe(3)
  expect(a.helper).toEqual(w.helper)
  expect(apply(a, { type: 'shelf' })).toBe(a)
  expect(closeBooks(a)).toMatchObject({ improvements: 18, operating: 0, cashChange: -18 })
  const full = steam(steam(steam(restock({ ...a, cash: 30 }, 'kit', 3))))
  expect(spaces(full)).toBe(0)
  expect(apply(full, { type: 'batch', method: 'tuanzi' })).toBe(full)
})

test('prepared food stays for one more day, then clears once as an operating loss', () => {
  const w = steam(begun())
  const next = play(w, { type: 'rest' })
  expect(next.lots[0].qty).toBe(4)
  const gone = play(reload(next), { type: 'rest' })
  expect(gone.lots).toHaveLength(0)
  expect(gone.history.at(-1)).toMatchObject({ loss: 800, cashChange: 0, operating: -800 })
  const later = play(gone, { type: 'rest' })
  expect(later.history.at(-1)?.loss).toBe(0)
  expect(later.cash).toBe(w.cash)
})

test('no early bailout with sellable stock or money and no packing the commission for ordinary sale', () => {
  const w = begun()
  expect(canRecover(w)).toBe(false)
  const a = restock(w, 'seed', 3)
  expect(canRecover(a)).toBe(false)
  expect(apply(walk(a, 'garden'), { type: 'commission' }).cash).toBe(0)
  const ready = play(broke(), { type: 'commission' }, { type: 'prepare' }, { type: 'wait' })
  expect(apply(ready, { type: 'open' })).toBe(ready)
})
