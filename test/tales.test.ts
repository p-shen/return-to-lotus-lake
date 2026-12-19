import preview from '../src/tales/preview.json'
import { calendar } from '../src/sim/calendar'
import { test, expect } from 'vitest'
import { apply, waitFor, type World } from '../src/sim/world'
import { minute } from '../src/content'
import { availableTales, completed, visits, type Arc } from '../src/sim/tales'
import { worldSchema, type Food } from '../src/sim/model'
import { inTown } from '../src/sim/map'
import { freePortions } from '../src/sim/production'
import { play, reload, restock, walk, tick, staffed, steam } from './play'
import { meet, tomorrow } from './friends'
import { counter, summer, visit, learn } from './next'

function ready() {
  let w = summer()
  for (let i = 0; i < 3; i++) {
    w = play(
      meet(w, 'binder'),
      { type: 'spendTime', reply: i === 1 ? 'first' : undefined },
      { type: 'panel', page: '' },
    )
    w = waitFor(w, 660 * minute)
    w = play(visit(w, 'bindery'), { type: 'visitNeighbor', who: 'assistant', choice: 'second' })
    w = play(visit(w, 'landing'), { type: 'visitNeighbor', who: 'regular', choice: 'second' })
    w = tomorrow(w)
  }
  w = restock(w, 'noodleKit', 2)
  w = learn(w, 'noodles')
  w = play(w, { type: 'panel', page: '' })
  w = waitFor(w, w.jobs[0].ready)
  return play(w, { type: 'panel', page: 'stories' })
}
test('three ordinary days of visits unlock all three stories and produce the separate preview', () => {
  const w = ready()
  expect(reload(w)).toEqual(w)
  expect(availableTales(w).length).toBe(3)
  expect(freePortions(w, 'noodles')).toBe(3)
  expect(preview).toEqual(w)
})
function begin(w: World, arc: Arc, beat: number, dish?: Food) {
  const site = availableTales(w).find((e) => e.arc === arc && e.beat === beat)!.site
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  if (site === 'supplier' || site === 'counter') {
    if (inTown(w)) w = play(w, { type: 'cross' })
    w = play(walk(w, site), { type: 'panel', page: site })
  } else if (
    site === 'bindery' ||
    site === 'bank' ||
    site === 'landing' ||
    site === 'bridge' ||
    site === 'allotment'
  )
    w = visit(w, site)
  return reload(play(w, { type: 'beginTale', arc, beat, dish }))
}
type Turn = number | [number, number, number?]
function pages(w: World, ...turns: Turn[]) {
  for (const turn of turns) {
    const [page, detail, ending] = typeof turn === 'number' ? [turn] : turn
    const active = w.town!.tales.active!
    const action = { type: 'turnPage' as const, from: active.page, page, detail, ending }
    expect(tick(w, 1)).toBe(w)
    w = reload(play(w, action))
    expect(apply(w, action)).toBe(w)
  }
  return w
}
const evening = (w: World) =>
  waitFor(w.panel ? play(w, { type: 'panel', page: '' }) : w, 660 * minute)
function film(w: World, cut: number) {
  w = pages(begin(evening(w), 'film', 0), 1, 2, -1)
  w = pages(begin(evening(tomorrow(w)), 'film', 1), 1, [2, cut], -1)
  w = pages(begin(evening(tomorrow(w)), 'film', 2), 1, 2, -1)
  w = pages(begin(evening(tomorrow(w)), 'film', 3), [1, cut], 2, 3, [-1, cut, cut])
  return w
}
function bowl(w: World, cut: number) {
  w = pages(begin(w, 'bowl', 0), 1, 2, -1)
  w = pages(begin(w, 'bowl', 1), 1, 2, 3, -1)
  w = pages(begin(evening(w), 'bowl', 2), 1, 2, -1)
  w = tomorrow(w)
  const entry = begin(w, 'bowl', 3, 'noodles')
  expect(entry.cash).toBe(w.cash)
  expect(freePortions(entry, 'noodles')).toBe(2)
  w = pages(entry, [1, cut], 2, 3, 4, [-1, cut, cut])
  expect(freePortions(w, 'noodles')).toBe(2)
  return w
}
function ferry(w: World, cut: number) {
  w = pages(begin(w, 'ferry', 0), 1, 2, -1)
  w = pages(begin(w, 'ferry', 1), -1)
  for (const n of cut === 1 ? [2, 3] : [3, 2]) w = pages(begin(w, 'ferry', n), 1, 2, -1)
  w = pages(begin(w, 'ferry', 4), 2, 3, -1)
  w = pages(begin(w, 'ferry', 5), 1, 2, 8, 14, 15, 16, -1)
  const finale = begin(tomorrow(w), 'ferry', 6)
  return cut === 1
    ? pages(finale, 1, 2, 3, 7, [-1, 0, 1])
    : pages(finale, 1, 4, 5, 6, 8, [-1, 0, 2])
}
for (const cut of [1, 2]) {
  test('A film cue, a premiere and night shows · ' + cut, () => {
    const w = film(ready(), cut)
    expect(w.town!.tales.film.ending).toBe(cut)
    const next = pages(begin(w, 'film', 4), [1, 2], [2, 5], -1)
    expect(next.tick - w.tick).toBe(20 * minute)
  })
  test('A shared bowl and a repeat visit spend one free portion each · ' + cut, () => {
    const w = bowl(ready(), cut)
    expect(w.town!.tales.bowl.ending).toBe(cut)
    const next = pages(begin(w, 'bowl', 4, 'noodles'), [1, 3], -1)
    expect(freePortions(next, 'noodles')).toBe(1)
  })
  test('Two rubbings, both returns and the changing ferry · ' + cut, () => {
    const w = ferry(ready(), cut)
    expect(w.town!.tales.ferry.ending).toBe(cut)
    const upper = pages(begin(w, 'ferry', 7), 1, -1)
    const later = pages(begin(evening(upper), 'ferry', 8), [1, 3], 2, -1)
    expect(later.town!.tales.passengers).toEqual(cut === 1 ? [] : [3])
  })
}
test('pre-story saves load, invalid pages and fabricated endings are rejected', () => {
  const w = summer()
  const legacy = JSON.parse(JSON.stringify(w))
  delete legacy.town.tales
  expect(worldSchema.parse(legacy)).toEqual(w)
  expect(visits(w, 'film')).toBe(0)
  expect(apply(w, { type: 'beginTale', arc: 'film', beat: 3 })).toBe(w)
  const scene = begin(ready(), 'bowl', 0)
  scene.town!.tales.active!.page = 4
  expect(worldSchema.safeParse(scene).success).toBe(false)
  w.town!.tales.film.ending = 2
  expect(worldSchema.safeParse(w).success).toBe(false)
})

test('supper keeps an appointment, the covered walk earns a real receipt and cannot repeat today', () => {
  let w = ferry(bowl(ready(), 1), 2)
  expect(completed(w.town!.tales)).toBe(2)
  while (!calendar(w).festival) w = tomorrow(w)
  const before = visit(w, 'bridge')
  w = reload(
    play(
      before,
      { type: 'joinTable' },
      { type: 'pot', pot: 'duck' },
      { type: 'shareTable', choice: 'stories' },
    ),
  )
  expect(w.tick - before.tick).toBe(35 * minute)
  expect(w.town!.tales.promised).toBe(true)
  w = play(
    w,
    { type: 'panel', page: '' },
    { type: 'panel', page: 'home' },
    { type: 'appointment', days: 2 },
  )
  w = play(tomorrow(w), { type: 'panel', page: 'home' })
  expect(apply(w, { type: 'knock' })).toBe(w)
  w = staffed(steam(restock(restock(counter(tomorrow(w)), 'kit'), 'tea', 2)))
  const check = play(w, { type: 'panel', page: 'home' }, { type: 'knock' })
  w = pages(check, 1, [-1, 2])
  expect(w.tick - check.tick).toBe(30 * minute)
  expect(w.ledger.at(-1)).toMatchObject({ actor: 'helper', kind: 'sale' })
  expect(apply(w, { type: 'knock' })).toBe(w)
  w = pages(play(tomorrow(w), { type: 'panel', page: 'home' }, { type: 'knock' }), [-1, 1])
  expect(w.tick).toBe(10 * minute)
})

test('a breakfast can use the fourth portion but never the three already promised', () => {
  let w = steam(restock(bowl(ready(), 1), 'kit'))
  // Recreate a household that has not yet redeemed the optional guest pickup.
  w = reload({ ...w, household: { usual: 2, request: true, visited: false } })
  const held = play(w, { type: 'promise' })
  const shared = pages(begin(held, 'bowl', 4, 'tuanzi'), [1, 1], -1)
  expect(shared.preorder).toEqual(held.preorder)
  expect(freePortions(shared, 'tuanzi')).toBe(0)
  const more = play(shared, { type: 'panel', page: 'counter' })
  expect(apply(more, { type: 'beginTale', arc: 'bowl', beat: 4, dish: 'tuanzi' })).toBe(more)
  const due = play(tomorrow(more), { type: 'panel', page: 'stories' })
  expect(apply(due, { type: 'storyEvening' })).toBe(due)
})
test('missing an evening or a morning never closes a thread', () => {
  const w = ready()
  const waiting = visit(w, 'bindery')
  const start = { type: 'beginTale', arc: 'film', beat: 0 } as const
  expect(apply(waiting, start)).toBe(waiting)
  const late = visit(waitFor(play(waiting, { type: 'panel', page: '' }), 950 * minute), 'bindery')
  expect(apply(late, start)).toBe(late)
  const next = pages(begin(evening(tomorrow(late)), 'film', 0), 1, 2, -1)
  const sameDay = visit(next, 'landing')
  expect(apply(sameDay, { ...start, beat: 1 })).toBe(sameDay)
  const later = begin(evening(tomorrow(sameDay)), 'film', 1)
  expect(later.town!.tales.active?.beat).toBe(1)
})
test('two friends can open Grandma’s invitation before the bookbinder finishes', () => {
  let w = film(bowl(ready(), 2), 1)
  expect(calendar(w).festival).toBe(true)
  w = play(visit(w, 'bridge'), { type: 'joinTable' }, { type: 'shareTable', choice: 'listen' })
  const date = w.town!.tales.invitation
  expect(date).toBe(w.day)
  expect(w.town!.tales.promised).toBe(false)
  w = tomorrow(tomorrow(w))
  const gate = play(w, { type: 'panel', page: 'home' }, { type: 'knock' })
  w = pages(gate, 1, [-1, 1])
  w = ferry(w, 1)
  while (!calendar(w).festival) w = tomorrow(w)
  w = reload(
    play(visit(w, 'bridge'), { type: 'joinTable' }, { type: 'shareTable', choice: 'listen' }),
  )
  expect(w.town!.tales.invitation).toBe(date)
  expect(w.town!.tales.walked).toBeGreaterThan(date)
  expect(completed(w.town!.tales)).toBe(3)
})
test('the paper ferry remembers each passenger once across seasons', () => {
  let w = ferry(ready(), 2)
  for (const guest of [1, 2, 2, 4, 3]) {
    w = pages(begin(evening(w), 'ferry', 8), [1, guest], 2, -1)
    w = tomorrow(w)
  }
  expect(calendar(w).season).toBe('autumn')
  expect(w.town!.tales.passengers).toEqual([1, 2, 4, 3])
})
