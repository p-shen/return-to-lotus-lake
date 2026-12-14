import { expect, test } from 'vitest'
import { route, nearby, places, free, moveAtMost, pointOfInterest } from '../src/sim/map'
import { begun } from './play'

test('each painted destination can be visited on foot from every other one', () => {
  let p = { x: begun().x, y: begun().y }
  for (const from of places) {
    for (const to of places) {
      for (const stop of [from, to]) {
        const path = route(p, stop.approach)
        for (const target of path) {
          for (let i = 0; i < 200 && (p.x !== target.x || p.y !== target.y); i++) {
            p = moveAtMost(p, target)
            expect(free(p.x, p.y)).toBe(true)
          }
          expect(p).toEqual(target)
        }
        expect(nearby(p)?.id).toBe(stop.id)
      }
    }
  }
})
test('the painted counter, bench, supplier and garden match pointer hits', () => {
  expect(pointOfInterest(203, 230)?.id).toBe('counter')
  expect(pointOfInterest(646, 137)?.id).toBe('bench')
  expect(pointOfInterest(110, 362)?.id).toBe('supplier')
  expect(pointOfInterest(808, 261)?.id).toBe('garden')
  expect(pointOfInterest(470, 380)).toBeUndefined()
  expect(free(675, 364)).toBe(false)
})
