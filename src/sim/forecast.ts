import { minute } from '../content'
import { forthcoming, preference, starts } from './demand'
import type { World, Ticket } from './model'
import { openService } from './service'
import { step, waitFor } from './world'
import { accept, brew, pack, handover, complete } from './tickets'

// Assume immediate button presses when the player is responsible. A drink
// still occupies the kettle and takes its actual preparation time.
function promptService(w: World) {
  for (;;) {
    const next = w.tickets[0]
    if (!next || next.cup === 'brewing') return w
    const id = next.id
    const accepted = next.actor ? w : accept(w, id, 'player')
    const packed = next.food && !next.packed ? pack(accepted, id, 'player') : accepted
    if (packed.tickets[0].cup === 'reserved') return brew(packed, id, 'player')
    if (!complete(packed.tickets[0])) return packed
    const sold = handover(packed, id, 'player')
    if (sold === packed) return packed
    w = sold.panel ? { ...sold, panel: '' } : sold
  }
}

// Rehearse a single shift on an immutable branch. Use actual clocks, stations,
// menu changes at the handover and capped demand. No IDs or receipts escape.
export function forecast(w: World) {
  const start = starts(w)
  const end = start + w.plan.duration * minute
  const arrivals = forthcoming(w).filter((v) => v.at < end)
  const ticketsByTime = new Map<number, Ticket>()
  let preview = openService(waitFor({ ...w, panel: '' }, start))
  while (preview.service && preview.tick < end) {
    preview = step(preview, 0, 0)
    const ticket = preview.tickets.at(-1)
    if (ticket?.arrived === preview.tick) ticketsByTime.set(preview.tick, ticket)
    if (!preview.shift && preview.tickets.length) preview = promptService(preview)
  }
  const receipts = preview.ledger.slice(w.ledger.length)
  const payments = receipts.filter((e) => e.kind === 'sale')
  const sales = payments.reduce((n, e) => n + e.delta, 0)
  const inputs = payments.reduce((n, e) => n + e.cost, 0)
  const wages = receipts.filter((e) => e.kind === 'wage').reduce((n, e) => n - e.delta, 0)
  const player = payments.filter((e) => e.actor === 'player').length
  const visits = arrivals.map((v) => {
    const t = ticketsByTime.get(v.at)
    const paid = t && payments.find((e) => e.key === 'sale/' + t.id)
    const reason = t?.preorder ? 'reserved household pickup' : preference(v)
    return {
      guest: v.name,
      at: v.at,
      order: paid ? paid.detail.slice(v.name.length + ' • '.length) : '',
      waiting: !!t && !paid,
      reason: t && !paid ? reason + ' · still waiting at close' : reason,
    }
  })
  return {
    visits,
    tickets: payments.length,
    player,
    delayed: ticketsByTime.size - payments.length,
    sales,
    inputs,
    wages,
    operating: (sales - wages) * 100 - inputs,
  }
}
