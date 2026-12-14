import { expect, test } from 'vitest'
import { apply } from '../src/sim/world'
import { begun, reload, restock, play, tick, until, walk } from './play'

const plant = { type: 'bed', index: 1, action: 'plant' } as const
const water = { ...plant, action: 'water' } as const
const harvest = { ...plant, action: 'harvest' } as const

function grown() {
  const a = play(walk(begun(), 'garden'), plant, water, { type: 'rest' })
  const b = play(walk(a, 'garden'), harvest)
  return walk(b, 'counter')
}
function trial(method: 'light' | 'generous') {
  return play(
    grown(),
    { type: 'trial', method },
    { type: 'spread' },
    { type: 'fold', side: 'left' },
  )
}

test('a new planting waits for water and matures only once, independent of the established bed', () => {
  const a = play(walk(begun(), 'garden'), plant)
  expect(a.stock.seed).toBe(0)
  const b = walk(play(a, { type: 'rest' }), 'garden')
  expect(apply(b, harvest)).toBe(b)
  const c = play(b, water)
  expect(apply(c, harvest)).toBe(c)
  const d = play(walk(play(c, { type: 'rest' }), 'garden'), harvest)
  expect(d.stock.scallion).toBe(4)
  expect(d.beds).toEqual(['mature', 'empty'])
  expect(apply(d, harvest)).toBe(d)
  expect(apply(walk(d, 'bench'), { ...harvest, index: 0 })).toMatchObject({
    stock: { scallion: 4 },
  })
})

test('save after the first fold, bake with the new planting and repeat a recorded batch', () => {
  const w = trial('light')
  expect(tick(w, 1000)).toEqual(w)
  expect(w.stock.scallion).toBe(4)
  expect(apply(w, { type: 'bake' })).toBe(w)
  const first = play(reload(w), { type: 'fold', side: 'right' }, { type: 'bake' })
  expect(first.stock.scallion).toBe(3)
  expect(first.recipes[0]).toMatchObject({
    method: 'light',
    folds: ['left', 'right'],
    scallion: 1,
    flour: 1,
    yield: 4,
    duration: 25,
    station: 'Oven',
  })
  expect(tick(first, 749).lots).toHaveLength(0)
  const baked = tick(reload(first), 750)
  const bought = play(walk(baked, 'supplier'), { type: 'buy', item: 'flour', count: 1 })
  expect(bought.cash).toBe(6)
  const repeat = play(walk(bought, 'counter'), { type: 'batch', method: 'light' })
  expect(repeat.panel).toBe('')
  expect(repeat.stock.scallion).toBe(2)
  expect(tick(repeat, 750).lots.map((l) => [l.method, l.qty, l.cost])).toEqual([
    ['light', 4, 175],
    ['light', 4, 175],
  ])
})

test('a generous filling consumes two, and a cancelled trial or occupied oven consumes nothing', () => {
  const w = trial('generous')
  const abandoned = play(w, { type: 'panel', page: 'counter' })
  expect(abandoned.stock).toEqual(w.stock)
  expect(abandoned.recipes).toEqual([])
  const a = play(w, { type: 'fold', side: 'right' }, { type: 'bake' })
  expect(a.stock.scallion).toBe(2)
  expect(a.stock.flour).toBe(0)
  expect(apply(a, { type: 'batch', method: 'generous' })).toBe(a)
  expect(tick(a, 750).lots[0]).toMatchObject({ method: 'generous', qty: 4, cost: 200 })
})

test('a planted scallion feeds an actual customer for the full menu price', () => {
  const baked = tick(play(trial('light'), { type: 'fold', side: 'right' }, { type: 'bake' }), 750)
  const open = play(baked, { type: 'open' })
  const w = until(open, (s) => s.tickets.some((t) => t.food === 'light'))
  const id = w.tickets.find((t) => t.food === 'light')!.id
  const sold = play(w, { type: 'accept', id }, { type: 'pack', id }, { type: 'serve', id })
  expect(sold.ledger.at(-1)).toMatchObject({ delta: 6, cost: 175 })
  expect(sold.lots[0].qty).toBe(3)
})

test('folding a familiar bun by hand keeps the same notebook, time, inputs and yield as Repeat', () => {
  const first = play(
    trial('light'),
    { type: 'fold', side: 'right' },
    { type: 'bake' },
    { type: 'wait' },
  )
  const both = play(
    restock(first, 'flour', 2),
    { type: 'trial', method: 'generous' },
    { type: 'spread' },
    { type: 'fold', side: 'left' },
    { type: 'fold', side: 'right' },
    { type: 'bake' },
    { type: 'wait' },
    { type: 'rest' },
    { type: 'rest' },
  )
  const prepared = walk(both, 'counter')
  const repeated = play(prepared, { type: 'batch', method: 'light' }, { type: 'wait' })
  const spread = play(prepared, { type: 'trial', method: 'light' }, { type: 'spread' })
  const folded = play(
    reload(spread),
    { type: 'fold', side: 'left' },
    { type: 'fold', side: 'right' },
    { type: 'bake' },
    { type: 'wait' },
  )
  expect(folded.recipes).toEqual(prepared.recipes)
  expect(reload(folded)).toEqual(reload(repeated))
})
