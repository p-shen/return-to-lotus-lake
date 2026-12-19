import 'fake-indexeddb/auto'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { doorstep, type Address } from '../src/sim/streets'
import { hours } from '../src/sim/townLife'
import { apply, type Action, type World } from '../src/sim/world'
import { worldSchema } from '../src/sim/model'
import preview from '../src/tales/preview.json'
import { Chapter } from '../src/ui/Chapter'
import { summer } from './next'
import { play, reload } from './play'

function at(site: Exclude<Address, 'bench'>, tick: number, w = summer()) {
  return play({ ...w, ...doorstep(site), panel: '', tick }, { type: 'panel', page: site })
}
const sheet = (w: World) => renderToStaticMarkup(createElement(Chapter, { w }))
const cases: [Exclude<Address, 'bench'>, number, Action][] = [
  ['joinery', 780, { type: 'sitDown', choice: 0, shop: 'joinery' }],
  ['noodleHouse', 900, { type: 'sitDown', choice: 0, shop: 'noodleHouse' }],
  ['noodleHouse', 900, { type: 'joinNeighbors', where: 'gallery', choice: 0 }],
  ['roastery', 900, { type: 'sitDown', choice: 0, shop: 'roastery' }],
  ['tailor', 780, { type: 'joinNeighbors', where: 'tailor', choice: 1 }],
  ['brewer', 900, { type: 'joinNeighbors', where: 'brewer', choice: 0 }],
  ['brewer', 900, { type: 'pastime', id: 'tasting', choice: 0 }],
  ['teaIsle', 900, { type: 'pastime', id: 'tea', choice: 1 }],
  ['loom', 780, { type: 'lingerHere', where: 'loom', choice: 1 }],
  ['school', 600, { type: 'lingerHere', where: 'school', choice: 0 }],
]
test.each(cases)(
  '%s gates new actions at minute %d, preserving visits already begun: %j',
  (id, end, action) => {
    const last = at(id, end * minute - 1)
    const completed = reload(play(last, action))
    const receipt = sheet(completed)
    expect(receipt).toContain('Closed')
    expect(receipt).toContain(action.type === 'sitDown' ? 'again tomorrow' : 'role="status"')
    const closed = reload(at(id, end * minute))
    expect(apply(closed, action)).toBe(closed)
    expect(apply(closed, { type: 'enterRoom' })).toBe(closed)
    const html = sheet(closed)
    expect(html).toContain(hours(id))
    expect(html).toContain('Closed')
    expect(html.match(/<button/g)).toHaveLength(2) // Back and Walk on
  },
)

test('an indoor customer may leave after the shop closes without buying a fitting', () => {
  const start = play(
    at('joinery', 120 * minute),
    { type: 'enterRoom' },
    { type: 'panel', page: 'joinery' },
    { type: 'sitDown', choice: 0, shop: 'joinery' },
  )
  const closed = reload({ ...start, tick: 780 * minute })
  for (const when of ['together', 'tomorrow'] as const) {
    const action = { type: 'install', key: 'canopy', when } as const
    expect(apply(start, action)).not.toBe(start)
    expect(apply(closed, action)).toBe(closed)
  }
  expect(sheet(closed)).not.toContain('Fit together')
  expect(
    play(closed, { type: 'panel', page: '' }, { type: 'leaveRoom' }).town?.room,
  ).toBeUndefined()
})

test('after hours the bindery keeps evening invitations but closes the shelves', () => {
  const w = reload(at('bindery', 810 * minute, worldSchema.parse(preview)))
  const html = sheet(w)
  expect(html).toContain('One seat, back row')
  expect(html).not.toContain('Leaf through a cookbook')
  expect(apply(w, { type: 'pastime', id: 'browse', choice: 1 })).toBe(w)
  expect(play(w, { type: 'visitNeighbor', who: 'assistant' }).panel).toBe('visit')
  expect(reload(play(w, { type: 'beginTale', arc: 'film', beat: 0 })).panel).toBe('tale')
})

test('a noodle house introduction still requires the morning cook to be there', () => {
  const lunch = play(at('noodleHouse', 120 * minute), {
    type: 'sitDown',
    choice: 0,
    shop: 'noodleHouse',
  })
  const hire = { type: 'introduction' } as const
  expect(apply(lunch, hire)).not.toBe(lunch)
  const closed = reload({ ...lunch, tick: 900 * minute })
  expect(apply(closed, hire)).toBe(closed)
  expect(sheet(closed)).not.toContain('Invite the cook to join')
})
