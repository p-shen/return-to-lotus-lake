import { expect, test } from 'vitest'
import { encode } from '../src/save'
import { apply, step, waitFor } from '../src/sim/world'
import { doorstep } from '../src/sim/streets'
import { buildings, roomPlan } from '../src/square/architecture/plan'
import { indoorFree, indoorRoute, moveIndoors } from '../src/sim/rooms'
import { minute } from '../src/content'
import { summer, counter } from './next'
import { play, reload, staffed } from './play'

test.each(buildings)(
  '%s has a reachable entrance, solid furniture and a saved return address',
  (site) => {
    const w = { ...waitFor(summer(), minute * 150), ...doorstep(site) }
    const inside = play(w, { type: 'enterRoom' })
    const room = inside.town!.room!
    expect(room.site).toBe(site)
    expect(indoorFree(room, room)).toBe(true)
    const p = roomPlan(site)
    for (const obstacle of p.obstacles) expect(indoorFree(room, obstacle)).toBe(false)
    const path = indoorRoute(room, p.obstacles[0])
    expect(path.length).toBeGreaterThan(0)
    let walked = room
    for (const goal of path) {
      for (let i = 0; i < 160 && Math.hypot(walked.x - goal.x, walked.z - goal.z) > 0.001; i++) {
        walked = moveIndoors(walked, 0, 0, 0.1, goal)
        expect(indoorFree(walked, walked)).toBe(true)
      }
      expect(walked.x).toBeCloseTo(goal.x)
      expect(walked.z).toBeCloseTo(goal.z)
    }
    const moved = reload({ ...inside, town: { ...inside.town!, room: walked } })
    expect(moved.town!.room).toEqual(walked)
    expect(apply(moved, { type: 'cross' })).toBe(moved)
    expect(() =>
      encode({ ...moved, town: { ...moved.town!, room: { ...walked, x: 77 } } }, 1),
    ).toThrow()
    const back = play(moved, { type: 'leaveRoom' })
    expect(back.town!.room).toBeUndefined()
    expect([back.x, back.y]).toEqual([w.x, w.y])
  },
)
test('a real shift advances during indoor exploration while dialogue stays paused', () => {
  const base = staffed(counter(summer()))
  const door = { ...base, ...doorstep('noodleHouse') }
  const inside = play(door, { type: 'enterRoom' })
  const later = waitFor(inside, inside.tick + minute * 40)
  expect(later.tick).toBeGreaterThan(inside.tick)
  expect(
    later.ledger.filter((e) => e.actor === 'helper' && e.kind === 'sale').length,
  ).toBeGreaterThan(0)
  expect(reload(later).town?.room?.site).toBe('noodleHouse')
  const paused = play(later, { type: 'panel', page: 'noodleHouse' })
  expect(step(paused, 1, 0)).toBe(paused)
})
