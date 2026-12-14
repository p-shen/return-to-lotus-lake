import { expect, test } from 'vitest'
import { decode } from '../src/save'
import { minute } from '../src/content'
import { apply, waitFor } from '../src/sim/world'
import { whereabouts } from '../src/sim/people'
import { counter, summer, visit } from './next'
import { play, reload, restock, steam, staffed, tick } from './play'
import { dating, friends, meet, proposed, tomorrow } from './friends'

test.each(['binder', 'wright'] as const)(
  'a complete friendship for the %s takes time, remembers a choice and lasts indefinitely',
  (who) => {
    const a = meet(summer(), who)
    expect(tick(a, 240)).toBe(a)
    expect(apply(a, { type: 'intention', what: 'date' })).toBe(a)
    const first = play(a, { type: 'spendTime' })
    expect(first.tick - a.tick).toBe(20 * minute)
    const already = meet(reload(first), who)
    expect(apply(already, { type: 'spendTime' })).toBe(already)
    const second = meet(tomorrow(first), who)
    expect(apply(second, { type: 'spendTime' })).toBe(second)
    const decision = play(second, { type: 'spendTime', reply: 'second' })
    expect(decision.town!.people[who].choice).toBe('second')
    const finished = play(meet(tomorrow(reload(decision)), who), { type: 'spendTime' })
    expect(finished.town!.people.encounter?.step).toBe('finished')
    expect(finished.town!.people[who].visits).toBe(3)
    let w = tomorrow(finished)
    for (let i = 0; i < 35; i++) w = tomorrow(w)
    expect(w.cash).toBe(a.cash)
    expect(w.town!.people[who]).toEqual(finished.town!.people[who])
    const kept = play(meet(w, who), { type: 'spendTime' })
    expect(kept.town!.people.bond).toBeNull()
    expect(kept.town!.people.encounter?.step).toBe('routine')
    expect(reload(kept)).toEqual(kept)
  },
)
test('a morning with the boatwright continues a real shift. Reading the result pauses everything', () => {
  const morning = counter(play(summer(), { type: 'rest' }))
  const breakfast = steam(restock(restock(morning, 'kit'), 'tea', 2))
  const date = meet(staffed(breakfast), 'wright')
  expect(date.tickets.length).toBe(0)
  const after = play(reload(date), { type: 'spendTime' })
  const sales = after.ledger.filter((e) => e.day === after.day && e.kind === 'sale')
  expect(sales).toMatchObject([
    {
      actor: 'helper',
      playerZone: 'landing',
      delta: 15,
      detail: expect.stringContaining('Household'),
    },
    { actor: 'helper', playerZone: 'landing', delta: 6, detail: expect.stringContaining('Walker') },
  ])
  expect(tick(after, 4500)).toBe(after)
  const noon = waitFor(play(after, { type: 'panel', page: '' }), 360 * minute)
  expect(whereabouts(noon, 'wright')).not.toBe('landing')
  const nobody = visit(noon, 'landing')
  expect(apply(nobody, { type: 'meet', who: 'wright' })).toBe(nobody)
  expect(nobody.town!.people.binder.visits).toBe(0)
})
test('dating and returning to friendship both require intent. No financial reward, penalty or lost project', () => {
  const w = friends('binder', 'second')
  const ask = play(meet(w, 'binder'), { type: 'intention', what: 'date' })
  const left = play(ask, { type: 'panel', page: '' })
  expect(left.town!.people.bond).toBeNull()
  const start = play(reload(ask), { type: 'confirmIntention' })
  expect(start.town!.people.bond).toMatchObject({ who: 'binder', dates: 1, wedding: null })
  const again = meet(tomorrow(start), 'binder')
  expect(apply(again, { type: 'intention', what: 'marry' })).toBe(again)
  const part = play(again, { type: 'intention', what: 'part' }, { type: 'confirmIntention' })
  expect(part.cash).toBe(w.cash)
  expect(part.town!.people.bond).toBeNull()
  expect(part.town!.people.binder.choice).toBe('second')
  expect(reload(part)).toEqual(part)
})
test.each(['wright', 'binder'] as const)(
  'the %s still works after marriage. A proposal can be put away and a spouse is never added by a calendar change',
  (who) => {
    const proposal = proposed(who)
    const later = tomorrow(proposal)
    expect(later.town!.people.bond?.wedding).toBeNull()
    const wedding = play(reload(proposal), { type: 'confirmIntention' })
    expect(wedding.town!.people.bond?.wedding).toBe(wedding.day)
    expect(wedding.town!.people.bond?.preference).toBe('second')
    const before = tomorrow(wedding)
    const after = meet(before, who)
    expect(whereabouts(after, who)).toBe(who === 'binder' ? 'bindery' : 'landing')
    expect(after.cash).toBe(summer().cash)
    expect(apply(after, { type: 'intention', what: 'date' })).toBe(after)
    const bad = structuredClone(after)
    bad.town!.people[who].visits = 0
    expect(decode(JSON.stringify({ version: 2, world: bad, revision: 1 }))).toBeNull()
    expect(reload(after)).toEqual(after)
    expect(dating(who).day).toBeLessThan(wedding.day)
  },
)
