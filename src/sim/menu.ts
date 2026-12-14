import { cartPremium } from './cart'
import {
  isBake,
  isCraftDrink,
  isCoffee,
  isTea,
  isSpecial,
  specialInputs,
  methods,
} from '../content'
import type { World, Food, Drink } from './model'

export type Item = keyof World['plan']['board']
const staples: Item[] = ['tuanzi', 'bun', 'tea', 'coffee']
const expanded: Item[] = ['tuanzi', 'bun', 'special', 'tea', 'coffee']
export const items = (w: World) => (w.town?.learned.length ? expanded : staples)
export const product = (w: World, i: Item) => (i === 'tuanzi' ? i : w.plan[i])
export const itemFor = (m: Food | Drink): Item =>
  m === 'light' || m === 'generous'
    ? 'bun'
    : isSpecial(m)
      ? 'special'
      : isTea(m)
        ? 'tea'
        : isCoffee(m)
          ? 'coffee'
          : m
export function recorded(w: World, m: Food | Drink) {
  if (isCraftDrink(m)) return !!w.town?.craft.records.includes(m)
  if (isSpecial(m)) return !!w.town?.learned.includes(m)
  if (m === 'light' || m === 'generous') return w.recipes.some((r) => r.method === m)
  return true
}

export const usesFlour = (method: Food | Drink) =>
  method === 'light' ||
  method === 'generous' ||
  (isSpecial(method) && method !== 'pearJar' && specialInputs[method] === 'flour')
export function validCost(w: World, method: Food | Drink, cost: number, cart = false) {
  if (cart && (!w.town || !isBake(method))) return false
  const regular = methods[method].cost + (cart && isBake(method) ? cartPremium(method) : 0)
  return (
    cost === regular ||
    (!!w.town?.craft.records.includes('mill') && usesFlour(method) && cost === regular - 100)
  )
}

export function finishCount(w: World, holds: World['tickets'][number]['holds']) {
  return holds.reduce((n, h) => n + (w.lots.find((l) => l.id === h.lot)?.pan ? h.qty : 0), 0)
}
