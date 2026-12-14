import { supplies, type Supply, night, methods, minute, shelfCost, commissionFee } from '../content'
import { fixtures, missing, type Fixture } from './equipment'
import { zone } from './map'
import { busy, spaces } from './production'
import type { World, Entry, Summary } from './model'

export const spendable = (w: World) => w.cash - (w.shift?.wage ?? 0)
export function buy(w: World, item: Supply, count: number): World {
  if (item === 'noodleKit' && !w.town) return w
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

export type EconomyAction =
  { type: 'install'; key: Fixture } | { type: 'commission' | 'prepare' | 'collect' | 'shelf' }

export function improve(w: World, key?: Fixture): World {
  const { price, name } = key
    ? fixtures[key]
    : { name: 'Extra preparation shelf', price: shelfCost }
  if (w.tick >= night || spendable(w) < price || (key ? missing(w, key) : w.shelf)) return w
  const town = key && w.town ? { ...w.town, improvements: [...w.town.improvements, key] } : w.town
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
    shelf: !key || w.shelf,
    cash: w.cash - price,
    next: w.next + 1,
    ledger: [...w.ledger, entry],
    message: key ? name + ' installed.' : 'One more batch will fit on the shelf.',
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
    !(w.town && (w.stock.noodleKit || w.stock.flour)) &&
    !w.stock.tea &&
    !w.stock.coffee &&
    !w.cups.tea &&
    !w.cups.coffee &&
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
  const spoiled = w.lots.filter((l) => l.born < w.day).reduce((n, l) => n + l.cost * l.qty, 0)
  const loss = spoiled + w.cups.tea * methods.tea.cost + w.cups.coffee * methods.coffee.cost
  const ledger = w.ledger.filter((e) => e.day > w.day - 7)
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
    lots: w.lots.filter((l) => l.born === w.day),
    cups: { tea: 0, coffee: 0 },
    commission: w.commission === 'paid' ? 'none' : w.commission,
    history: [...w.history, closeBooks({ ...w, ledger })].slice(-30),
  }
}
