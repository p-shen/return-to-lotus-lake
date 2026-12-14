import { methods, minute, wage } from '../content'
import { forthcoming, preference, quoteVisit, starts } from './demand'
import type { World } from './model'
import { accept, ticketLines, total } from './tickets'

// Keep each projected ticket outstanding, so later offers see exactly the
// remaining stock and board limits. No payment, time or job touches the real world.
export function forecast(w: World) {
  const end = starts(w) + w.plan.duration * minute
  let preview = w
  let tickets = 0,
    sales = 0,
    inputs = 0
  const wages = w.plan.coverage === 'self' ? 0 : wage
  const visits = forthcoming(w)
    .filter((v) => v.at < end)
    .map((v) => {
      const before = preview.tickets.length
      preview = quoteVisit({ ...preview, tick: v.at }, v)
      const t = preview.tickets[before]
      if (t) {
        tickets++
        sales += total(t)
        preview = accept(preview, t.id, 'player')
        const reserved = preview.tickets[before]
        for (const h of reserved.holds)
          inputs += h.qty * preview.lots.find((l) => l.id === h.lot)!.cost
        if (t.drink) inputs += methods[t.drink].cost
      }
      return {
        guest: v.name,
        at: v.at,
        order: t ? ticketLines(t) : '',
        reason: t?.preorder ? 'reserved household pickup' : preference(v),
      }
    })
  return { visits, tickets, sales, inputs, wages, operating: (sales - wages) * 100 - inputs }
}
