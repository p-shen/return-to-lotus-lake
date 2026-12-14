import { expect, test } from 'vitest'
import { scenery } from '../src/game/scenery'
import { play } from './play'
import { summer } from './next'

test('an older painting completing late cannot replace the current season', () => {
  const loaded = new Set(['lake'])
  const requested: string[] = []
  let complete: ((key: string) => void) | undefined
  const paint = (id: string) => {
    loaded.add(id)
    complete?.(id)
  }
  let visible = ''
  const tile = {
    setDisplaySize() {
      return this
    },
    setDepth() {
      return this
    },
    setTexture(id: string) {
      visible = id
      return this
    },
  }
  const scene = {
    events: { once() {} },
    load: {
      on(_event: string, fn: typeof complete) {
        complete = fn
      },
      image(id: string) {
        requested.push(id)
      },
      start() {},
    },
    cameras: { main: { centerOn() {} } },
    add: {
      image(_x: number, _y: number, id: string) {
        visible = id
        return tile
      },
    },
    textures: {
      exists(id: string) {
        return loaded.has(id)
      },
    },
  }
  const draw = scenery(scene as unknown as Parameters<typeof scenery>[0])
  let w = play(summer(), { type: 'cross' })
  draw(w)
  expect(requested).toEqual([])
  for (let i = 1; i <= 16; i++) {
    w = play(w, { type: 'rest' })
    draw(w)
  }
  expect(requested).toEqual(['courtyard-autumn', 'courtyard-winter'])
  paint('courtyard-winter')
  expect(visible).toBe('courtyard-winter')
  paint('courtyard-autumn')
  expect(visible).toBe('courtyard-winter')
  const spring = { ...w, day: w.day + 8 }
  draw(spring)
  draw(w)
  paint('courtyard-spring')
  expect(visible).toBe('courtyard-winter')
})
