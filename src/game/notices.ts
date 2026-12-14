import { minute } from '../content'
import type { World } from '../sim/model'

export const noticeDuration = 6 * minute

export function shopNotice(w: World) {
  if (!w.service || w.tickets.length) return ''
  const visit = w.visits.at(-1)
  if (
    visit &&
    visit.at >= w.service.start &&
    w.tick - visit.at < noticeDuration &&
    w.message.includes('Passed ·')
  )
    return w.message
  const paid = w.ledger.at(-1)
  if (
    !paid ||
    paid.kind !== 'sale' ||
    paid.actor !== 'helper' ||
    paid.day !== w.day ||
    paid.tick < w.service.start ||
    w.tick - paid.tick >= noticeDuration
  )
    return ''
  return 'Assistant · ' + paid.detail + ' · +' + paid.delta + ' coins'
}
