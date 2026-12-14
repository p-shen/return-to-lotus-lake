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
