import { methods, minute, morningEnd, morningStart } from '../content'
import { zone } from './map'
import { allot, amount, busy, freePortions } from './production'
import type { Actor, Entry, Ticket, World } from './model'

function patch(w: World, t: Ticket, change: Partial<Ticket>): World {
  return { ...w, tickets: w.tickets.map((item) => (item === t ? { ...item, ...change } : item)) }
}
export function accept(w: World, id: string, actor: Actor): World {
  const t = w.tickets.find((o) => o.id === id)
  if (!t || t.actor) return w
  const holds = t.food ? allot(w, t.food, t.qty) : []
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
  return {
    ...w,
    lots,
    tickets: w.tickets.filter((o) => o !== t),
    ledger: [...w.ledger, receipt],
    cash: w.cash + receipt.delta,
    service: { ...w.service, sold: w.service.sold + 1 },
    household: first ? { usual: 2 } : w.household,
    panel: first ? 'shared' : w.panel,
    message: receipt.detail + ' · +' + receipt.delta + ' coins',
  }
}
export function openService(w: World): World {
  if (
    w.service ||
    w.openedToday ||
    w.tick > morningEnd - 60 * minute ||
    !w.lots.some((l) => freePortions(w, l.method) > 0)
  )
    return w
  const start = Math.max(w.tick, morningStart)
  return {
    ...w,
    panel: '',
    tick: start,
    openedToday: true,
    next: w.next + 1,
    message: 'The counter is open.',
    service: { id: 's' + w.next, start, until: start + 60 * minute, sold: 0 },
  }
}
export function closeService(w: World): World {
  if (!w.service) return w
  const unheld = w.tickets.reduce((state, t) => cancel(state, t.id), w)
  return {
    ...unheld,
    successful: w.successful + Number(w.service.sold > 0),
    service: null,
    message: 'The shutters are down. Your ledger is ready.',
  }
}
export function serviceTick(w: World): World {
  if (!w.service) return w
  if (w.tick >= w.service.until) return closeService(w)
  if (w.tick === w.service.start + 20 * minute) {
    const food = freePortions(w, 'light')
      ? 'light'
      : freePortions(w, 'generous')
        ? 'generous'
        : null
    if (!food) return w
    const t: Ticket = {
      id: 't' + w.next,
      guest: 'Walker',
      actor: null,
      food,
      qty: 1,
      price: 6,
      drink: null,
      drinkPrice: 0,
      holds: [],
      packed: false,
      cup: 'none',
    }
    return { ...w, tickets: [...w.tickets, t], next: w.next + 1 }
  }
  if (w.tick !== w.service.start + 5 * minute || freePortions(w, 'tuanzi') < 2) return w
  const tea = w.stock.tea + w.cups.tea > 0
  const t: Ticket = {
    id: 't' + w.next,
    guest: 'Household',
    actor: null,
    food: 'tuanzi',
    qty: 2,
    price: 6,
    drink: tea ? 'tea' : null,
    drinkPrice: tea ? 3 : 0,
    holds: [],
    packed: false,
    cup: 'none',
  }
  return {
    ...w,
    tickets: [...w.tickets, t],
    next: w.next + 1,
    message: '“Two to take home, please.”',
  }
}
