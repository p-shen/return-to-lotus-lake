import { methods, minute, wage } from '../content'
import { forthcoming, preference, quoteVisit, starts } from './demand'
import type { World } from './model'
import { ticketLines, total } from './tickets'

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
        inputs +=
          (t.food ? methods[t.food].cost * t.qty : 0) + (t.drink ? methods[t.drink].cost : 0)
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
