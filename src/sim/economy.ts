import {
  drinks,
  emptyCups,
  supplies,
  type Supply,
  night,
  methods,
  minute,
  shelfCost,
  receiptDays,
  summaryDays,
  commissionFee,
} from '../content'
import { fixtures, missing, type Fixture } from './equipment'
import { zone } from './map'
import { busy, canWrap, spaces } from './production'
import type { World, Entry, Summary } from './model'

import { purchase, spendable } from './purchase'
export { spendable }
export function buy(w: World, item: Supply, count: number): World {
  if (item === 'noodleKit' && !w.town) return w
  const s = supplies[item]
  const price = s.price * count
  if (w.tick >= night || !Number.isSafeInteger(count) || count < 1 || price > spendable(w)) return w
  const paid = purchase(w, price, count + ' × ' + s.name)
  if (paid === w) return w
  return {
    ...paid,
    stock: { ...w.stock, [item]: w.stock[item] + count },
    message: s.name + ' delivered · −' + price + ' coins',
  }
}

export type EconomyAction = { type: 'commission' | 'prepare' | 'collect' | 'shelf' }

export function improve(w: World, key?: Fixture, tomorrow = false): World {
  const { price, name } = key
    ? fixtures[key]
    : { name: 'Extra preparation shelf', price: shelfCost }
  if (w.tick >= night || spendable(w) < price || (key ? missing(w, key) : w.shelf)) return w
  const town =
    tomorrow && w.town
      ? { ...w.town, lane: { ...w.town.lane, order: key ?? ('shelf' as const) } }
      : key && w.town
        ? { ...w.town, improvements: [...w.town.improvements, key] }
        : w.town
  const entry: Entry = {
    key: (key ?? 'shelf') + '/' + w.next,
    day: w.day,
    tick: w.tick,
    actor: 'player',
    kind: 'upgrade',
    delta: -price,
    cost: 0,
    playerZone: zone(w),
    detail: name,
  }
  return {
    ...w,
    town,
    shelf: (!tomorrow && !key) || w.shelf,
    cash: w.cash - price,
    next: w.next + 1,
    ledger: [...w.ledger, entry],
    message: tomorrow
      ? name + ' will be ready tomorrow.'
      : key
        ? name + ' installed.'
        : 'One more batch will fit on the shelf.',
  }
}

export function canRecover(w: World) {
  return (
    w.commission === 'none' &&
    !w.service &&
    w.tick < night &&
    w.cash < supplies.tea.price &&
    !w.lots.length &&
    !w.jobs.length &&
    !w.stock.kit &&
    !canWrap(w) &&
    !(w.town && (w.stock.noodleKit || w.stock.flour)) &&
    !drinks.some((id) => w.stock[id] || w.cups[id]) &&
    !w.town?.craft.jobs.length &&
    !(w.stock.flour && w.stock.scallion)
  )
}
export function supplyOrder(w: World, action: 'commission' | 'prepare' | 'collect'): World {
  if (w.service || w.tick >= night) return w
  if (action === 'commission' && canRecover(w)) return { ...w, commission: 'accepted' }
  if (action === 'prepare' && w.commission === 'accepted' && !busy(w, 'tuanzi') && spaces(w) > 0) {
    return {
      ...w,
      commission: 'cooking',
      next: w.next + 1,
      panel: '',
      jobs: [
        ...w.jobs,
        {
          id: 'j' + w.next,
          method: 'tuanzi',
          commission: true,
          cost: 0,
          ready: w.tick + methods.tuanzi.duration * minute,
          link: null,
        },
      ],
      message: 'Cooking a household breakfast with their ingredients.',
    }
  }
  if (action === 'collect' && w.commission === 'ready') {
    const entry: Entry = {
      key: 'commission/' + w.day,
      day: w.day,
      tick: w.tick,
      kind: 'sale',
      actor: 'player',
      cost: 0,
      delta: commissionFee,
      playerZone: zone(w),
      detail: 'Household commission · collected at counter',
    }
    return {
      ...w,
      commission: 'paid',
      ledger: [...w.ledger, entry],
      cash: w.cash + commissionFee,
      panel: '',
      message: 'Commission collected. You can buy another kit at the cart.',
    }
  }
  return w
}
export function closeBooks(w: World): Summary {
  const book: Summary = {
    day: w.day,
    sales: 0,
    inputs: 0,
    wages: 0,
    purchases: 0,
    improvements: 0,
    loss: 0,
    cashChange: 0,
    operating: 0,
    closing: w.cash,
  }
  for (const e of w.ledger) {
    if (e.day !== w.day) continue
    book.cashChange += e.delta
    switch (e.kind) {
      case 'sale':
        book.sales += e.delta
        book.inputs += e.cost
        break
      case 'wage':
        book.wages -= e.delta
        break
      case 'loss':
        book.loss += e.cost
        break
      case 'purchase':
        book.purchases -= e.delta
        break
      case 'upgrade':
        book.improvements -= e.delta
        break
    }
  }
  book.operating = (book.sales - book.wages) * 100 - book.inputs - book.loss
  return book
}
export function finishDay(w: World): World {
  let spoiled = 0,
    sealed = 0
  for (const lot of w.lots) {
    if (lot.born === w.day) continue
    if (lot.method === 'pearJar') sealed += lot.qty
    else spoiled += lot.cost * lot.qty
  }
  // Unwrap jars that leave the display. Retain the original ingredient cost
  // until the jar is sold or used in a tart.
  let town = w.town
  if (sealed && town) {
    const basket = { ...town.land.basket }
    basket.preserves += sealed
    town = { ...town, land: { ...town.land, basket } }
  }
  const loss = spoiled + drinks.reduce((total, id) => total + w.cups[id] * methods[id].cost, 0)
  const ledger = w.ledger.filter((e) => e.day > w.day - receiptDays)
  if (loss)
    ledger.push({
      key: 'loss/' + w.day,
      kind: 'loss',
      actor: 'player',
      playerZone: zone(w),
      day: w.day,
      tick: w.tick,
      delta: 0,
      cost: loss,
      detail: 'Food and drinks past their storage window',
    })
  return {
    ...w,
    ledger,
    town,
    lots: w.lots.filter((l) => l.born === w.day),
    cups: emptyCups(),
    commission: w.commission === 'paid' ? 'none' : w.commission,
    history: [...w.history, closeBooks({ ...w, ledger })].slice(-summaryDays),
  }
}
