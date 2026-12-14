import { supplies, type Supply, night } from '../content'
import { zone } from './map'
import type { World, Entry } from './model'

export const spendable = (w: World) => w.cash - (w.shift?.wage ?? 0)
export function buy(w: World, item: Supply, count: number): World {
  const s = supplies[item]
  const price = s.price * count
  if (w.tick >= night || !Number.isSafeInteger(count) || count < 1 || price > spendable(w)) return w
  const receipt: Entry = {
    key: 'buy/' + w.next,
    day: w.day,
    tick: w.tick,
    kind: 'purchase',
    actor: 'player',
    playerZone: zone(w),
    delta: -price,
    cost: 0,
    detail: count + ' × ' + s.name,
  }
  return {
    ...w,
    cash: w.cash - price,
    next: w.next + 1,
    stock: { ...w.stock, [item]: w.stock[item] + count },
    ledger: [...w.ledger, receipt],
    message: s.name + ' delivered · −' + price + ' coins',
  }
}
