import { expect, test } from 'vitest'
import { minute, night } from '../src/content'
import { decode } from '../src/save'
import { apply, type World } from '../src/sim/world'
import { play, tick, reload } from './play'
import { dating, married, tomorrow } from './friends'
import { visit } from './next'

const home = (w: World) => play(w, { type: 'panel', page: 'home' })
const family = (w: World) => play(home(w), { type: 'familyTime' })
const welcome = (w: World) =>
  play(family(w), { type: 'talkAboutGrowing' }, { type: 'confirmGrowth' })

test('children are a separate choice. Dating, a wedding, a pause and a cancelled invitation all leave the decision open', () => {
  const early = home(tomorrow(dating('binder')))
  expect(apply(early, { type: 'familyTime' })).toBe(early)
  const ask = play(family(tomorrow(married('binder'))), { type: 'talkAboutGrowing' })
  expect(tick(ask, 480)).toBe(ask)
  expect(reload(ask).town!.family.child).toBeNull()
  let later = tomorrow(ask)
  for (let i = 0; i < 45; i++) later = tomorrow(later)
  expect(reload(later).town!.family.child).toBeNull()
  const first = welcome(later)
  expect(first.town!.family.child).toMatchObject({ stage: 0, since: first.day, moments: [] })
  expect(apply(first, { type: 'confirmGrowth' })).toBe(first)
  expect(apply(first, { type: 'talkAboutGrowing' })).toBe(first)
  expect(first.town!.people.bond).toEqual(ask.town!.people.bond)
  expect(first.cash).toBe(ask.cash)
})

test.each(['first', 'second'] as const)(
  'each stage remembers a %s choice, an outing in the right place and an explicit decision to grow',
  (choice) => {
    const route =
      choice === 'first'
        ? (['landing', 'bank', 'bridge', 'bindery', 'allotment'] as const)
        : (['bridge', 'allotment', 'landing', 'bank', 'bindery'] as const)
    const start = tomorrow(married('wright'))
    let w = welcome(start)
    for (let i = 0; i < 5; i++) {
      const moment = play(w, { type: 'childMoment', choice })
      expect(moment.tick - w.tick).toBe(20 * minute)
      expect(reload(moment).town!.family.child!.moments[i]).toEqual({
        day: w.day,
        choice,
        outing: null,
      })
      expect(apply(moment, { type: 'childMoment', choice })).toBe(moment)
      const early = family(tomorrow(moment))
      expect(apply(early, { type: 'talkAboutGrowing' })).toBe(early)
      const elsewhere = visit(early, route[(i + 1) % 5])
      expect(apply(elsewhere, { type: 'familyWalk' })).toBe(elsewhere)
      const there = visit(elsewhere, route[i])
      const together = play(there, { type: 'familyWalk' })
      expect(together.tick - there.tick).toBe(25 * minute)
      expect(reload(together).town!.family.child!.moments[i].outing).toBe(there.day)
      const again = visit(together, route[i])
      expect(apply(again, { type: 'familyWalk' })).toBe(again)
      let muchLater = tomorrow(again)
      for (let d = 0; d < 33; d++) muchLater = tomorrow(muchLater)
      const stay = family(muchLater)
      expect(stay.town!.family.child!.stage).toBe(i)
      if (i === 4) {
        expect(apply(stay, { type: 'talkAboutGrowing' })).toBe(stay)
        w = play(stay, { type: 'visitChild' })
        expect(reload(w).town!.family.child!.moments).toHaveLength(5)
      } else {
        const ask = play(stay, { type: 'talkAboutGrowing' })
        expect(tomorrow(ask).town!.family.child!.stage).toBe(i)
        w = play(reload(ask), { type: 'confirmGrowth' })
        expect(w.town!.family.child!.stage).toBe(i + 1)
        expect(apply(w, { type: 'confirmGrowth' })).toBe(w)
      }
    }
    expect(w.cash).toEqual(start.cash)
    expect(w.helper).toEqual(start.helper)
    expect(w.town!.people).toEqual(start.town!.people)
  },
)
test('a family moment respects nightfall and a malformed childhood history cannot be loaded', () => {
  const w = welcome(tomorrow(married('wright')))
  const late = { ...w, tick: night - 1 }
  expect(apply(late, { type: 'childMoment', choice: 'first' })).toBe(late)
  const invalid = structuredClone(w)
  invalid.town!.family.child!.stage = 4
  expect(decode(JSON.stringify({ version: 2, revision: 1, world: invalid }))).toBeNull()
})
