import { test, expect } from 'vitest'
import { apply, waitFor } from '../src/sim/world'
import { doorstep, type Address } from '../src/sim/streets'
import { minute, night } from '../src/content'
import { summer } from './next'
import { play, reload } from './play'
import { townGrowth, findCorner, corners } from '../src/sim/pastimes'
import { free } from '../src/sim/map'
function at(site: Exclude<Address, 'bench'>) {
  return play({ ...summer(), ...doorstep(site) }, { type: 'panel', page: site })
}
test('one quiet catch per day, releases the fish and keeps the discovery', () => {
  const action = { type: 'pastime', id: 'fishing', choice: 0 } as const
  const w = at('gallery')
  const first = reload(play(w, action))
  expect(first.tick).toBe(w.tick + 12 * minute)
  expect(first.cash).toBe(w.cash)
  expect(apply(first, action)).toBe(first)
  const tomorrow = play(first, { type: 'rest' })
  expect(tomorrow.town!.pastimes.fishing?.count).toBe(1)
  expect(apply(tomorrow, action)).toBe(tomorrow)
  expect(apply({ ...w, tick: night }, action).town!.pastimes.fishing).toBeUndefined()
})
test('the new market stall sells once, protects wages and records the ingredient', () => {
  const early = at('camphor')
  expect(townGrowth(early).market).toBe(false)
  const day2 = play(early, { type: 'rest' })
  const w = play({ ...day2, ...doorstep('camphor') }, { type: 'panel', page: 'camphor' })
  const order = { type: 'pastime', id: 'market', choice: 1 } as const
  expect(townGrowth(w).market).toBe(true)
  const bought = reload(play(w, order))
  expect(bought.cash).toBe(w.cash - 2)
  expect(bought.town!.cart.seeds).toBe(w.town!.cart.seeds + 1)
  expect(apply(bought, order)).toBe(bought)
  expect(apply({ ...w, cash: 1 }, order).cash).toBe(1)
  expect(apply(early, order)).toBe(early)
})
test('all secret places are walkable and independently discoverable', () => {
  for (const spot of corners) {
    const w = { ...summer(), ...spot.point }
    expect(free(w.x, w.y)).toBe(true)
    expect(findCorner(w)?.id).toBe(spot.id)
    const found = reload(
      play(w, { type: 'panel', page: 'discovery' }, { type: 'pastime', id: spot.id, choice: 1 }),
    )
    expect(found.town!.pastimes[spot.id]?.choice).toBe(1)
  }
})
test('tea, books and music grow with visits, including after a new year', () => {
  const browsing = play(at('bindery'), { type: 'pastime', id: 'browse', choice: 0 })
  const day = play(browsing, { type: 'rest' })
  expect(townGrowth(reload(day)).books).toBe(true)
  expect(townGrowth({ ...day, day: day.day + 32 })).toMatchObject({
    books: true,
    music: true,
    tea: true,
    market: true,
  })
  const late = waitFor({ ...at('bindery'), panel: '' }, minute * 800)
  const closed = play(late, { type: 'panel', page: 'bindery' })
  expect(apply(closed, { type: 'pastime', id: 'browse', choice: 0 })).toBe(closed)
})

test('a visit remembers who was home at the start even after they leave for work', () => {
  const early = { ...at('binderHome'), tick: 0 }
  const visit = reload(play(early, { type: 'pastime', id: 'binder', choice: 0 }))
  expect(visit.town!.pastimes.binder?.home).toBe(true)
  expect(visit.tick).toBe(8 * minute)
  const later = waitFor({ ...early, panel: '' }, minute * 120)
  const alone = play(
    { ...later, panel: 'binderHome' },
    { type: 'pastime', id: 'binder', choice: 1 },
  )
  expect(alone.town!.pastimes.binder?.home).toBe(false)
})
test('a friend at home is not available for a second meeting elsewhere in town', () => {
  const w = { ...at('binderHome'), tick: 0 }
  const atWork = { ...w, ...doorstep('bindery'), panel: 'bindery' as const }
  expect(apply(atWork, { type: 'meet', who: 'binder' })).toBe(atWork)
  const hello = play(w, { type: 'meet', who: 'binder' })
  expect(reload(hello).panel).toBe('company')
  expect(reload(play(hello, { type: 'spendTime' })).town!.people.binder.visits).toBe(1)
})
