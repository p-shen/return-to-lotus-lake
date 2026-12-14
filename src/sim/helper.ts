import { minute, wage } from '../content'
import type { Drink, Entry, World } from './model'
import { recorded } from './menu'
import { zone } from './map'
import { accept, pack, brew, handover } from './tickets'

export type StaffAction =
  | { type: 'hire' }
  | { type: 'train'; drink: Drink }
  | { type: 'coverage'; coverage: World['plan']['coverage'] }

export function staff(w: World, a: StaffAction): World {
  if (w.service || w.successful < 2) return w
  if (a.type === 'hire') {
    if (w.helper.hired) return w
    return {
      ...w,
      helper: { ...w.helper, hired: true },
      message: 'You showed your assistant how to serve a ticket.',
    }
  }
  if (!w.helper.hired) return w
  if (a.type === 'train') {
    if (!recorded(w, a.drink) || w.helper[a.drink]) return w
    return { ...w, helper: { ...w.helper, [a.drink]: true } }
  }
  return { ...w, plan: { ...w.plan, coverage: a.coverage } }
}

// The cash remains in the till until closing. A shift holds it against purchases.
export function bookShift(w: World): World {
  if (!w.service || w.plan.coverage === 'self' || w.shift || !w.helper.hired || w.cash < wage)
    return w
  const { id, start } = w.service
  const until = w.plan.coverage === 'hour' ? start + 60 * minute : w.service.until
  return { ...w, shift: { id, start, until, wage, nextAt: start } }
}

export function settleShift(w: World, id: string): World {
  const shift = w.shift
  if (!shift || shift.id !== id) return w
  const receipt: Entry = {
    key: 'wage/' + id,
    kind: 'wage',
    day: w.day,
    tick: w.tick,
    actor: 'helper',
    delta: -shift.wage,
    cost: 0,
    playerZone: zone(w),
    detail: 'Assistant wages',
  }
  return {
    ...w,
    cash: w.cash - shift.wage,
    ledger: [...w.ledger, receipt],
    shift: null,
    tickets: w.tickets.map((t) => (t.actor === 'helper' ? { ...t, actor: 'player' } : t)),
    message: 'Shift finished. Check the ledger for your assistant’s report.',
  }
}

export function chooseAction(w: World) {
  if (!w.shift || w.tick < w.shift.nextAt) return null
  const current = w.tickets.find((t) => t.actor === 'helper')
  if (current) {
    if (current.food && !current.packed) return { run: pack, id: current.id }
    if (current.cup === 'reserved') return { run: brew, id: current.id }
    if (current.cup === 'brewing') return null
    return { run: handover, id: current.id }
  }
  const offer = w.tickets.find(
    (t) => !t.actor && (!t.drink || w.helper[t.drink]) && t.arrived + minute <= w.tick,
  )
  return offer ? { run: accept, id: offer.id } : null
}
export function work(w: World): World {
  const action = chooseAction(w)
  if (!action || !w.shift) return w
  const result = action.run(w, action.id, 'helper')
  if (w === result) return w
  return { ...result, shift: { ...w.shift, nextAt: w.tick + minute } }
}
