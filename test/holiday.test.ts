import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { calendar, seasons } from '../src/sim/calendar'
import { schedule } from '../src/sim/demand'
import { forecast } from '../src/sim/forecast'
import { apply, waitFor, type World } from '../src/sim/world'
import { counter, summer } from './next'
import { play, reload, restock, steam } from './play'
import { tomorrow } from './friends'

export function advanceDays(w: World, n: number) {
  for (let i = 0; i < n; i++) w = tomorrow(w)
  return w
}
export function feastDay() {
  const supplies = restock(counter(advanceDays(summer(), 6)), 'kit', 2)
  return play(
    steam(steam(supplies)),
    { type: 'menu', item: 'tea', limit: 0 },
    { type: 'period', period: 'afternoon' },
    { type: 'coverage', coverage: 'full' },
  )
}
test('six real festival visitors, four seats and a takeaway overflow without flooding the shop on reopen', () => {
  const prep = feastDay()
  expect(forecast(prep)).toMatchObject({
    sales: 36,
    inputs: 1200,
    wages: 10,
    operating: 1400,
    tickets: 6,
  })
  const open = play(prep, { type: 'open' })
  const full = waitFor(open, open.tick + 21 * minute)
  expect(full.seats).toHaveLength(4)
  expect(full.tickets[0]).toMatchObject({ dine: false, food: 'tuanzi' })
  expect(full.visits.at(-1)!.reason).toBe('Full · takeaway')
  const paid = waitFor(reload(full), open.tick + 29 * minute)
  expect(paid.visits.filter((v) => v.reason === 'Full · takeaway')).toHaveLength(2)
  expect(paid.service!.sold).toBe(6)
  const settled = waitFor(paid, open.service!.until)
  expect(settled.seats).toEqual([])
  expect(settled.cash - prep.cash).toBe(26)
  expect(settled.lots.reduce((s, l) => s + l.qty, 0)).toBe(2)
  const later = play(settled, { type: 'duration', minutes: 120 }, { type: 'open' })
  const end = waitFor(later, later.service!.until)
  expect(end.ledger.filter((e) => e.day === end.day && e.kind === 'sale')).toHaveLength(6)
  expect(end.visits.filter((v) => v.name === 'Lantern painter')).toHaveLength(1)
  expect(apply(end, { type: 'open' })).toBe(end)
  expect(reload(settled)).toEqual(settled)
})
test('each gathering adds a finite afternoon rush on both days and the extended coffee menu retains distinct arrival times', () => {
  let w = summer()
  for (let i = 0; i < 64; i++) {
    const date = calendar(w)
    const afternoon = play(counter(w), { type: 'period', period: 'afternoon' })
    for (const coffee of ['coffee', 'dawnRoast', 'deepRoast', 'espresso'] as const) {
      const visits = schedule({ ...afternoon, plan: { ...afternoon.plan, coffee } })
      expect(new Set(visits.map((v) => v.at)).size).toBe(visits.length)
      expect(visits.filter((v) => v.food?.some(([f]) => f === 'tuanzi'))).toHaveLength(
        date.day >= 7 ? 6 : 0,
      )
    }
    expect(date.season).toBe(seasons[Math.floor(i / 8) % 4])
    w = tomorrow(w)
  }
})

test('a household that collected a guest order returns with a bigger holiday basket, with its usual two as a fallback', () => {
  const first = summer()
  expect(first.household.visited).toBe(true)
  const morning = (n: number) =>
    play(steam(restock(counter(advanceDays(first, n)), 'kit')), {
      type: 'coverage',
      coverage: 'full',
    })
  const prep = morning(6)
  const forecastGuest = forecast(prep).visits[0]
  expect(forecastGuest.reason).toContain('holiday guest')
  expect(forecastGuest.order).toContain('3 ×')
  const open = play(prep, { type: 'open' })
  const arrived = waitFor(open, open.tick + 5 * minute)
  expect(arrived.tickets[0]).toMatchObject({
    guest: 'Household',
    qty: 3,
    preorder: false,
    price: 6,
  })
  const paid = waitFor(reload(arrived), open.tick + 12 * minute)
  expect(paid.ledger.at(-1)).toMatchObject({ actor: 'helper', cost: 700, delta: 21 })
  expect(paid.lots[0].qty).toBe(1)
  const capped = play(morning(7), { type: 'menu', item: 'tuanzi', limit: 2 })
  expect(forecast(capped).visits[0].order).toContain('2 ×')
  const pricey = play(prep, { type: 'menu', item: 'tuanzi', price: 1 })
  expect(forecast(pricey).visits[0].order).toBe('')
  expect(forecast(morning(8)).visits[0].order).toContain('2 ×')
})
