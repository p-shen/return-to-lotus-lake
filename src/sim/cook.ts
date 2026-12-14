import { z } from 'zod'
import { receiptDays, cookEnd, methods, minute, skillet, specialties } from '../content'
import { nearby, zone } from './map'
import { recorded } from './menu'
import type { Entry, World } from './model'
import { startBatch, unavailable } from './production'
import { spendable } from './purchase'

export const kitchenMethods = ['tuanzi', 'pan', 'light', 'generous', ...specialties] as const
const method = z.enum(kitchenMethods)
export type KitchenMethod = z.infer<typeof method>
export const cookFee = 4
const cook = z.strictObject({
  hired: z.boolean(),
  learned: z.array(method).max(kitchenMethods.length),
  duty: z.strictObject({ job: z.string(), day: z.int().positive() }).nullable(),
  completed: z.int().nonnegative(),
})
export const cookSchema = cook.default(() => ({
  hired: false,
  learned: [],
  duty: null,
  completed: 0,
}))
export type KitchenAction =
  { type: 'hireCook' } | { type: 'teachCook' | 'assignCook'; method: KitchenMethod }
export const foodFor = (m: KitchenMethod) => (m === 'pan' ? 'tuanzi' : m)
export const kitchenTime = (m: KitchenMethod) => (m === 'pan' ? skillet : methods[m]).duration
export const kitchenName = (m: KitchenMethod) =>
  m === 'pan' ? 'Pan-fried tuanzi' : m === 'tuanzi' ? 'Steamed tuanzi' : methods[m].name
export function canTeach(w: World) {
  const site = nearby(w)?.id
  return (
    (site === 'counter' || site === 'bindery') &&
    w.tick < cookEnd &&
    !w.service &&
    !w.town?.cook.duty
  )
}
export function cookProblem(w: World, m: KitchenMethod) {
  const c = w.town?.cook
  if (!c?.hired || !c.learned.includes(m) || !recorded(w, foodFor(m)))
    return 'Show me how to make it first.'
  if (c.duty) return 'Let me finish this batch first.'
  if (w.tick + kitchenTime(m) * minute > cookEnd) return 'I need to finish by 14:00.'
  if (spendable(w) < cookFee) return 'Set aside ' + cookFee + ' coins for this batch.'
  return unavailable(w, foodFor(m), m === 'pan')
}

export function kitchen(w: World, a: KitchenAction): World {
  if (!w.town) return w
  const cook = w.town.cook
  if (a.type === 'hireCook') {
    if (cook.hired || w.panel !== 'bindery' || !canTeach(w)) return w
    return { ...w, panel: 'cook', town: { ...w.town, cook: { ...cook, hired: true } } }
  }
  if (!cook.hired || w.panel !== 'cook') return w
  const m = a.method
  const method = foodFor(m)
  if (a.type === 'teachCook') {
    if (!canTeach(w) || !recorded(w, method) || cook.learned.includes(m)) return w
    return { ...w, town: { ...w.town, cook: { ...cook, learned: [...cook.learned, m] } } }
  }
  if (cookProblem(w, m)) return w
  const started = startBatch(w, method, m === 'pan')
  if (started === w || !started.town) return w
  const id = started.jobs.at(-1)!.id
  // Charge once when the cook accepts the batch. The job survives a change of day.
  const wage: Entry = {
    key: 'cook/' + id,
    kind: 'wage',
    actor: 'cook',
    delta: -cookFee,
    cost: 0,
    day: w.day,
    tick: w.tick,
    playerZone: zone(w),
    detail: 'Cook · ' + kitchenName(m),
  }
  return {
    ...started,
    plan: w.plan,
    cash: w.cash - cookFee,
    ledger: [...w.ledger, wage],
    town: { ...started.town, cook: { ...cook, duty: { job: id, day: w.day } } },
    message: 'The cook is preparing ' + kitchenName(m).toLowerCase() + '.',
  }
}

export function cookValid(w: World) {
  const c = w.town?.cook
  if (!c?.hired)
    return (
      w.panel !== 'cook' &&
      !c?.learned.length &&
      !c?.completed &&
      !c?.duty &&
      !w.ledger.some((e) => e.actor === 'cook')
    )
  if (
    new Set(c.learned).size !== c.learned.length ||
    !c.learned.every((m) => recorded(w, foodFor(m)))
  )
    return false
  if (c.completed && !c.learned.length) return false
  const duty = c.duty
  if (!duty) return true
  const j = w.jobs.find((j) => j.id === duty.job)
  if (
    !j ||
    j.commission ||
    j.link ||
    j.ready > cookEnd ||
    duty.day < w.town!.since ||
    duty.day > w.day
  )
    return false
  const recipe = c.learned.find((m) => foodFor(m) === j.method && (m === 'pan') === !!j.pan)
  if (!recipe) return false
  const payment = w.ledger.find((e) => e.key === 'cook/' + j.id)
  if (!payment) return duty.day < w.day - receiptDays
  return (
    payment.day === duty.day &&
    payment.detail === 'Cook · ' + kitchenName(recipe) &&
    (duty.day < w.day || j.ready === payment.tick + minute * kitchenTime(recipe))
  )
}
