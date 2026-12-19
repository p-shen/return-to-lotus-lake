import { z } from 'zod'
import { minute, night, cookEnd, shelfCost, supplies } from '../content'
import { calendar } from './calendar'
import { shopOpen } from './townLife'
import { fixtures, missing, installed } from './equipment'
import { boatSite, boatEnd, nearby } from './map'
import { improve, buy } from './economy'
import { market, prices, stockName } from './cart'
import { spendable } from './purchase'
import type { World } from './model'

export const shopIds = ['joinery', 'noodleHouse', 'roastery'] as const
export type Shop = (typeof shopIds)[number]
export const projects = {
  ...fixtures,
  shelf: {
    name: 'Extra preparation shelf',
    price: shelfCost,
    benefit: 'Hold one more batch at the counter.',
  },
}
export type Project = keyof typeof projects
export const workFor: Record<Project, Shop> = {
  shelf: 'joinery',
  canopy: 'joinery',
  pantry: 'joinery',
  irrigation: 'joinery',
  glasshouse: 'joinery',
  secondOven: 'noodleHouse',
  roaster: 'roastery',
  press: 'roastery',
}
export const projectKeys = Object.keys(projects) as Project[]
const visit = z.strictObject({
  day: z.int().positive(),
  choice: z.union([z.literal(0), z.literal(1)]),
  count: z.int().positive(),
})
export const laneSchema = z
  .strictObject({
    visits: z.partialRecord(z.enum(shopIds), visit).default({}),
    order: z.enum(projectKeys).nullable().default(null),
    merchant: visit.nullable().default(null),
    call: visit.nullable().default(null),
  })
  .prefault({})
export const duration = { joinery: 10, noodleHouse: 15, roastery: 10 }
export const fittingMinutes = 15
export const built = (w: World, key: Project) => (key === 'shelf' ? w.shelf : installed(w, key))
export function projectProblem(w: World, key: Project) {
  if (built(w, key)) return 'Installed'
  if (w.town?.lane.order === key) return 'Paid · ready tomorrow'
  if (w.service) return 'Fit improvements between services.'
  if (w.tick >= night) return 'Come back tomorrow.'
  if (key === 'shelf')
    return spendable(w) < shelfCost ? 'Save ' + (shelfCost - spendable(w)) + ' more coins.' : ''
  return missing(w, key)
}
export function cargo(w: World) {
  const season = calendar(w).season
  const item = (
    { summer: 'seeds', autumn: 'preserves', winter: 'roots', spring: 'beans' } as const
  )[season]
  const regular = w.town?.lane.visits.roastery
  const staple = regular ? (regular.choice === 0 ? 'tea' : 'coffee') : 'noodleKit'
  return [
    { item, name: stockName(item), price: prices[item], have: w.town?.cart[item] ?? 0 },
    {
      item: staple,
      name: supplies[staple].name,
      price: supplies[staple].price,
      have: w.stock[staple],
    },
  ] as const
}
export function visitProblem(w: World, shop: Shop) {
  const end = w.tick + duration[shop] * minute
  if (w.town?.lane.visits[shop]?.day === w.day) return 'Come back tomorrow.'
  if (end > night) return 'Too late tonight. Come by in the morning.'
  if (w.service && (!w.shift || w.shift.until < end || w.tickets.some((t) => t.actor === 'player')))
    return 'Cover the whole visit or finish service first.'
  return ''
}
export type LaneAction =
  | { type: 'sitDown'; shop: Shop; choice: 0 | 1 }
  | { type: 'install'; key: Project; when: 'together' | 'tomorrow' }
  | { type: 'introduction' }
  | { type: 'boatOrder'; choice: 0 | 1 }
  | { type: 'signal'; choice: 0 | 1 }
type Wait = (w: World, until: number) => World
function remember(w: World, choice: 0 | 1, count = 0) {
  return { day: w.day, choice, count: count + 1 }
}

export function shopVisit(w: World, a: LaneAction, wait: Wait): World {
  const t = w.town
  const here = nearby(w)?.id
  if (!t || !here || w.panel !== here || !shopOpen(w, here)) return w
  const lane = t.lane
  if (a.type === 'sitDown') {
    const shop = a.shop
    if (here !== shop || visitProblem(w, shop)) return w
    const after = wait({ ...w, panel: '' }, w.tick + duration[shop] * minute)
    const visits = { ...lane.visits, [shop]: remember(w, a.choice, lane.visits[shop]?.count) }
    return { ...after, panel: shop, town: { ...after.town!, lane: { ...lane, visits } } }
  }
  if (a.type === 'signal') {
    if (here !== boatSite(w) || w.tick >= boatEnd || lane.call?.day === w.day) return w
    return {
      ...w,
      town: { ...t, lane: { ...lane, call: remember(w, a.choice, lane.call?.count) } },
    }
  }
  if (a.type === 'boatOrder') {
    if (here !== boatSite(w) || w.tick >= boatEnd || lane.merchant?.day === w.day) return w
    const { item } = cargo(w)[a.choice]
    const paid =
      item === 'tea' || item === 'coffee' || item === 'noodleKit'
        ? buy(w, item, 1)
        : market(w, { type: 'market', item })
    if (paid === w) return w
    return {
      ...paid,
      town: {
        ...paid.town!,
        lane: { ...lane, merchant: remember(w, a.choice, lane.merchant?.count) },
      },
    }
  }
  if (a.type === 'introduction') {
    const meal = lane.visits.noodleHouse
    if (here !== 'noodleHouse' || !meal || w.service || t.cook.hired || w.tick >= cookEnd) return w
    return {
      ...w,
      panel: 'cook',
      town: {
        ...t,
        cook: { ...t.cook, hired: true, learned: [meal.choice === 0 ? 'tuanzi' : 'pan'] },
      },
    }
  }
  const { key, when } = a
  const host = workFor[key]
  if (here !== host || !lane.visits[host] || projectProblem(w, key)) return w
  const tomorrow = when === 'tomorrow'
  const end = w.tick + fittingMinutes * minute
  if (tomorrow ? !!lane.order : end > night) return w
  const paid = improve(w, key === 'shelf' ? undefined : key, tomorrow)
  if (paid === w || tomorrow) return paid
  const next = wait({ ...paid, panel: '' }, end)
  return { ...next, panel: host, message: projects[key].name + ' fitted together.' }
}
export function finishOrder(w: World): World {
  const t = w.town,
    key = t?.lane.order
  if (!t || !key) return w
  return {
    ...w,
    shelf: w.shelf || key === 'shelf',
    message:
      projects[key].name +
      ' is ready. The key is back under the pot.' +
      (t.standing && w.message !== 'A fresh morning at the lake.' ? ' ' + w.message : ''),
    town: {
      ...t,
      improvements: key === 'shelf' ? t.improvements : [...t.improvements, key],
      lane: { ...t.lane, order: null },
    },
  }
}
export function laneValid(w: World) {
  const t = w.town
  if (!t) return true
  const { order, visits, merchant } = t.lane
  for (const past of [...Object.values(visits), merchant, t.lane.call])
    if (past && (past.day > w.day || past.day < t.since + past.count - 1)) return false
  if (!order) return true
  if (built(w, order) || !visits[workFor[order]]) return false
  if (order === 'press' && !(installed(w, 'roaster') && installed(w, 'glasshouse'))) return false
  return w.ledger.some(
    (e) =>
      e.day === w.day &&
      e.kind === 'upgrade' &&
      e.key.startsWith(order + '/') &&
      e.playerZone === workFor[order],
  )
}
