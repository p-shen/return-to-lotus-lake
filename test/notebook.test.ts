import { test, expect } from 'vitest'
import { begun, play, reload, steam, breakfast, walk } from './play'
import { nextGoal, foodStock, possible, quickBreakfast } from '../src/sim/notebook'
import { summer } from './next'

test('the opening lesson follows the actual batch and only offers a shortcut with a viable breakfast', () => {
  const w = begun()
  expect(nextGoal(w).title).toBe('Make four tuanzi')
  expect(quickBreakfast(w)).toBe(false)
  expect(possible(w, 'tuanzi')).toBe(4)
  const cooking = play(w, { type: 'batch', method: 'tuanzi' })
  expect(nextGoal(cooking).title).toMatch(/Wait/)
  expect(foodStock(cooking, 'tuanzi')).toEqual({ free: 0, held: 0, cooking: 4 })
  const ready = steam(w)
  expect(quickBreakfast(ready)).toBe(true)
  expect(nextGoal(ready).title).toBe('Open for breakfast')
  const changed = play(ready, { type: 'menu', item: 'tuanzi', price: 1 })
  expect(quickBreakfast(changed)).toBe(false)
  expect(nextGoal(changed).title).toMatch(/plan/i)
})
test('held portions cannot be counted twice and the menus survive a save', () => {
  const w = breakfast()
  const held = play(w, { type: 'accept', id: w.tickets[0].id })
  expect(foodStock(held, 'tuanzi')).toEqual({ free: 2, held: 2, cooking: 0 })
  for (const page of ['inventory', 'character'] as const) {
    const open = play(held, { type: 'panel', page })
    expect(reload(open)).toEqual(open)
  }
})
test('the same harvest gives different yields depending on the filling and flour', () => {
  const w = play(walk(begun(), 'garden'), { type: 'bed', action: 'harvest', index: 0 })
  expect(possible(w, 'light')).toBe(4)
  const stocked = { ...w, stock: { ...w.stock, flour: 6 } }
  expect(possible(stocked, 'light')).toBe(16)
  expect(possible(stocked, 'generous')).toBe(8)
  expect(possible(summer(), 'pearJar')).toBe(0)
})

test('cart preserves fill tarts but only homemade pairs can be sold as sealed jars', () => {
  const w = summer()
  w.stock.flour = 4
  w.town!.land.basket.preserves = 3
  w.town!.cart.preserves = 2
  expect(possible(w, 'pearJar')).toBe(2)
  expect(possible(w, 'pearTart')).toBe(16)
  expect(nextGoal(w).to).toBe('allotment')
  expect(nextGoal(play(w, { type: 'cross' })).to).toBe('cross')
})
