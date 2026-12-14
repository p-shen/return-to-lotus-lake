import { z } from 'zod'
import { fillings, methods, type Bake } from '../content'
import { calendar, seasons, type Season } from './calendar'
import { cropNames } from './land'
import type { World } from './model'
import { purchase } from './purchase'

const qty = z.int().nonnegative()
export const cartSchema = z
  .strictObject({ beans: qty, seeds: qty, roots: qty, preserves: qty })
  .default(() => ({ beans: 0, seeds: 0, roots: 0, preserves: 0 }))

export const marketGoods = ['scallion', 'beans', 'seeds', 'roots', 'preserves'] as const
type Good = (typeof marketGoods)[number]
export type MarketAction = { type: 'market'; item: Good }
export const prices = { scallion: 1, beans: 2, seeds: 2, roots: 2, preserves: 3 }
const inSeason: Record<Good, readonly Season[]> = {
  scallion: seasons,
  beans: ['summer', 'spring'],
  seeds: ['summer'],
  roots: ['autumn', 'winter'],
  preserves: ['autumn', 'winter'],
}
export const stockName = (item: Good) => (item === 'scallion' ? 'Cut scallion' : cropNames[item])
export const forSale = (w: World, item: Good) =>
  !!w.town && inSeason[item].includes(calendar(w).season)
export function market(w: World, { item }: MarketAction): World {
  if (!w.town || !forSale(w, item)) return w
  const order = purchase(w, prices[item], '1 × ' + stockName(item))
  if (order === w) return w
  const cart = w.town.cart
  const message = stockName(item) + ' delivered.'
  if (item === 'scallion')
    return { ...order, message, stock: { ...order.stock, scallion: order.stock.scallion + 1 } }
  return { ...order, message, town: { ...w.town, cart: { ...cart, [item]: cart[item] + 1 } } }
}
// One homemade jar already carries a coin of sugar and packaging. The other
// fillings come from the garden without a cash outlay.
export function cartPremium(m: Bake) {
  const ingredient = fillings[m]
  const included = ingredient === 'preserves' ? 1 : 0
  return (100 * (prices[ingredient] - included)) / methods[m].yield
}
