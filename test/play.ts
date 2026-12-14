import { expect } from 'vitest'
import { apply, newGame, step, type Action, type World } from '../src/sim/world'
import { encode, decode } from '../src/save'

export const begun = () => apply(newGame(), { type: 'handover' })
export const reload = (w: World) => decode(encode(w, 1))!.world

export function tick(w: World, n: number) {
  for (let i = 0; i < n; i++) w = step(w, 0, 0)
  return w
}

export function until(w: World, condition: (w: World) => boolean) {
  for (let i = 0; i <= 28800; i++) {
    if (condition(w)) return w
    w = step(w, 0, 0)
  }
  throw new Error('No event by nightfall: ' + JSON.stringify(w))
}

export function play(w: World, ...commands: Action[]) {
  for (const a of commands) {
    const next = apply(w, a)
    expect(next, `Rejected ${JSON.stringify(a)}`).not.toBe(w)
    w = next
  }
  return w
}
export function breakfast() {
  const w = play(begun(), { type: 'batch', method: 'tuanzi' })
  const ready = tick(w, 600)
  return until(play(ready, { type: 'open' }), (a) => a.tickets.length > 0)
}

import { places, route } from '../src/sim/map'
export function walk(w: World, to: (typeof places)[number]['id']) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  const end = places.find((p) => p.id === to)!.approach
  for (const p of route(w, end)) {
    for (let i = 0; i < 250 && (w.x !== p.x || w.y !== p.y); i++) w = step(w, 0, 0, p)
  }
  expect(w.x).toBe(end.x)
  expect(w.y).toBe(end.y)
  return w
}

export function serve(w: World) {
  const t = w.tickets[0]
  if (!t) throw new Error('No customer to serve')
  const id = t.id
  let next = t.actor ? w : play(w, { type: 'accept', id })
  if (t.food) next = play(next, { type: 'pack', id })
  if (next.tickets[0].cup === 'reserved') next = play(next, { type: 'brew', id })
  if (t.drink) next = until(next, (w) => w.tickets[0].cup === 'ready')
  return play(next, { type: 'serve', id })
}
export function dayTwo() {
  const paid = serve(breakfast())
  return play(paid, { type: 'close' }, { type: 'rest' })
}

export function restock(w: World, item: 'kit' | 'tea' | 'coffee' | 'flour' | 'seed', count = 1) {
  return walk(play(walk(w, 'supplier'), { type: 'buy', item, count }), 'counter')
}
export function steam(w: World) {
  return tick(play(w, { type: 'batch', method: 'tuanzi' }), 600)
}

export function hire() {
  const yesterday = play(dayTwo(), { type: 'open' })
  const second = serve(until(yesterday, (w) => w.tickets.length > 0))
  const hired = play(
    second,
    { type: 'close' },
    { type: 'hire' },
    { type: 'train', drink: 'tea' },
    { type: 'rest' },
  )
  return steam(restock(restock(hired, 'kit'), 'tea', 2))
}

export const staffed = (w: World) =>
  play(w, { type: 'coverage', coverage: 'full' }, { type: 'open' })
