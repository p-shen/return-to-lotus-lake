import { minute } from '../content'
import { openProblem, nextVisit, dailyTick } from './demand'
import { cancel } from './tickets'
import { bookShift, settleShift, work } from './helper'
import type { World } from './model'
export { accept, pack, brew, handover, cancel, total, complete, ticketLines } from './tickets'

export function openService(w: World): World {
  if (openProblem(w)) return w
  const start = w.tick,
    period = w.plan.period
  return bookShift({
    ...w,
    panel: '',
    openedToday: true,
    story:
      period === 'morning' && w.anchors.morning === null
        ? { ...w.story, breakfast: w.plan.coverage === 'self' ? 'player' : 'helper' }
        : w.story,
    next: w.next + 1,
    sold: { tuanzi: 0, bun: 0, special: 0, tea: 0, coffee: 0 },
    anchors: { ...w.anchors, [period]: w.anchors[period] ?? start },
    message: 'The counter is open.',
    service: { id: 's' + w.next, start, until: start + w.plan.duration * minute, sold: 0 },
  })
}
export function closeService(w: World): World {
  if (!w.service) return w
  const settled = w.shift ? settleShift(w, w.shift.id) : w
  const unheld = w.tickets.reduce((state, t) => cancel(state, t.id), settled)
  return {
    ...unheld,
    plan: w.recipes.length === 1 ? { ...w.plan, bun: w.recipes[0].method } : w.plan,
    successful: w.successful + Number(w.service.sold > 0),
    service: null,
    sold: { tuanzi: 0, bun: 0, special: 0, tea: 0, coffee: 0 },
    message: 'The shutters are down. Your ledger is ready.',
  }
}
export function serviceTick(w: World): World {
  let a = w.shift ? work(w) : w
  if (a.shift && a.tick >= a.shift.until) a = settleShift(a, a.shift.id)
  a = dailyTick(a)
  if (!a.service) return a
  return a.tick >= a.service.until ? closeService(a) : nextVisit(a)
}
