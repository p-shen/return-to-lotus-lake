import { z } from 'zod'
import { methods, night, filling } from '../content'
import { free } from './map'

export const nat = z.int().nonnegative()
const positive = nat.positive()
const id = z.string().min(1).max(64)
const actor = z.enum(['player', 'helper'])
const food = z.enum(['tuanzi', 'light', 'generous'])
const drink = z.enum(['tea', 'coffee'])
const method = z.enum(['tuanzi', 'light', 'generous', 'tea', 'coffee'])
const hold = z.strictObject({ lot: id, qty: positive })
const lot = z.strictObject({ id, method: food, qty: positive, born: positive, cost: nat })
const job = z.strictObject({ id, method, ready: positive, link: id.nullable(), cost: nat })
const ticket = z.strictObject({
  id,
  guest: z.string(),
  actor: actor.nullable(),
  food: food.nullable(),
  qty: nat,
  price: nat,
  drink: drink.nullable(),
  drinkPrice: nat,
  holds: z.array(hold),
  packed: z.boolean(),
  cup: z.enum(['none', 'reserved', 'brewing', 'ready']),
})
const entry = z.strictObject({
  key: id,
  day: positive,
  tick: nat.max(night),
  kind: z.enum(['sale', 'wage', 'purchase', 'upgrade', 'loss']),
  delta: z.int(),
  cost: nat,
  actor,
  playerZone: z.string(),
  detail: z.string(),
})
const opened = z.strictObject({ id, start: nat, until: positive, sold: nat })
const bed = z.enum(['empty', 'planted', 'watered', 'mature'])
const bun = z.enum(['light', 'generous'])
const recipe = z.strictObject({
  method: bun,
  station: z.literal('Oven'),
  duration: positive,
  yield: positive,
  scallion: positive,
  flour: positive,
  flavor: z.string(),
  folds: z.tuple([z.literal('left'), z.literal('right')]),
})
const record = z.strictObject({
  day: positive,
  tick: nat.max(night),
  x: z.number(),
  y: z.number(),
  next: positive,
  panel: z.enum([
    '',
    'intro',
    'ask',
    'inspect',
    'counter',
    'plan',
    'journal',
    'home',
    'shared',
    'garden',
    'trial',
    'supplier',
  ]),
  beds: z.tuple([bed, bed]),
  recipes: z.array(recipe).max(2),
  trial: z.strictObject({ method: bun, stage: nat.max(3) }).nullable(),
  stock: z.strictObject({ kit: nat, tea: nat, coffee: nat, flour: nat, seed: nat, scallion: nat }),
  cups: z.strictObject({ tea: nat, coffee: nat }),
  cash: nat,
  ledger: z.array(entry),
  jobs: z.array(job),
  lots: z.array(lot),
  tickets: z.array(ticket),
  service: opened.nullable(),
  household: z.strictObject({ usual: nat }),
  successful: nat,
  openedToday: z.boolean(),
  message: z.string(),
})

export type World = z.infer<typeof record>
export type Food = z.infer<typeof food>
export type Drink = z.infer<typeof drink>
export type Actor = z.infer<typeof actor>
export type Ticket = z.infer<typeof ticket>
export type Entry = z.infer<typeof entry>
export type Job = z.infer<typeof job>
export type Lot = z.infer<typeof lot>
export type Hold = z.infer<typeof hold>

export function newGame(): World {
  return {
    day: 1,
    tick: 0,
    x: 400,
    y: 330,
    next: 1,
    panel: 'intro',
    beds: ['mature', 'empty'],
    recipes: [],
    trial: null,
    stock: { kit: 1, tea: 2, coffee: 0, flour: 1, seed: 1, scallion: 0 },
    cups: { tea: 0, coffee: 0 },
    cash: 12,
    ledger: [],
    jobs: [],
    lots: [],
    tickets: [],
    service: null,
    household: { usual: 0 },
    successful: 0,
    openedToday: false,
    message: '',
  }
}
export const isDrink = (m: Job['method']): m is Drink => m === 'tea' || m === 'coffee'

function valid(w: World) {
  if (!free(w.x, w.y)) return false
  if ((w.panel === 'trial') !== !!w.trial) return false
  if (new Set(w.recipes.map((r) => r.method)).size !== w.recipes.length) return false
  if (
    w.recipes.some(
      (r) =>
        r.scallion !== filling[r.method].amount ||
        r.flour !== 1 ||
        r.duration !== methods[r.method].duration ||
        r.yield !== methods[r.method].yield ||
        r.flavor !== filling[r.method].flavor,
    )
  )
    return false
  const ids = [...w.lots, ...w.jobs, ...w.tickets, ...(w.service ? [w.service] : [])].map(
    (o) => o.id,
  )
  if (
    new Set(ids).size !== ids.length ||
    ids.some((i) => !/^\w+\d+$/.test(i) || Number(i.slice(1)) >= w.next)
  )
    return false
  if (new Set(w.ledger.map((e) => e.key)).size !== w.ledger.length) return false
  if (w.tickets.length && !w.service) return false
  if (
    w.service &&
    (w.tick < w.service.start || w.service.until <= w.tick || w.service.until > night)
  )
    return false
  const held = new Map<string, number>()
  for (const t of w.tickets) {
    if ((!t.drink && !t.food) || !!t.food !== !!t.qty) return false
    if (t.holds.reduce((n, h) => n + h.qty, 0) !== (t.actor ? t.qty : 0)) return false
    for (const h of t.holds) {
      if (!w.lots.some((l) => l.id === h.lot && l.method === t.food)) return false
      held.set(h.lot, (held.get(h.lot) ?? 0) + h.qty)
    }
    if ((t.packed && !t.actor) || (t.cup !== 'none') !== !!(t.drink && t.actor)) return false
    if (t.cup === 'brewing' && !w.jobs.some((j) => j.link === t.id && j.method === t.drink))
      return false
    if (w.ledger.some((e) => e.key === 'sale/' + t.id)) return false
  }
  if (
    w.lots.some(
      (l) => (held.get(l.id) ?? 0) > l.qty || l.qty > methods[l.method].yield || l.born > w.day,
    )
  )
    return false
  if (new Set(w.jobs.map((j) => methods[j.method].station)).size !== w.jobs.length) return false
  return w.jobs.every(
    (j) =>
      j.ready > w.tick &&
      (!j.link ||
        w.tickets.some((t) => t.id === j.link && t.drink === j.method && t.cup === 'brewing')),
  )
}
export const worldSchema = record.refine(valid, 'Inconsistent courtyard state')
