import { test, expect } from 'vitest'
import { free, route } from '../src/sim/map'
import { west, plaza } from '../src/sim/streets'

// A door-to-door route check misses inaccessible strips behind plants and
// under eaves. Flood every legal pixel, then sample routes at regular
// intervals across that flood, including the shore and behind the houses.
test.each([
  [west, 1536, 1024, plaza],
  [0, 960, 540, { x: 379, y: 345 }],
  [960, 960, 540, { x: 1353, y: 298 }],
  [1920, 960, 540, { x: 2220, y: 347 }],
] as const)(
  'all legal ground is connected in the district at %i',
  (offset, width, height, start) => {
    const land = new Uint8Array(width * height)
    let open = 0
    for (let i = 0; i < land.length; i++) {
      land[i] = Number(free((i % width) + offset, Math.floor(i / width)))
      open += land[i]
    }
    const first = start.x - offset + start.y * width
    expect(land[first]).toBe(1)
    const queue = new Int32Array(open)
    queue[0] = first
    land[first] = 0
    let count = 1
    const visit = (p: number) => {
      if (land[p]) {
        queue[count++] = p
        land[p] = 0
      }
    }
    for (let j = 0; j < count; j++) {
      const p = queue[j]
      visit(p - 1)
      visit(p + 1)
      visit(p - width)
      visit(p + width)
    }
    const missed = land.indexOf(1)
    expect(
      count,
      'First isolated point ' + (missed % width) + ',' + Math.floor(missed / width),
    ).toBe(open)
    for (let j = 0; j < count; j += 1661) {
      const end = { x: (queue[j] % width) + offset, y: Math.floor(queue[j] / width) }
      expect(route(start, end).at(-1)).toEqual(end)
    }
  },
)
