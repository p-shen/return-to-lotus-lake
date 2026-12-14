import { expect, test } from 'vitest'
import { decode, encode } from '../src/save'
import { apply, type World } from '../src/sim/world'
import {
  begun,
  breakfast,
  play,
  staffed,
  hire,
  walk,
  until,
  serve,
  steam,
  reload,
  tick,
} from './play'

function reject(w: World, edit: (bad: World) => void) {
  const snapshot = JSON.parse(encode(w, 1))
  edit(snapshot.world)
  expect(decode(JSON.stringify(snapshot)), String(edit)).toBeNull()
}

test('reject ambiguous keys and dates, even when an order has left the queue', () => {
  const paid = play(serve(breakfast()), { type: 'close' })
  reject(paid, (b) => {
    b.next = 4
  })
  reject(paid, (b) => {
    b.ledger[0].day++
  })
  reject(paid, (b) => {
    b.ledger[0].key = 'sale/x8'
  })
  reject(paid, (b) => {
    b.ledger[0].tick++
  })
  reject(paid, (b) => {
    b.ledger[0].delta = 0
  })
  reject(paid, (b) => {
    b.ledger.push(b.ledger[0])
  })
  const food = steam(begun())
  reject(food, (b) => {
    b.lots[0].id = 'lot_99'
  })
  reject(food, (b) => {
    b.lots[0].id = 't2'
  })
  reject(food, (b) => {
    b.lots[0].cost = 0
  })
  reject(food, (b) => {
    b.lots[0].method = 'generous'
  })
})

test('every accepted order, drink job and shift refers to compatible live state', () => {
  const b = until(staffed(hire()), (w) => w.tickets[0]?.cup === 'brewing')
  reject(b, (w) => {
    w.shift!.id = 's1'
  })
  reject(b, (w) => {
    w.shift!.wage = 1
  })
  reject(b, (w) => {
    w.jobs[0].link = null
  })
  reject(b, (w) => {
    w.jobs[0].ready = w.tick + 20000
  })
  reject(b, (w) => {
    w.jobs[0].cost = 0
  })
  reject(b, (w) => {
    w.tickets[0].arrived = w.tick + 1
  })
  reject(b, (w) => {
    w.tickets[0].price = 2
  })
  reject(b, (w) => {
    w.tickets[0].drinkPrice = 0
  })
  reject(b, (w) => {
    w.helper.tea = false
  })
  reject(b, (w) => {
    w.tickets[0].holds[0].lot = 'l9999'
  })
  reject(b, (w) => {
    w.plan.duration = 61
  })
  reject(b, (w) => {
    w.plan.board.tea.limit = 0
  })
  reject(b, (w) => {
    w.anchors.morning = null
  })
  reject(b, (w) => {
    w.story.breakfast = null
  })
  reject(b, (w) => {
    w.visits[0].at = w.tick + 1
  })
  expect(reload(tick(b, 120)).cash).toBe(b.cash + 15)
})

test('invalid reservations, copied commissions and a fake away receipt cannot unlock the story', () => {
  const reserve = play(hire(), { type: 'promise' })
  reject(reserve, (w) => {
    w.preorder!.holds = [
      { lot: w.lots[0].id, qty: 1 },
      { lot: w.lots[0].id, qty: 2 },
    ]
  })
  reject(reserve, (w) => {
    w.preorder!.price = 9
  })
  reject(reserve, (w) => {
    w.household.usual = 1
  })
  reject(reserve, (w) => {
    w.household.request = true
  })
  reject(reserve, (w) => {
    w.commission = 'paid'
  })
  const a = until(walk(staffed(hire()), 'bench'), (s) => !!s.awayReceipt)
  reject(a, (w) => {
    w.awayReceipt!.playerZone = 'counter'
  })
  reject(a, (w) => {
    w.awayReceipt!.delta++
  })
  reject(a, (w) => {
    w.awayReceipt!.key = 'sale/t1'
  })
  reject(a, (w) => {
    w.story.meal = { day: w.day, breakfast: 'helper' }
  })
})

test('a remote counter, a missing step and invented dialogue cannot be opened or restored', () => {
  const w = begun()
  expect(apply(w, { type: 'panel', page: 'garden' })).toBe(w)
  expect(apply(w, { type: 'panel', page: 'inspect' })).toBe(w)
  reject(w, (b) => {
    b.panel = 'supplier'
  })
  reject(w, (b) => {
    b.panel = 'staff'
  })
  reject(w, (b) => {
    b.panel = 'shared'
  })
  reject(w, (b) => {
    b.story.lotus = { choice: 'talk', day: 2 }
  })
  reject(w, (b) => {
    b.panel = 'trial'
    b.trial = { method: 'light', stage: 3 }
  })
})

test('forty modest one-hour mornings fund their own replacements with bounded history and stable IDs', () => {
  let w = hire()
  const firstDay = w.day
  const original = w.cash
  let receipt = ''
  for (let i = 0; i < 40; i++) {
    const opening = staffed(w)
    const trip = walk(opening, 'bench')
    const sold = until(trip, (s) => !!s.service?.sold)
    const end = until(reload(sold), (s) => !s.service)
    receipt ||= end.awayReceipt!.key
    expect(end.awayReceipt?.key).toBe(receipt)
    expect(end.ledger.filter((e) => e.kind === 'sale' && e.day === w.day)).toHaveLength(4)
    const next = play(end, { type: 'rest' })
    const atCart = play(
      walk(next, 'supplier'),
      { type: 'buy', item: 'kit', count: 1 },
      { type: 'buy', item: 'tea', count: 2 },
    )
    w = reload(steam(walk(atCart, 'counter')))
    expect(w.next).toBeGreaterThan(opening.next)
  }
  expect(w.day).toBe(firstDay + 40)
  expect(w.cash).toBe(original + 400)
  expect(w.history).toHaveLength(30)
  expect(w.shelf).toBe(false)
  expect(w.ledger.every((e) => e.day >= w.day - 7)).toBe(true)
  expect(w.ledger.some((e) => e.key === receipt)).toBe(false)
})

test('the till must reconcile with both retained transactions and prior closing balances', () => {
  const w = until(walk(staffed(hire()), 'bench'), (s) => !s.service)
  expect(reload(w)).toEqual(w)
  reject(w, (b) => {
    b.cash++
  })
  reject(w, (b) => {
    b.ledger.at(-1)!.delta = -1
  })
  reject(w, (b) => {
    b.history[0].closing++
  })
  reject(w, (b) => {
    b.ledger[0].cost++
  })
  reject(w, (b) => {
    b.history.shift()
  })
  reject(w, (b) => {
    b.ledger.pop()
  })
})

test('a save cannot silently shorten a booked shift, stall a helper or add another receipt to the count', () => {
  const w = until(staffed(hire()), (s) => !!s.service?.sold)
  expect(reload(w)).toEqual(w)
  reject(w, (b) => {
    b.shift!.until--
  })
  reject(w, (b) => {
    b.shift!.nextAt = b.shift!.until + 1
  })
  reject(w, (b) => {
    b.service!.sold++
  })
  reject(w, (b) => {
    b.plan.duration = 120
  })
  const long = play(
    hire(),
    { type: 'duration', minutes: 120 },
    { type: 'coverage', coverage: 'hour' },
    { type: 'open' },
  )
  const handedOver = until(long, (s) => !s.shift)
  expect(reload(handedOver)).toEqual(handedOver)
  reject(handedOver, (b) => {
    b.ledger.at(-1)!.tick--
  })
  reject(handedOver, (b) => {
    b.plan.coverage = 'full'
  })
})

test('the queue cannot claim duplicate arrivals, missing visitors or more chairs than the courtyard has', () => {
  const first = breakfast()
  reject(first, (b) => {
    b.visits = []
  })
  reject(first, (b) => {
    b.tickets[0].guest = 'Visitor'
  })
  reject(first, (b) => {
    b.tickets.push({ ...b.tickets[0], id: 't' + b.next++ })
  })
  const diner = until(first, (s) => s.tickets.some((t) => t.dine))
  reject(diner, (b) => {
    b.seats = [0, 1, 2, 3].map((seat) => ({ seat, guest: 'Neighbor', at: b.tick }))
  })
})
