import {
  afternoonEnd,
  wage,
  isTea,
  isDrink,
  isCraftDrink,
  isBake,
  townBakes,
  afternoonStart,
  morningStart,
  morningEnd,
  methods,
  minute,
  type Bun,
  type Special,
} from '../content'
import { type World, type Ticket, type Drink, type Food } from './model'
import { allot, amount, freePortions } from './production'

import { seats, installed } from './equipment'
import { calendar } from './calendar'
import { recorded, items, itemFor, product, type Item } from './menu'

export type Period = World['plan']['period']
export { items, itemFor, product, type Item }
export const priceOf = (w: World, m: Food | Drink) =>
  methods[m].price + w.plan.board[itemFor(m)].price
export type PlanAction =
  | { type: 'period'; period: Period }
  | { type: 'duration'; minutes: number }
  | { type: 'bun'; method: Bun }
  | { type: 'special'; method: Special }
  | { type: 'drink'; method: Drink }
  | { type: 'menu'; item: Item; price?: number; limit?: number }
export function configure(w: World, a: PlanAction): World {
  if (w.service) return w
  const plan = { ...w.plan }
  switch (a.type) {
    case 'period':
      plan.period = a.period
      break
    case 'duration':
      if (![60, 120, 180].includes(a.minutes)) return w
      plan.duration = a.minutes
      break
    case 'bun':
      if (!w.recipes.some((r) => r.method === a.method)) return w
      plan.bun = a.method
      break
    case 'drink':
      if (!recorded(w, a.method)) return w
      if (isTea(a.method)) plan.tea = a.method
      else plan.coffee = a.method
      break
    case 'special':
      if (!w.town?.learned.includes(a.method)) return w
      plan.special = a.method
      break
    case 'menu': {
      if (!items(w).includes(a.item)) return w
      const line = plan.board[a.item]
      const limit = a.limit ?? line.limit,
        price = a.price ?? line.price
      if (!Number.isInteger(limit) || limit < 0 || limit > 99 || ![-1, 0, 1].includes(price))
        return w
      plan.board = { ...plan.board, [a.item]: { limit, price } }
    }
  }
  return { ...w, plan }
}
export const stockFor = (w: World, m: Food | Drink) =>
  isDrink(m) ? w.stock[m] + w.cups[m] : freePortions(w, m)
export function covered(w: World, m: Food | Drink) {
  const working = w.service ? !!w.shift : w.plan.coverage !== 'self'
  return !working || !isDrink(m) || w.helper[m]
}
export function available(w: World, m: Food | Drink) {
  if (!covered(w, m)) return 0
  const item = itemFor(m)
  if (product(w, item) !== m) return 0
  const limit = w.plan.board[item].limit - w.sold[item]
  let left = stockFor(w, m)
  let room = limit
  for (const t of w.tickets) {
    if (t.preorder) continue
    const units = t.food === m ? t.qty : Number(t.drink === m)
    room -= units
    if (!t.actor) left -= units
  }
  return Math.max(0, Math.min(room, left))
}

export type Visit = {
  name: string
  offset: number
  qty?: number
  holidayGuest?: boolean
  food?: [Food, number][]
  drink?: [Drink, number][]
  dine?: boolean
}
const visits: Record<Period, Visit[]> = {
  morning: [
    { name: 'Household', offset: 5, food: [['tuanzi', 6]], drink: [['tea', 3]] },
    {
      name: 'Walker',
      offset: 20,
      food: [
        ['light', 6],
        ['tuanzi', 6],
      ],
      dine: true,
    },
    {
      name: 'Neighbor',
      offset: 35,
      food: [
        ['tuanzi', 7],
        ['generous', 7],
      ],
      dine: true,
    },
    {
      name: 'Commuter',
      offset: 50,
      drink: [
        ['coffee', 4],
        ['tea', 3],
      ],
    },
  ],
  afternoon: [
    { name: 'Visitor', offset: 10, food: [['generous', 7]], drink: [['tea', 4]], dine: true },
    { name: 'Diner', offset: 30, drink: [['coffee', 5]], dine: true },
    { name: 'Walker', offset: 45, food: [['light', 5]], dine: true },
  ],
}
const pastries: [Food, number][] = townBakes.map((m) => [m, 7])
const canalVisits: Record<Period, Visit[]> = {
  morning: [
    {
      name: 'Market porter',
      offset: 75,
      food: [
        ['light', 6],
        ['youtiao', 4],
      ],
      drink: [['tea', 4]],
      dine: true,
    },
    {
      name: 'Late breakfast',
      offset: 103,
      food: [
        ['noodles', 8],
        ['tuanzi', 6],
      ],
      dine: true,
    },
    { name: 'Reading group', offset: 135, drink: [['tea', 4]], dine: true },
    {
      name: 'Boat crew',
      offset: 161,
      qty: 2,
      food: [
        ['tuanzi', 6],
        ['youtiao', 5],
      ],
    },
    { name: 'Ferry household', offset: 12, qty: 2, food: [['youtiao', 4]] },
    {
      name: 'Net mender',
      offset: 27,
      food: [
        ['noodles', 7],
        ['youtiao', 4],
      ],
      dine: true,
    },
    {
      name: 'Early shift',
      offset: 42,
      food: [
        ['noodles', 8],
        ['youtiao', 5],
      ],
      dine: true,
    },
  ],
  afternoon: [
    { name: 'Chess partners', offset: 72, food: pastries, drink: [['tea', 4]], dine: true },
    {
      name: 'Music teacher',
      offset: 97,
      food: [
        ['light', 6],
        ['generous', 6],
      ],
      drink: [['coffee', 5]],
      dine: true,
    },
    { name: 'Ferry clerk', offset: 134, food: pastries, drink: [['coffee', 6]], dine: true },
    { name: 'Last boat', offset: 162, drink: [['tea', 4]] },
    { name: 'Calligrapher', offset: 14, drink: [['tea', 5]], dine: true },
    { name: 'Tea reader', offset: 49, drink: [['tea', 4]], dine: true },
    { name: 'Book club', offset: 6, food: pastries, dine: true },
    { name: 'Potter', offset: 36, food: pastries, dine: true },
    {
      name: 'Ferry passenger',
      offset: 20,
      food: [
        ['noodles', 7],
        ['youtiao', 4],
      ],
      dine: true,
    },
  ],
}
const alongCanal = (period: Period) =>
  [...visits[period], ...canalVisits[period]].sort((a, b) => a.offset - b.offset)
const expanded = { morning: alongCanal('morning'), afternoon: alongCanal('afternoon') }
const shelter: Visit = { name: 'Sheltering traveler', offset: 32, drink: [['tea', 4]], dine: true }
const sheltered = [...expanded.morning, shelter].sort((a, b) => a.offset - b.offset)
const visitors: Visit[] = [
  'Lantern painter',
  'Basket maker',
  'Ferry pilot',
  'Musician',
  'Flower seller',
  'Teacher',
].map((name, i) => ({
  name,
  offset: [4, 8, 12, 16, 21, 25][i],
  food: [['tuanzi', 6]],
  dine: true,
}))
const holiday = [...expanded.afternoon, ...visitors].sort((a, b) => a.offset - b.offset)
// A jar is a counter pickup. Visits use the same anchored window as the café.
const parcel: Visit = { name: 'Homebound passenger', offset: 18, food: [['pearJar', 4]] }
const holidayParcel: Visit = { name: 'Holiday guest', offset: 39, food: [['pearJar', 5]] }
const withParcel = [...expanded.afternoon, parcel].sort((a, b) => a.offset - b.offset)
const holidayParcels = [...holiday, parcel, holidayParcel].sort((a, b) => a.offset - b.offset)

export function guestReturns(w: World) {
  return w.household.visited && w.plan.period === 'morning' && calendar(w).festival
}
function pattern(w: World) {
  if (!w.town) return visits[w.plan.period]
  const { festival, rain } = calendar(w)
  const retail = w.plan.special === 'pearJar'
  const afternoon = festival
    ? retail
      ? holidayParcels
      : holiday
    : retail
      ? withParcel
      : expanded.afternoon
  const routine =
    w.plan.period === 'afternoon'
      ? afternoon
      : installed(w, 'canopy') && rain
        ? sheltered
        : expanded.morning
  const base = guestReturns(w)
    ? routine.map((v) => (v.name === 'Household' ? { ...v, holidayGuest: true } : v))
    : routine
  const { tea, coffee } = w.plan
  if (tea === 'tea' && coffee === 'coffee') return base
  const list = base.map((v): Visit => ({
    ...v,
    drink: v.drink?.map(([m, budget]) => [isTea(m) ? tea : coffee, budget]),
  }))
  if (w.plan.period === 'afternoon' && coffee !== 'coffee') {
    const time = coffee === 'dawnRoast' ? 3 : coffee === 'deepRoast' ? 40 : 26
    list.push({
      name:
        coffee === 'dawnRoast'
          ? 'Early reader'
          : coffee === 'deepRoast'
            ? 'Late reader'
            : 'Coffee regular',
      offset: time,
      drink: [[coffee, 6]],
      dine: true,
    })
    list.sort((a, b) => a.offset - b.offset)
  }
  return list
}

export const starts = (w: World) =>
  Math.max(w.tick, w.plan.period === 'morning' ? morningStart : afternoonStart)
export const ends = (w: World) => (w.plan.period === 'morning' ? morningEnd : afternoonEnd)
export const dueToday = (w: World) => w.preorder?.day === w.day && w.plan.period === 'morning'
export function schedule(w: World) {
  const anchor = w.anchors[w.plan.period] ?? starts(w)
  return pattern(w).map((v) => ({ ...v, at: anchor + minute * v.offset }))
}
export function forthcoming(w: World) {
  return schedule(w).filter((v) => v.at > w.tick && v.at < (w.service?.until ?? ends(w)))
}
export function openProblem(w: World) {
  if (w.service) return 'The shop is already open.'
  if (w.plan.coverage !== 'self' && (!w.helper.hired || w.cash < wage))
    return 'Choose solo service or set aside ' + wage + ' coins for help.'
  if (starts(w) + w.plan.duration * minute > ends(w)) return 'Choose an earlier or shorter service.'
  if (!forthcoming(w).length) return 'Everyone has visited this window. Try another period.'
  if (!dueToday(w) && !items(w).some((item) => available(w, product(w, item))))
    return 'Choose an item with stock before opening.'
  return ''
}
export function reserveGuest(w: World): World {
  if (!w.household.request || w.preorder || w.service) return w
  const holds = allot(w, 'tuanzi', 3, true)
  if (amount(holds) !== 3) return w
  return {
    ...w,
    preorder: { day: w.day + 1, price: 6, holds },
    household: { ...w.household, request: false },
    message: 'Three tuanzi promised for tomorrow. Open in the morning for pickup.',
  }
}

export function nextVisit(w: World): World {
  if (!w.service) return w
  const elapsed = w.tick - w.anchors[w.plan.period]!
  if (elapsed % minute) return w
  const v = pattern(w).find((v) => v.offset * minute === elapsed)
  if (!v) return w
  return quoteVisit(w, v)
}

// The planning sheet and the live counter use exactly the same preferences and budgets.
export function preference(v: Visit) {
  function choices(list: [Food | Drink, number][] = []) {
    return list
      .map(([m, budget]) => {
        const name =
          m === 'pearJar' || isBake(m) || isCraftDrink(m)
            ? methods[m].name.toLowerCase()
            : m === 'light'
              ? 'a mild bun'
              : m === 'generous'
                ? 'a generous bun'
                : m === 'tuanzi'
                  ? 'one tuanzi'
                  : m === 'noodles'
                    ? 'rice noodles'
                    : m
        return (v.qty ? v.qty + ' × ' : '') + name + ' up to ' + budget + (v.qty ? ' each' : '')
      })
      .join(' or ')
  }
  if (v.name === 'Household')
    return (
      (v.holidayGuest
        ? 'three tuanzi for a holiday guest, or two as usual, up to '
        : 'two tuanzi up to ') +
      v.food![0][1] +
      ' each, plus optional ' +
      choices(v.drink)
    )
  return [choices(v.food), choices(v.drink)].filter(Boolean).join(' and ')
}

export function quoteVisit(w: World, v: Visit): World {
  const regular = v.name === 'Household'
  const pickup = regular && dueToday(w) ? w.preorder : null
  const qty = regular ? (v.holidayGuest && available(w, 'tuanzi') >= 3 ? 3 : 2) : (v.qty ?? 1)
  const food = pickup
    ? 'tuanzi'
    : (v.food?.find(([m, budget]) => priceOf(w, m) <= budget && available(w, m) >= qty)?.[0] ??
      null)
  const drink = pickup
    ? null
    : (v.drink?.find(([m, budget]) => priceOf(w, m) <= budget && available(w, m) > 0)?.[0] ?? null)
  const missed = regular ? !food : !food && !drink
  const dine = !!v.dine && w.seats.length + w.tickets.filter((t) => t.dine).length < seats(w)
  const reason = missed
    ? 'Passed · wanted ' + preference(v)
    : dine
      ? 'Courtyard'
      : v.dine
        ? seats(w)
          ? 'Full · takeaway'
          : 'Rain · takeaway'
        : 'Takeaway'
  const history = [...w.visits, { name: v.name, at: w.tick, reason }]
  if (missed) return { ...w, visits: history, message: v.name + ' · ' + reason + '.' }
  const t: Ticket = {
    id: 't' + w.next,
    guest: v.name,
    actor: null,
    food,
    qty: pickup ? 3 : food ? qty : 0,
    price: pickup?.price ?? (food ? priceOf(w, food) : 0),
    drink,
    drinkPrice: drink ? priceOf(w, drink) : 0,
    holds: pickup?.holds ?? [],
    arrived: w.tick,
    dine,
    preorder: !!pickup,
    packed: false,
    cup: 'none',
  }
  return {
    ...w,
    next: w.next + 1,
    preorder: pickup ? null : w.preorder,
    tickets: [...w.tickets, t],
    visits: history,
    message: pickup
      ? '“Our guest is here. Thank you for saving all three.”'
      : v.name + ' is at the counter.',
  }
}
export function dailyTick(w: World): World {
  // Once a morning is anchored its household has exactly one visit, even if
  // the shutters go down and up again. A closed counter releases that hold.
  const missed =
    w.anchors.morning !== null &&
    !w.service &&
    w.tick >= w.anchors.morning + visits.morning[0].offset * minute
  if (w.preorder?.day === w.day && (missed || w.tick >= morningEnd))
    w = {
      ...w,
      visits: [
        ...w.visits,
        { name: 'Household', at: w.tick, reason: 'Pickup missed · shop closed' },
      ],
      preorder: null,
      message: 'Morning pickup missed. The three portions are free again.',
    }
  if (w.seats.some((s) => s.at + 22 * minute <= w.tick))
    w = { ...w, seats: w.seats.filter((s) => s.at + 22 * minute > w.tick) }
  return w
}
