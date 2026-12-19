import { capacity, slots, seats } from './equipment'
import { townState } from './townState'
import { consistent } from './integrity'
import { z } from 'zod'
import {
  isDrink,
  methods,
  night,
  filling,
  specialties,
  openingCash,
  summaryDays,
  drinks,
  teas,
  coffees,
  emptyCups,
} from '../content'
import { gateKeys } from './streets'
import { free } from './map'

export const nat = z.int().nonnegative()
const positive = nat.positive()
const id = z.string().min(1).max(64)
const actor = z.enum(['player', 'helper'])
const food = z.enum(['tuanzi', 'light', 'generous', ...specialties])
const drink = z.enum(drinks)
const cupCounts = {
  tea: nat,
  coffee: nat,
  yellowTea: nat.default(0),
  herbTea: nat.default(0),
  dawnRoast: nat.default(0),
  deepRoast: nat.default(0),
  espresso: nat.default(0),
}
const method = z.enum([...food.options, ...drink.options])
const hold = z.strictObject({ lot: id, qty: positive })
const lot = z.strictObject({
  id,
  method: food,
  pan: z.literal(true).optional(),
  cart: z.literal(true).optional(),
  qty: positive,
  born: positive,
  cost: nat,
})
const job = z.strictObject({
  id,
  method,
  commission: z.boolean().optional(),
  pan: z.literal(true).optional(),
  cart: z.literal(true).optional(),
  ready: positive,
  link: id.nullable(),
  cost: nat,
})
const ticket = z.strictObject({
  id,
  guest: z.string(),
  actor: actor.nullable(),
  food: food.nullable(),
  qty: nat,
  price: nat,
  drink: drink.nullable(),
  drinkPrice: nat,
  panFried: positive.optional(),
  holds: z.array(hold),
  packed: z.boolean(),
  dine: z.boolean(),
  preorder: z.boolean(),
  arrived: nat,
  cup: z.enum(['none', 'reserved', 'brewing', 'ready']),
})
const entry = z.strictObject({
  key: id,
  day: positive,
  tick: nat.max(night),
  kind: z.enum(['sale', 'wage', 'purchase', 'upgrade', 'loss']),
  delta: z.int(),
  cost: nat,
  actor: z.enum(['player', 'helper', 'cook']),
  playerZone: z.string(),
  detail: z.string(),
})
const period = z.enum(['morning', 'afternoon'])
const opened = z.strictObject({ id, start: nat, until: positive, sold: nat })
const boardLine = z.strictObject({ price: z.int().min(-1).max(1), limit: nat.max(99) })
const board = z.strictObject({
  tuanzi: boardLine,
  bun: boardLine,
  special: boardLine.default({ price: 0, limit: 99 }),
  tea: boardLine,
  coffee: boardLine,
})
const counts = z.strictObject({
  tuanzi: nat,
  bun: nat,
  special: nat.default(0),
  tea: nat,
  coffee: nat,
})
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
const summary = z.strictObject({
  day: positive,
  sales: nat,
  inputs: nat,
  wages: nat,
  purchases: nat,
  improvements: nat,
  loss: nat,
  cashChange: z.int(),
  operating: z.int(),
  closing: nat,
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
    'terrace',
    'visit',
    'stories',
    'tale',
    'counter',
    'plan',
    'journal',
    'recipes',
    'guide',
    'inventory',
    'character',
    'home',
    'shared',
    'garden',
    'trial',
    'specialties',
    'improve',
    'workshop',
    'company',
    'family',
    'table',
    'cook',
    'supplier',
    'staff',
    'seeds',
    'supper',
    'stool',
    'meal',
    'linger',
    'joinery',
    'noodleHouse',
    'roastery',
    'quay',
    'bindery',
    'allotment',
    'landing',
    'bridge',
    'bank',
    'shore',
    'camphor',
    'pavilion',
    'loom',
    'kiln',
    'teaIsle',
    'nets',
    'cottage',
    'bamboo',
    'hill',
    'school',
    'tailor',
    'brewer',
    'discovery',
    'binderHome',
    'boatHome',
    'gallery',
    'screen',
    'northFerry',
    'southFerry',
  ]),
  town: townState.nullable(),
  beds: z.tuple([bed, bed]),
  recipes: z.array(recipe).max(2),
  trial: z.strictObject({ method: bun, stage: nat.max(3) }).nullable(),
  stock: z.strictObject({
    kit: nat,
    ...cupCounts,
    flour: nat,
    seed: nat,
    scallion: nat,
    noodleKit: nat.default(0),
  }),
  cups: z.strictObject(cupCounts),
  cash: nat,
  ledger: z.array(entry),
  shelf: z.boolean(),
  commission: z.enum(['none', 'accepted', 'cooking', 'ready', 'paid']),
  history: z.array(summary).max(summaryDays),
  jobs: z.array(job),
  lots: z.array(lot),
  tickets: z.array(ticket),
  service: opened.nullable(),
  helper: z.strictObject({
    hired: z.boolean(),
    tea: z.boolean(),
    coffee: z.boolean(),
    yellowTea: z.boolean().default(false),
    herbTea: z.boolean().default(false),
    dawnRoast: z.boolean().default(false),
    deepRoast: z.boolean().default(false),
    espresso: z.boolean().default(false),
  }),
  shift: z
    .strictObject({ id, start: nat, until: positive, wage: positive, nextAt: nat })
    .nullable(),
  awayReceipt: entry.nullable(),
  story: z.strictObject({
    breakfast: actor.nullable(),
    lotus: z.strictObject({ choice: z.enum(['quiet', 'talk']), day: positive }).nullable(),
    meal: z.strictObject({ day: positive, breakfast: actor.nullable() }).nullable(),
  }),
  household: z.strictObject({ usual: nat, request: z.boolean(), visited: z.boolean() }),
  preorder: z.strictObject({ day: positive, holds: z.array(hold), price: positive }).nullable(),
  plan: z.strictObject({
    coverage: z.enum(['self', 'full', 'hour']),
    period,
    duration: nat.min(60).max(240),
    bun,
    tea: z.enum(teas).default('tea'),
    coffee: z.enum(coffees).default('coffee'),
    special: z.enum(specialties).default('youtiao'),
    board,
  }),
  sold: counts,
  anchors: z.strictObject({ morning: nat.nullable(), afternoon: nat.nullable() }),
  seats: z.array(z.strictObject({ guest: z.string(), seat: nat.max(3), at: nat })).max(4),
  visits: z.array(z.strictObject({ name: z.string(), at: nat, reason: z.string() })),
  successful: nat,
  openedToday: z.boolean(),
  message: z.string(),
})

export type Summary = z.infer<typeof summary>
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
    town: null,
    beds: ['mature', 'empty'],
    recipes: [],
    trial: null,
    stock: { kit: 1, ...emptyCups(), tea: 2, flour: 1, seed: 1, scallion: 0, noodleKit: 0 },
    cups: emptyCups(),
    cash: openingCash,
    ledger: [],
    shelf: false,
    commission: 'none',
    history: [],
    jobs: [],
    lots: [],
    tickets: [],
    service: null,
    helper: {
      hired: false,
      tea: false,
      coffee: false,
      yellowTea: false,
      herbTea: false,
      dawnRoast: false,
      deepRoast: false,
      espresso: false,
    },
    shift: null,
    awayReceipt: null,
    story: { breakfast: null, lotus: null, meal: null },
    household: { usual: 0, request: false, visited: false },
    preorder: null,
    plan: {
      coverage: 'self',
      period: 'morning',
      duration: 60,
      bun: 'light',
      tea: 'tea',
      coffee: 'coffee',
      special: 'youtiao',
      board: {
        tuanzi: { price: 0, limit: 99 },
        bun: { price: 0, limit: 99 },
        special: { price: 0, limit: 99 },
        tea: { price: 0, limit: 99 },
        coffee: { price: 0, limit: 99 },
      },
    },
    sold: { tuanzi: 0, bun: 0, special: 0, tea: 0, coffee: 0 },
    anchors: { morning: null, afternoon: null },
    seats: [],
    visits: [],
    successful: 0,
    openedToday: false,
    message: '',
  }
}

function valid(w: World) {
  if (!free(w.x, w.y, gateKeys(w)) || !consistent(w)) return false
  const { lotus, meal } = w.story
  if (lotus && lotus.day > w.day) return false
  if (
    meal &&
    (!lotus ||
      !w.awayReceipt ||
      meal.day < lotus.day ||
      meal.day < w.awayReceipt.day ||
      meal.day > w.day)
  )
    return false
  if (w.panel === 'seeds' && !lotus) return false
  if (['supper', 'stool'].includes(w.panel) && (!lotus || !w.awayReceipt || !!meal || !!w.service))
    return false
  if (['meal', 'linger'].includes(w.panel) && meal?.day !== w.day) return false
  if (
    w.jobs.some((j) => j.commission && j.method !== 'tuanzi') ||
    w.jobs.some((j) => j.commission) !== (w.commission === 'cooking')
  )
    return false
  if (
    w.lots.length +
      w.jobs.filter((j) => !isDrink(j.method)).length +
      Number(w.commission === 'ready') >
    capacity(w)
  )
    return false
  if (w.lots.some((l) => l.born + 1 < w.day)) return false
  if (
    w.shift &&
    (!w.helper.hired ||
      !w.service ||
      w.shift.wage > w.cash ||
      w.shift.start > w.tick ||
      w.shift.until <= w.tick ||
      w.shift.until > w.service.until ||
      w.ledger.some((e) => e.key === 'wage/' + w.shift?.id))
  )
    return false
  if (!w.helper.hired && (drinks.some((d) => w.helper[d]) || w.plan.coverage !== 'self'))
    return false
  if (w.tickets.some((t) => t.actor === 'helper' && !w.shift)) return false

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
  if (new Set(ids).size !== ids.length) return false
  if (new Set(w.ledger.map((e) => e.key)).size !== w.ledger.length) return false
  if (w.tickets.length && !w.service) return false
  if (
    w.service &&
    (w.tick < w.service.start || w.service.until <= w.tick || w.service.until > night)
  )
    return false
  const held = new Map<string, number>()
  if (
    w.seats.length + w.tickets.filter((t) => t.dine).length > seats(w) ||
    new Set(w.seats.map((s) => s.seat)).size !== w.seats.length ||
    w.seats.some((s) => s.at > w.tick)
  )
    return false
  if (w.preorder) {
    if (
      w.preorder.day < w.day ||
      w.preorder.day > w.day + 1 ||
      w.preorder.holds.reduce((n, h) => n + h.qty, 0) !== 3
    )
      return false
    for (const h of w.preorder.holds) {
      if (
        !w.lots.some(
          (l) => l.id === h.lot && l.method === 'tuanzi' && l.born + 1 >= w.preorder!.day,
        )
      )
        return false
      held.set(h.lot, (held.get(h.lot) ?? 0) + h.qty)
    }
  }
  for (const t of w.tickets) {
    if (t.preorder && (t.qty !== 3 || t.food !== 'tuanzi')) return false
    if (new Set(t.holds.map((h) => h.lot)).size !== t.holds.length) return false
    if ((!t.drink && !t.food) || !!t.food !== !!t.qty) return false
    if (t.holds.reduce((n, h) => n + h.qty, 0) !== (t.actor || t.preorder ? t.qty : 0)) return false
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
  if (
    [...w.jobs, ...w.lots].some((item) => item.pan && item.method !== 'tuanzi') ||
    w.jobs.some((j) => (j.pan || j.cart) && j.commission)
  )
    return false
  if (w.jobs.some((j) => slots(w, j.method, j.pan) < 0)) return false
  return w.jobs.every(
    (j) =>
      j.ready > w.tick &&
      (!j.link ||
        w.tickets.some((t) => t.id === j.link && t.drink === j.method && t.cup === 'brewing')),
  )
}
export const worldSchema = record.refine(valid, 'Inconsistent courtyard state')
