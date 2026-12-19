import { expect, test } from 'vitest'
import { district, streetCast } from '../src/sim/map'
import { localsFor } from '../src/square/cast'
import { characterArt, outfit } from '../src/square/characters/assets'
import { designs } from '../src/square/characters/designs'
import { costume } from '../src/square/characters/residents'
import { counter, summer } from './next'
import { begun, play, staffed } from './play'

test('the apron belongs to the person working, even while the player is in town', () => {
  const first = begun()
  expect(localsFor(first).find((p) => p.name === 'Grandma')?.working).toBe(true)
  expect(localsFor({ ...first, panel: 'inspect' }).find((p) => p.name === 'Grandma')?.working).toBe(
    false,
  )
  const shift = staffed(counter(summer()))
  const town = play(shift, { type: 'townWalk' })
  expect(outfit(district(shift) === 'courtyard').name).toBe('First Shift')
  expect(outfit(district(town) === 'courtyard').name).toBe('Linen & Tea')
  expect(localsFor(town).filter((p) => p.name === 'Assistant')).toMatchObject([
    { working: true, site: 'counter' },
  ])
  expect(streetCast(town).find((p) => p.name === 'Assistant')?.atlas).toBe('work-cast')
})

test('carrying the baby keeps the player wardrobe and nearby residents keep their own clothes', () => {
  for (const design of designs) {
    const { id, hero, gran, accent } = costume('Player', design.id)
    expect(costume('Parent', design.id)).toMatchObject({ id, hero, gran, accent })
    expect(characterArt('neighbors', design)).toBe('/characters/' + design.id + '/neighbors.webp')
    expect(costume('Brewer', design.id)).toEqual(costume('Brewer', 'roast'))
  }
})
