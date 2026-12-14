import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { decode } from '../src/save'
import { apply } from '../src/sim/world'
import { effects } from '../src/game/atmosphere'
import { begun, play, restock, reload, serve, until } from './play'

test('the pan and steamer share the kit and ticket, and a saved receipt remembers the actual finish', () => {
  const start = restock(begun(), 'kit')
  const pan = play(start, { type: 'panFry' })
  expect(pan.stock.kit).toBe(1)
  expect(apply(pan, { type: 'panFry' })).toBe(pan)
  const both = play(reload(pan), { type: 'batch', method: 'tuanzi' })
  expect(both.stock.kit).toBe(0)
  expect(effects(both, false).steam).toEqual(['Skillet', 'Steamer'])
  const first = play(both, { type: 'wait' })
  expect(first.tick - start.tick).toBe(16 * minute)
  expect(first.lots[0]).toMatchObject({ method: 'tuanzi', pan: true, qty: 4, cost: 200 })
  const ready = play(reload(first), { type: 'wait' })
  expect(ready.lots).toHaveLength(2)
  const offered = until(play(ready, { type: 'open' }), (w) => w.tickets.length > 0)
  const held = play(offered, { type: 'accept', id: offered.tickets[0].id })
  expect(held.tickets[0].panFried).toBe(2)
  const bad = structuredClone(held)
  bad.tickets[0].panFried = 1
  expect(decode(JSON.stringify({ version: 2, revision: 3, world: bad }))).toBeNull()
  const sale = reload(serve(reload(held)))
  expect(sale.ledger.at(-1)).toMatchObject({
    delta: 15,
    cost: 500,
    detail: expect.stringContaining('pan-fried'),
  })
  expect(sale.household.usual).toBe(2)
})
