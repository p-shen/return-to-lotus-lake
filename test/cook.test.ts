import { expect, test } from 'vitest'
import { minute, wage } from '../src/content'
import { decode } from '../src/save'
import { closeBooks } from '../src/sim/economy'
import { apply, waitFor, type World } from '../src/sim/world'
import { counter, summer, visit } from './next'
import { play, reload, restock, staffed, tick } from './play'
import { tomorrow } from './friends'

function cook(w: World) {
  return play(w, { type: 'panel', page: 'cook' })
}
function hireCook() {
  const place = visit(summer(), 'bindery')
  return play(
    place,
    { type: 'hireCook' },
    { type: 'teachCook', method: 'pan' },
    { type: 'teachCook', method: 'light' },
  )
}
test('meet a cook by the bindery in the morning and teach only recorded recipes while both of us are there', () => {
  const start = summer()
  expect(apply(start, { type: 'hireCook' })).toBe(start)
  const evening = visit(waitFor(start, 500 * minute), 'bindery')
  expect(apply(evening, { type: 'hireCook' })).toBe(evening)
  const hired = play(visit(start, 'bindery'), { type: 'hireCook' })
  expect(hired.panel).toBe('cook')
  expect(hired.cash).toBe(start.cash)
  expect(apply(hired, { type: 'teachCook', method: 'noodles' })).toBe(hired)
  expect(apply(hired, { type: 'assignCook', method: 'light' })).toBe(hired)
  const trained = play(reload(hired), { type: 'teachCook', method: 'light' })
  expect(apply(trained, { type: 'teachCook', method: 'light' })).toBe(trained)
  const away = cook(visit(trained, 'bank'))
  expect(apply(away, { type: 'teachCook', method: 'pan' })).toBe(away)
  expect(away.town!.cook.learned).toEqual(['light'])
})

test('the cook at the shop and the proprietor make identical buns. A fee is paid once even across rests before the oven finishes', () => {
  const w = restock(counter(tomorrow(hireCook())), 'flour', 2)
  const personal = play(w, { type: 'batch', method: 'light' })
  const staff = play(cook(w), { type: 'assignCook', method: 'light' })
  expect(staff.plan).toEqual(w.plan)
  expect(staff.jobs).toEqual(personal.jobs)
  expect(staff.stock).toEqual(personal.stock)
  expect(staff.cash).toBe(w.cash - 4)
  expect(staff.ledger.at(-1)).toMatchObject({ actor: 'cook', kind: 'wage', delta: -4 })
  expect(apply(staff, { type: 'batch', method: 'light' })).toBe(staff)
  const busy = cook(staff)
  expect(apply(busy, { type: 'assignCook', method: 'light' })).toBe(busy)
  const done = play(reload(staff), { type: 'wait' })
  expect(done.lots).toEqual(play(personal, { type: 'wait' }).lots)
  expect(done.town!.cook.completed).toBe(1)
  expect(done.town!.cook.duty).toBeNull()
  const bad = structuredClone(staff)
  bad.ledger.pop()
  expect(decode(JSON.stringify({ version: 2, revision: 1, world: bad }))).toBeNull()
  let later = staff
  for (let i = 0; i < 10; i++) later = tomorrow(reload(later))
  const finished = play(reload(later), { type: 'wait' })
  expect(finished.town!.cook.completed).toBe(1)
  expect(finished.history.filter((d) => d.wages)).toHaveLength(3)
  expect(finished.cash).toBe(staff.cash)
  expect(reload(finished)).toEqual(finished)
})

test('with the assistant serving, call for a fresh pan of tuanzi from the canal and see that same batch sell to a neighbor', () => {
  const w = restock(counter(hireCook()), 'kit')
  const first = staffed(w)
  const across = play(first, { type: 'cross' })
  const menu = cook(across)
  expect(tick(menu, 200)).toBe(menu)
  const began = play(menu, { type: 'assignCook', method: 'pan' })
  expect(began.stock.kit).toBe(0)
  expect(began.plan).toEqual(first.plan)
  expect(began.ledger.at(-1)).toMatchObject({ actor: 'cook', delta: -4, playerZone: 'canal' })
  const walk = visit(reload(began), 'landing')
  const result = waitFor(play(walk, { type: 'panel', page: '' }), first.service!.until)
  const sales = result.ledger.filter((r) => r.day === w.day && r.kind === 'sale')
  expect(
    sales.some(
      (s) =>
        s.actor === 'helper' &&
        s.playerZone === 'landing' &&
        s.detail.includes('Neighbor') &&
        s.detail.includes('pan-fried'),
    ),
  ).toBe(true)
  expect(result.ledger.filter((r) => r.day === w.day && r.kind === 'wage')).toHaveLength(2)
  expect(closeBooks(result).wages).toBe(wage + 4)
  expect(reload(result).town!.cook.completed).toBe(1)
})
test('the cook respects the assistant’s reserved wage, shelf space and her 14:00 finish', () => {
  const prep = restock(counter(hireCook()), 'kit', 2)
  const open = staffed({ ...prep, cash: wage + 3 })
  const low = cook(open)
  expect(apply(low, { type: 'assignCook', method: 'pan' })).toBe(low)
  const late = cook(waitFor(prep, 465 * minute))
  expect(apply(late, { type: 'assignCook', method: 'pan' })).toBe(late)
  const full = cook(play(prep, { type: 'batch', method: 'tuanzi' }))
  expect(apply(full, { type: 'assignCook', method: 'pan' })).toBe(full)
})
