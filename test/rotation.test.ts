import { expect, test } from 'vitest'
import { closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { busy } from '../src/sim/production'
import { step, type World } from '../src/sim/world'
import { counter, learn, summer } from './next'
import { play, reload, walk } from './play'

// Each route starts with the same migrated supper save. This isolates the effect
// of weather, choosing the menu and deciding who will serve, even on holidays.
const menus = [
  { day: 1, food: 'light', limit: 4, price: 0 },
  { day: 2, food: 'noodles', limit: 2, price: 1 },
  { day: 3, food: 'youtiao', limit: 3, price: -1 },
  { day: 4, food: 'light', limit: 1, price: 0 },
  { day: 5, food: 'noodles', limit: 2, price: 1 },
  { day: 6, food: 'youtiao', limit: 4, price: -1 },
  { day: 7, food: 'light', limit: 4, price: 0 },
  { day: 8, food: 'noodles', limit: 4, price: -1 },
] as const

function prepare({ day, food, limit, price }: (typeof menus)[number]) {
  let w = counter(summer())
  for (let i = 1; i < day; i++) w = play(w, { type: 'rest' })
  const cart = play(
    walk(w, 'supplier'),
    { type: 'buy', item: 'kit', count: 2 },
    { type: 'buy', item: 'flour', count: 1 },
    { type: 'buy', item: 'tea', count: 4 },
    { type: 'buy', item: 'coffee', count: 2 },
    { type: 'buy', item: 'noodleKit', count: 1 },
  )
  w = play(walk(cart, 'counter'), { type: 'shelf' })
  w =
    day % 2
      ? play(w, { type: 'train', drink: 'coffee' }, { type: 'batch', method: 'tuanzi' })
      : play(w, { type: 'panFry' })
  w = play(w, { type: 'wait' })
  w = food === 'light' ? play(w, { type: 'batch', method: food }) : learn(w, food)
  if (day <= 4) w = play(w, { type: 'wait' })
  return reload(play(w, { type: 'menu', item: 'tuanzi', price, limit }))
}

// Take over at the end of a partial shift. On selected days cancel one
// brewing order and let the detached cup finish before reusing the kettle.
function runShift(w: World, cancel: boolean) {
  let cancelled = false
  const close = w.service!.until
  while (w.service && w.tick < close) {
    const t = w.tickets[0]
    if (!w.shift && t) {
      const id = t.id
      if (!t.actor) w = play(w, { type: 'accept', id })
      else if (t.food && !t.packed) w = play(w, { type: 'pack', id })
      else if (t.cup === 'reserved' && t.drink && !busy(w, t.drink))
        w = play(w, { type: 'brew', id })
      else if (t.cup === 'brewing' && cancel && !cancelled) {
        w = play(w, { type: 'cancel', id })
        cancelled = true
      } else if (!t.drink || t.cup === 'ready') w = play(w, { type: 'serve', id })
      else w = step(w, 0, 0)
    } else w = step(w, 0, 0)
    // Vary the interruption relative to arrivals spaced in whole minutes.
    if (w.tick % 243 === 0) w = reload(w)
  }
  expect(w.service).toBeNull()
  return { done: reload(w), cancelled }
}

test.each(menus)(
  'summer day $day reconciles both periods, all durations and coverage choices',
  (menu) => {
    const prepared = prepare(menu)
    for (const period of ['morning', 'afternoon'] as const) {
      for (const coverage of ['self', 'hour', 'full'] as const) {
        for (const minutes of [60, 120, 180]) {
          const plan = play(
            prepared,
            { type: 'period', period },
            { type: 'coverage', coverage },
            { type: 'duration', minutes },
          )
          const expected = forecast(plan)
          const { done, cancelled } = runShift(
            reload(play(plan, { type: 'open' })),
            menu.day === 4 || menu.day === 6,
          )
          const { sales, wages, inputs } = closeBooks(done)
          const today = done.ledger.filter((e) => e.day === done.day)
          expect(new Set(today.map((e) => e.key)).size).toBe(today.length)
          expect(today.filter((e) => e.kind === 'wage')).toHaveLength(coverage === 'self' ? 0 : 1)
          expect(done.cash).toBe(plan.cash + sales - wages)
          expect(done.tickets).toHaveLength(0)
          if (!cancelled) {
            const paid = today.filter((e) => e.kind === 'sale')
            expect(expected, [period, coverage, minutes].join(' ')).toMatchObject({
              sales,
              wages,
              inputs,
              tickets: paid.length,
              player: paid.filter((e) => e.actor === 'player').length,
            })
          }
          const next = reload(play(done, { type: 'rest' }))
          expect(next.cash).toBe(done.cash)
        }
      }
    }
  },
)
