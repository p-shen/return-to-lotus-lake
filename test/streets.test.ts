import { test, expect } from 'vitest'
import {
  closeSites,
  destination,
  streetCast,
  village,
  free,
  moveAtMost,
  nearby,
  route,
} from '../src/sim/map'
import { localStops, plaza } from '../src/sim/streets'

test('the square and every doorstep are walkable', () => {
  for (const place of village) {
    expect.soft(free(place.approach.x, place.approach.y), place.id).toBe(true)
    expect.soft(nearby(place.approach)?.id, place.id).toBe(place.id)
    expect.soft(route(plaza, place.approach).at(-1), place.id).toEqual(place.approach)
  }
})

test('walking routes between all doors stay on the path', () => {
  const problems: string[] = []
  for (const a of village) {
    for (const b of village) {
      let p = a.approach
      const path = route(p, b.approach)
      for (const end of path) {
        for (let i = 0; i < 1600; i++) {
          const q = moveAtMost(p, end)
          if (q === p) break
          p = q
          if (p === end) break
        }
        if (p !== end) break
      }
      if (p !== b.approach) problems.push(a.id + ' to ' + b.id + ' at ' + p.x + ',' + p.y)
    }
  }
  expect(problems.slice(0, 5), problems.length + ' failed').toEqual([])
})

import { counter, summer } from './next'
import { play, restock, reload, staffed, steam } from './play'
import { apply, step, type World, waitFor } from '../src/sim/world'
import { doorstep, outdoors, streetPoint, type Address } from '../src/sim/streets'
import { minute, night } from '../src/content'

function walkOutside(w: World, id: Address) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  for (const point of route(w, doorstep(id))) {
    for (let i = 0; i < 900 && (w.x !== point.x || w.y !== point.y); i++) w = step(w, 0, 0, point)
  }
  expect(nearby(w)?.id).toBe(id)
  return w
}

test('new stops remember choices through reload and sleep, with no charge for reading', () => {
  let w = play(summer(), { type: 'townWalk' })
  for (const where of localStops) {
    const door = walkOutside(w, where)
    const action = { type: 'lingerHere', where, choice: 1 } as const
    expect(apply(door, action)).toBe(door)
    const visit = play(door, { type: 'panel', page: where })
    expect(step(visit, 1, 0)).toBe(visit)
    w = reload(play(visit, action))
    expect(w.tick).toBe(door.tick + 10 * minute)
    expect(w.cash).toBe(door.cash)
    expect(apply(w, action)).toBe(w)
  }
  const tomorrow = reload(play(w, { type: 'rest' }))
  expect(tomorrow.town!.memories).toEqual(w.town!.memories)
  expect(nearby(tomorrow)?.id).toBe('counter')
  const again = play(walkOutside(tomorrow, 'school'), { type: 'panel', page: 'school' })
  const late = { ...again, tick: night - 4 * minute }
  const action = { type: 'lingerHere', where: 'school', choice: 0 } as const
  expect(apply(late, action)).toBe(late)
  expect(reload(play(again, action)).town!.memories.school).toEqual({
    choice: 0,
    day: tomorrow.day,
  })
})

test('sales during a walk and a conversation use the live shift and survive reload', () => {
  const start = staffed(steam(restock(restock(counter(summer()), 'kit'), 'tea', 2)))
  const door = walkOutside(play(start, { type: 'townWalk' }), 'camphor')
  const action = { type: 'lingerHere', where: 'camphor', choice: 0 } as const
  const visit = play(door, { type: 'panel', page: 'camphor' })
  const stayed = reload(play(visit, action))
  expect(stayed.ledger.slice(start.ledger.length)).toContainEqual(
    expect.objectContaining({ kind: 'sale', actor: 'helper' }),
  )
  const late = play(waitFor(door, start.shift!.until - 5 * minute), {
    type: 'panel',
    page: 'camphor',
  })
  expect(apply(late, action)).toBe(late)
})

test('water blocks direct walking, and switching views keeps the same site and clock', () => {
  expect(route(plaza, streetPoint(612, 703))).toEqual([])
  let w = play(summer(), { type: 'townWalk' })
  for (const place of village) {
    if (!closeSites.some((site) => site.id === place.id)) continue
    w = walkOutside(w, place.id)
    const close = reload(play(w, { type: 'townWalk' }))
    expect(outdoors(close)).toBe(false)
    expect(nearby(close)?.id, place.id).toEqual(place.id)
    const back = play(close, { type: 'townWalk' })
    expect(back.tick).toEqual(w.tick)
    expect(nearby(back)?.id).toBe(place.id)
    w = back
  }
})

test('the street cast can be visited by clicking the person, even after the lunch changeover', () => {
  let w = play(summer(), { type: 'townWalk' })
  for (const time of [20, 370, 690]) {
    w = waitFor(w, time * minute)
    for (const npc of streetCast(w)) {
      expect(destination(w, npc.x, npc.y - 22)?.id, npc.name).toBe(npc.id)
    }
  }
})
