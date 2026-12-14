import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { decode } from '../src/save'
import { destination } from '../src/sim/map'
import { apply, waitFor } from '../src/sim/world'
import { counter, summer, visit } from './next'
import { play, reload, restock, staffed, steam, tick, walk } from './play'
import { tomorrow } from './friends'

test('Grandma has a morning walk, midday tea at the courtyard table and a place to meet in the evening', () => {
  const first = summer()
  expect(destination(first, 1440, 360)?.id).toBe('bridge')
  const walkTogether = play(visit(first, 'bridge'), {
    type: 'visitNeighbor',
    who: 'grandma',
    choice: 'first',
  })
  expect(walkTogether.town!.routines.grandma).toMatchObject({ visits: 1, choice: 'first' })
  expect(tick(walkTogether, 400)).toBe(walkTogether)
  const onAnotherDay = tomorrow(reload(walkTogether))
  const lunch = waitFor(onAnotherDay, 340 * minute)
  expect(destination(lunch, 634, 325)?.id).toBe('terrace')
  const seat = play(walk(lunch, 'terrace'), { type: 'panel', page: 'terrace' })
  const second = play(seat, { type: 'visitNeighbor', who: 'grandma' })
  expect(reload(second).town!.routines.grandma!.visits).toBe(2)
  expect(second.seats).toHaveLength(0)
  const evening = waitFor(play(second, { type: 'panel', page: '' }), 715 * minute)
  const bench = play(walk(evening, 'bench'), { type: 'panel', page: 'inspect' })
  expect(apply(bench, { type: 'visitNeighbor', who: 'grandma' })).toBe(bench)
  const thirdDay = waitFor(tomorrow(bench), 715 * minute)
  const third = play(
    walk(thirdDay, 'bench'),
    { type: 'panel', page: 'inspect' },
    { type: 'visitNeighbor', who: 'grandma' },
  )
  expect(third.town!.routines.grandma).toMatchObject({ visits: 3, choice: 'first' })
  expect(third.cash).toBe(first.cash)
  expect(reload(third)).toEqual(third)
})

test('Grandma’s walk can run alongside paid breakfasts and finish across her schedule change', () => {
  const w = staffed(steam(restock(restock(counter(tomorrow(summer())), 'kit'), 'tea', 3)))
  const atBridge = visit(w, 'bridge')
  const shared = play(atBridge, { type: 'visitNeighbor', who: 'grandma', choice: 'second' })
  expect(shared.tick - atBridge.tick).toBe(15 * minute)
  expect(shared.ledger.at(-1)).toMatchObject({ actor: 'helper', playerZone: 'bridge' })
  const late = waitFor(tomorrow(shared), 173 * minute)
  const start = visit(late, 'bridge')
  const across = play(start, { type: 'visitNeighbor', who: 'grandma' })
  expect(across.tick).toBeGreaterThan(180 * minute)
  expect(reload(across)).toEqual(across)
  const reset = visit(tomorrow(across), 'landing')
  expect(apply(reset, { type: 'visitNeighbor', who: 'grandma' })).toBe(reset)
})

test('a supplier, a regular and an assistant have projects with no sales or unpaid work attached', () => {
  const start = summer()
  const cart = play(walk(counter(start), 'supplier'), { type: 'panel', page: 'supplier' })
  const bought = play(cart, { type: 'buy', item: 'tea', count: 1 })
  expect(bought.town!.routines.supplier).toBeUndefined()
  const shared = play(bought, { type: 'visitNeighbor', who: 'supplier', choice: 'first' })
  const offDuty = waitFor(play(shared, { type: 'panel', page: '' }), 680 * minute)
  const assistant = play(visit(offDuty, 'bindery'), {
    type: 'visitNeighbor',
    who: 'assistant',
    choice: 'second',
  })
  const regular = play(visit(assistant, 'landing'), {
    type: 'visitNeighbor',
    who: 'regular',
    choice: 'first',
  })
  expect(regular.ledger).toEqual(bought.ledger)
  expect(regular.helper).toEqual(start.helper)
  expect(regular.town!.people).toEqual(start.town!.people)
  expect(regular.town!.routines.assistant!.visits).toBe(1)
  expect(reload(regular)).toEqual(regular)
  const bad = structuredClone(regular)
  bad.town!.routines.regular!.day++
  expect(decode(JSON.stringify({ version: 2, revision: 4, world: bad }))).toBeNull()
})

test('waiting for lunch is optional and preserves work still in progress. No jump out of a service', () => {
  const early = play(counter(tomorrow(summer())), { type: 'panel', page: 'home' })
  const noon = play(early, { type: 'lunch' })
  expect(noon.tick).toBe(360 * minute)
  expect(noon.panel).toBe('')
  const active = play(staffed(counter(summer())), { type: 'panel', page: 'home' })
  expect(apply(active, { type: 'lunch' })).toBe(active)
})

test('on a wet day Grandma takes tea under the eaves, or at the table if the awning is up', () => {
  const wet = counter(tomorrow(tomorrow(summer())))
  const lunch = (w: typeof wet) => play(w, { type: 'panel', page: 'home' }, { type: 'lunch' })
  const rain = lunch(wet)
  expect(rain.message).toContain('bookbindery')
  const indoors = play(visit(rain, 'bindery'), {
    type: 'visitNeighbor',
    who: 'grandma',
    choice: 'second',
  })
  expect(reload(indoors).town?.visiting).toBe('grandma')
  const covered = lunch(play(wet, { type: 'install', key: 'canopy' }))
  expect(covered.message).toContain('tables')
  const seated = play(
    walk(covered, 'terrace'),
    { type: 'panel', page: 'terrace' },
    { type: 'visitNeighbor', who: 'grandma', choice: 'first' },
  )
  expect(reload(seated).town?.visiting).toBe('grandma')
})
