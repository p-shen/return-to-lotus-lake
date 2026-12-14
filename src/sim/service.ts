import { methods, minute } from '../content'
import { itemFor, openProblem, nextVisit, dailyTick } from './demand'
import { zone } from './map'
import { allot, amount, busy } from './production'
import type { Actor, Entry, Ticket, World } from './model'

function patch(w: World, t: Ticket, change: Partial<Ticket>): World {
  return { ...w, tickets: w.tickets.map((item) => (item === t ? { ...item, ...change } : item)) }
}
export function accept(w: World, id: string, actor: Actor): World {
  const t = w.tickets.find((o) => o.id === id)
  if (!t || t.actor) return w
  const holds = t.preorder ? t.holds : t.food ? allot(w, t.food, t.qty) : []
  if (amount(holds) !== t.qty) return w
  const d = t.drink
  if (!d) return patch(w, t, { actor, holds })
  if (w.cups[d] > 0)
    return patch({ ...w, cups: { ...w.cups, [d]: w.cups[d] - 1 } }, t, {
      actor,
      holds,
      cup: 'ready',
    })
  if (!w.stock[d]) return w
  // The held unit is unavailable to other tickets, and returned on cancellation before brewing.
  return patch({ ...w, stock: { ...w.stock, [d]: w.stock[d] - 1 } }, t, {
    actor,
    holds,
    cup: 'reserved',
  })
}
export function pack(w: World, id: string, actor: Actor): World {
  const t = w.tickets.find((o) => o.id === id)
  if (!t || t.actor !== actor || !t.food || t.packed) return w
  return patch(w, t, { packed: true })
}
export function brew(w: World, id: string, actor: Actor): World {
  const t = w.tickets.find((o) => o.id === id)
  if (!t || t.actor !== actor || !t.drink || t.cup !== 'reserved' || busy(w, t.drink)) return w
  const m = methods[t.drink]
  return patch(
    {
      ...w,
      next: w.next + 1,
      jobs: [
        ...w.jobs,
        {
          id: 'j' + w.next,
          ready: w.tick + m.duration * minute,
          method: t.drink,
          link: id,
          cost: m.cost,
        },
      ],
    },
    t,
    { cup: 'brewing' },
  )
}
export function cancel(w: World, id: string): World {
  const t = w.tickets.find((o) => o.id === id)
  if (!t) return w
  const next = { ...w, tickets: w.tickets.filter((o) => o !== t) }
  if (t.drink) {
    const d = t.drink
    if (t.cup === 'reserved') next.stock = { ...w.stock, [d]: w.stock[d] + 1 }
    if (t.cup === 'ready') next.cups = { ...w.cups, [d]: w.cups[d] + 1 }
    if (t.cup === 'brewing')
      next.jobs = w.jobs.map((j) => (j.link === id ? { ...j, link: null } : j))
  }
  return next
}
export function ticketLines(t: Ticket) {
  return [t.food && t.qty + ' × ' + methods[t.food].name, t.drink && methods[t.drink].name]
    .filter(Boolean)
    .join(' · ')
}
export const total = (t: Ticket) => t.qty * t.price + t.drinkPrice
export const complete = (t: Ticket) =>
  !!t.actor && (!t.food || t.packed) && (!t.drink || t.cup === 'ready')
export function handover(w: World, id: string, actor: Actor): World {
  const t = w.tickets.find((o) => o.id === id)
  if (!w.service || !t || t.actor !== actor || !complete(t)) return w
  let cost = t.drink ? methods[t.drink].cost : 0
  const lots = w.lots
    .map((l) => {
      const h = t.holds.find((h) => h.lot === l.id)
      if (!h) return l
      cost += h.qty * l.cost
      return { ...l, qty: l.qty - h.qty }
    })
    .filter((l) => l.qty > 0)
  const receipt: Entry = {
    key: 'sale/' + id,
    kind: 'sale',
    actor,
    day: w.day,
    tick: w.tick,
    playerZone: zone(w),
    delta: total(t),
    cost,
    detail: t.guest + ' • ' + ticketLines(t),
  }
  const first = t.guest === 'Household' && !w.household.usual
  const sold = { ...w.sold }
  if (!t.preorder && t.food) sold[itemFor(t.food)] += t.qty
  if (t.drink) sold[t.drink]++
  const seats = [...w.seats]
  const seat = [0, 1, 2, 3].find((i) => !seats.some((s) => s.seat === i))
  if (t.dine && seat !== undefined) seats.push({ seat, at: w.tick, guest: t.guest })
  const household = { ...w.household }
  if (t.guest === 'Household') {
    if (t.preorder) household.visited = true
    else if (first) household.usual = 2
    else if (!household.visited && !w.preorder) household.request = true
  }
  return {
    ...w,
    lots,
    tickets: w.tickets.filter((o) => o !== t),
    ledger: [...w.ledger, receipt],
    cash: w.cash + receipt.delta,
    service: { ...w.service, sold: w.service.sold + 1 },
    household,
    sold,
    seats,
    panel: first ? 'shared' : w.panel,
    message: receipt.detail + ' · +' + receipt.delta + ' coins',
  }
}
export function openService(w: World): World {
  if (openProblem(w)) return w
  const start = w.tick,
    period = w.plan.period
  return {
    ...w,
    panel: '',
    openedToday: true,
    next: w.next + 1,
    sold: { tuanzi: 0, bun: 0, tea: 0, coffee: 0 },
    anchors: { ...w.anchors, [period]: w.anchors[period] ?? start },
    message: 'The counter is open.',
    service: { id: 's' + w.next, start, until: start + w.plan.duration * minute, sold: 0 },
  }
}
export function closeService(w: World): World {
  if (!w.service) return w
  const unheld = w.tickets.reduce((state, t) => cancel(state, t.id), w)
  return {
    ...unheld,
    successful: w.successful + Number(w.service.sold > 0),
    service: null,
    sold: { tuanzi: 0, bun: 0, tea: 0, coffee: 0 },
    message: 'The shutters are down. Your ledger is ready.',
  }
}
export function serviceTick(w: World): World {
  const a = dailyTick(w)
  if (!a.service) return a
  return a.tick >= a.service.until ? closeService(a) : nextVisit(a)
}
