import { z } from 'zod'
import { countLabel, supplies, wage, night, type Supply } from '../content'
import type { World } from './model'
import { purchase } from './purchase'

// A standing order tops up raw ingredients. The cart never buys back surplus.
export const baskets = {
  breakfast: { name: 'Household breakfast', targets: { kit: 1, tea: 2 } },
  baking: { name: 'Baking day', targets: { flour: 1, tea: 2 } },
  noodles: { name: 'Noodle bench', targets: { noodleKit: 1, tea: 2 } },
  afternoon: { name: 'Afternoon drinks', targets: { coffee: 2, tea: 2 } },
} as const satisfies Record<string, { name: string; targets: Partial<Record<Supply, number>> }>
export type Basket = keyof typeof baskets
export const basketNames = Object.keys(baskets) as Basket[]
export const standingSchema = z.enum(basketNames).nullable().default(null)
export type DeliveryAction = { type: 'standing'; list: Basket | null }

export function arrange(w: World, list: Basket | null): World {
  const town = w.town
  if (!town?.routines.supplier || list === town.standing) return w
  if (w.panel !== 'supplier' && !(list === null && w.panel === 'home')) return w
  if (list && w.tick >= night) return w
  return { ...w, town: { ...town, standing: list } }
}

export function order(list: Basket, pantry?: World['stock']) {
  const targets: Partial<Record<Supply, number>> = baskets[list].targets
  const goods = (Object.keys(targets) as Supply[])
    .map((item) => ({
      item,
      qty: Math.max(0, targets[item]! - (pantry?.[item] ?? 0)),
    }))
    .filter((line) => line.qty > 0)
  const detail = goods.map(({ item, qty }) => qty + ' × ' + supplies[item].name).join(', ')
  const price = goods.reduce((sum, { item, qty }) => sum + qty * supplies[item].price, 0)
  return { goods, detail, price }
}

// Called after the previous day's shift, tickets and books have been settled.
export function quoteDelivery(w: World) {
  const list = w.town?.standing
  if (!list) return null
  const due = order(list, w.stock)
  return { ...due, list, skip: due.price > 0 && w.cash - due.price < wage }
}
export function deliver(w: World) {
  const due = quoteDelivery(w)
  if (!due?.price) return w
  if (due.skip) return { ...w, message: 'Delivery skipped to keep ' + wage + ' coins for help.' }
  const paid = purchase(w, due.price, 'Morning delivery · ' + due.detail)
  if (paid === w) return w
  const stock = { ...w.stock }
  for (const { item, qty } of due.goods) stock[item] += qty
  return {
    ...paid,
    stock,
    message: 'Morning delivery · ' + due.detail + ' · −' + countLabel(due.price, 'coin'),
  }
}
