import { test, expect } from 'vitest'
import { frameCenter, tilt } from '../src/square/framing'
test('the town camera shows only the finished shoreline at both zoom limits', () => {
  for (const level of [0.8, 1, 1.6]) {
    const zoom = level * 1.47,
      dx = 480 / zoom,
      dz = 270 / (zoom * Math.sin(tilt))
    for (const x of [8, 768, 1528])
      for (const y of [10, 501, 1016]) {
        const c = frameCenter(true, x, y, zoom)
        expect(c.x - dx).toBeGreaterThanOrEqual(-39.01)
        expect(c.x + dx).toBeLessThanOrEqual(1575.01)
        expect(c.z - dz).toBeGreaterThanOrEqual(-78.01)
        expect(c.z + dz).toBeLessThanOrEqual(1071.01)
        expect(Math.abs(c.x - x)).toBeLessThan(dx - 10)
        expect(Math.abs(c.z - y)).toBeLessThan(dz - 12)
      }
  }
})

test('the whole courtyard stays under the pointer at default zoom', () => {
  for (const [x, y] of [
    [400, 340],
    [812, 284],
    [614, 194],
  ])
    expect(frameCenter(false, x, y, 1)).toEqual({ x: 480, z: 233 })
})
