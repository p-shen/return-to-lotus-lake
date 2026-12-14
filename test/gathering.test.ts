import { expect, test } from 'vitest'
import { familyTable, minute, night, lanterns } from '../src/content'
import { decode } from '../src/save'
import { calendar, seasons } from '../src/sim/calendar'
import { apply, type World } from '../src/sim/world'
import { friends, married, tomorrow } from './friends'
import { counter, summer, visit } from './next'
import { play, reload, restock, staffed, steam, tick } from './play'

function skip(w: World, n: number) {
  for (let i = 0; i < n; i++) w = tomorrow(w)
  return w
}
const home = (w: World) => play(w, { type: 'panel', page: 'home' })
const holiday = (w: World) => play(visit(w, 'bridge'), { type: 'joinTable' })
const share = (w: World) => play(w, { type: 'shareTable', choice: 'listen' })

test('a seat at the bridge comes around each year, free of charge, once on either day of the gathering', () => {
  let w = summer()
  const early = visit(w, 'bridge')
  expect(apply(early, { type: 'joinTable' })).toBe(early)
  const before = w.cash
  for (let i = 0; i < 8; i++) {
    const season = seasons[i % 4]
    w = skip(w, i === 0 ? 6 : 7)
    expect(calendar(w)).toMatchObject({ season, day: 7, year: Math.floor(i / 4) + 1 })
    const table = holiday(w)
    expect(tick(table, 90)).toBe(table)
    const pot = familyTable.pots[i % familyTable.pots.length]
    const chose = play(table, { type: 'pot', pot })
    expect(apply(chose, { type: 'contribute' })).toBe(chose)
    const done = share(reload(chose))
    expect(done.tick - table.tick).toBe(35 * minute)
    expect(done.cash).toBe(before)
    expect(done.town!.table.holidays[season]).toMatchObject({
      day: w.day,
      pot,
      child: null,
      guest: null,
      partner: null,
      choice: 'listen',
      bring: false,
    })
    expect(apply(done, { type: 'shareTable', choice: 'stories' })).toBe(done)
    expect(reload(done)).toEqual(done)
    w = tomorrow(done)
    const other = visit(w, 'bridge')
    expect(apply(other, { type: 'joinTable' })).toBe(other)
  }
  expect(Object.keys(w.town!.table.holidays)).toHaveLength(4)
  const oneYearLater = skip(w, 32)
  expect(share(holiday(oneYearLater)).town!.table.holidays.spring!.day).toBe(oneYearLater.day)
})
test('bringing lotus seeds is optional and takes one actual basket unit only on serving. A friend can join', () => {
  const w = skip(friends('binder'), 3)
  const pick = play(visit(w, 'bank'), { type: 'dig', part: 'seeds' })
  const offer = play(holiday(pick), { type: 'contribute' }, { type: 'invite', who: 'binder' })
  expect(apply(offer, { type: 'invite', who: 'wright' })).toBe(offer)
  const cancel = play(offer, { type: 'panel', page: '' })
  expect(cancel.town!.land.basket.seeds).toBe(4)
  expect(cancel.town!.table.holidays).toEqual({})
  const done = share(reload(offer))
  expect(done.town!.table.holidays.summer).toMatchObject({
    guest: 'binder',
    partner: null,
    bring: true,
  })
  expect(reload(done).town!.land.basket.seeds).toBe(3)
  expect(done.town!.people).toEqual(w.town!.people)
  const invalid = structuredClone(done)
  invalid.town!.table.holidays.summer!.day--
  expect(decode(JSON.stringify({ version: 2, world: invalid, revision: 1 }))).toBeNull()
})
test('a parent, the boatwright and their child can share the table without changing the family. An ordinary home meal is always possible another day', () => {
  const w = tomorrow(married('wright'))
  const baby = play(
    home(w),
    { type: 'familyTime' },
    { type: 'talkAboutGrowing' },
    { type: 'confirmGrowth' },
  )
  const feast = play(
    holiday(baby),
    { type: 'pot', pot: 'goose' },
    { type: 'shareTable', choice: 'stories' },
  )
  expect(feast.town!.table.holidays.summer).toMatchObject({
    partner: 'wright',
    pot: 'goose',
    child: 0,
  })
  expect(feast.town!.family.child).toEqual(baby.town!.family.child)
  const week = skip(feast, 5)
  const pot = play(home(week), { type: 'joinTable' }, { type: 'pot', pot: 'grass carp' })
  const homeMeal = share(pot)
  expect(reload(homeMeal).town!.table.home).toMatchObject({
    day: week.day,
    pot: 'grass carp',
    partner: 'wright',
    child: 0,
  })
  const later = home(play(homeMeal, { type: 'panel', page: '' }))
  expect(apply(later, { type: 'joinTable' })).toBe(later)
  const late = home({ ...tomorrow(later), tick: night - 1 })
  expect(apply(late, { type: 'joinTable' })).toBe(late)
})
test('a closed day and a covered morning both leave room to attend. Reading at the table pauses actual sales', () => {
  const w = counter(skip(summer(), 7))
  const open = staffed(steam(restock(restock(w, 'kit'), 'tea', 2)))
  const table = holiday(open)
  const after = share(reload(table))
  const receipts = after.ledger.filter((r) => r.day === w.day && r.kind === 'sale')
  expect(receipts).toMatchObject([
    { actor: 'helper', detail: expect.stringContaining('Household • 3 ×'), delta: 21, cost: 700 },
    { actor: 'helper', detail: expect.stringContaining('Walker • 1 ×'), delta: 6, cost: 200 },
  ])
  expect(after.lots).toHaveLength(0)
  expect(after.cash).toBe(open.cash + 27)
  expect(receipts.every((r) => r.playerZone === 'bridge')).toBe(true)
  expect(reload(tick(after, 6000))).toEqual(after)
})

test('a gathering remembers when the food arrived, including a meal that crosses dusk', () => {
  const w = skip(summer(), 6)
  const table = holiday(w)
  const start = { ...table, tick: lanterns - 15 * minute }
  const done = share(reload(start))
  expect(done.tick).toBe(lanterns + 20 * minute)
  expect(done.town!.table.holidays.summer).toMatchObject({ servedAt: done.tick })
  expect(reload(tomorrow(done)).town!.table.holidays.summer).toMatchObject({ servedAt: done.tick })

  const file = JSON.parse(JSON.stringify({ version: 2, revision: 1, world: done }))
  const summerMeal = file.world.town.table.holidays.summer
  summerMeal.servedAt = done.tick + 1
  expect(decode(JSON.stringify(file))).toBeNull()
  summerMeal.servedAt = done.tick - 1
  expect(decode(JSON.stringify(file))).toBeNull()
  delete summerMeal.servedAt
  expect(decode(JSON.stringify(file))?.world.town?.table.holidays.summer).toMatchObject({
    pot: 'grass carp',
    day: done.day,
  })
})
