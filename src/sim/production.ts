import { methods, minute, night } from '../content'
import { isDrink, type World, type Food, type Hold, type Job } from './model'

export function holds(w: World) {
  return w.tickets.flatMap((t) => t.holds)
}
export function allot(w: World, food: Food, qty: number, fresh = false) {
  const reserved = holds(w),
    out: Hold[] = []
  for (const l of w.lots) {
    if (l.method !== food || (fresh && l.born < w.day)) continue
    const free = l.qty - reserved.filter((h) => h.lot === l.id).reduce((n, h) => n + h.qty, 0)
    const take = Math.min(free, qty)
    if (take > 0) out.push({ lot: l.id, qty: take })
    qty -= take
    if (!qty) break
  }
  return out
}
export const amount = (items: Hold[]) => items.reduce((n, h) => n + h.qty, 0)
export const freePortions = (w: World, food: Food) => amount(allot(w, food, Infinity))
export const spaces = (w: World) =>
  2 - w.lots.length - w.jobs.filter((j) => !isDrink(j.method)).length
export const busy = (w: World, method: Job['method']) =>
  w.jobs.some((j) => methods[j.method].station === methods[method].station)

export function startBatch(w: World, method: Food): World {
  if (w.tick >= night || busy(w, method) || spaces(w) < 1 || method !== 'tuanzi' || w.stock.kit < 1)
    return w
  const m = methods[method]
  return {
    ...w,
    next: w.next + 1,
    panel: '',
    stock: { ...w.stock, kit: w.stock.kit - 1 },
    jobs: [
      ...w.jobs,
      { id: 'j' + w.next, method, ready: w.tick + m.duration * minute, link: null, cost: m.cost },
    ],
    message: 'Grandma points out the kitchen garden while the steam builds.',
  }
}

export function finishDue(w: World): World {
  if (!w.jobs.some((j) => j.ready <= w.tick)) return w
  let result = { ...w, jobs: w.jobs.filter((j) => j.ready > w.tick) }
  for (const job of w.jobs) {
    if (job.ready > w.tick) continue
    const m = methods[job.method]
    result.message = m.name + ' ready.'
    if (isDrink(job.method)) {
      const cup = job.method
      if (job.link)
        result.tickets = result.tickets.map((t) => (t.id === job.link ? { ...t, cup: 'ready' } : t))
      else result.cups = { ...result.cups, [cup]: result.cups[cup] + 1 }
    } else {
      result.lots = [
        ...result.lots,
        { id: 'l' + result.next++, method: job.method, qty: m.yield, born: w.day, cost: job.cost },
      ]
    }
  }
  return result
}
