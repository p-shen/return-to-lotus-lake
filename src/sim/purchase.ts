import { night } from '../content'
import { zone } from './map'
import type { Entry, World } from './model'
export const spendable = (w: World) => w.cash - (w.shift?.wage ?? 0)
export function purchase(w: World, price: number, detail: string): World {
  if (w.tick >= night || !Number.isSafeInteger(price) || price <= 0 || price > spendable(w))
    return w
  const receipt: Entry = {
    key: 'buy/' + w.next,
    day: w.day,
    tick: w.tick,
    kind: 'purchase',
    actor: 'player',
    playerZone: zone(w),
    delta: -price,
    cost: 0,
    detail,
  }
  return { ...w, cash: w.cash - price, next: w.next + 1, ledger: [...w.ledger, receipt] }
}
