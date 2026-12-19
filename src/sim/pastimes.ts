import { z } from 'zod'
import { minute } from '../content'
import type { World } from './model'
import { calendar, type Season } from './calendar'
import { nearby } from './map'
import { outdoors, streetPoint, type Address } from './streets'
import { roomHost } from './roomDetails'
import { shopOpen } from './townLife'
import { timeProblem } from './courts'
import { market, prices, stockName } from './cart'
import { purchase, spendable } from './purchase'
import { buy } from './economy'

const keys = [
  'fishing',
  'ducks',
  'browse',
  'tea',
  'music',
  'market',
  'books',
  'tasting',
  'festival',
  'binder',
  'wright',
  'gardenSeat',
  'outlook',
  'cove',
] as const
export type Pastime = (typeof keys)[number]
export const pastimesSchema = z
  .partialRecord(
    z.enum(keys),
    z.strictObject({
      home: z.boolean().optional(),
      day: z.int().positive(),
      count: z.int().positive(),
      choice: z.union([z.literal(0), z.literal(1)]),
    }),
  )
  .default({})
export type PastimeAction = { type: 'pastime'; id: Pastime; choice: 0 | 1 }
export const corners = [
  {
    id: 'gardenSeat',
    point: streetPoint(582, 247),
    name: 'The pocket garden',
    hint: 'A patch of flowers behind the cinema court.',
  },
  {
    id: 'outlook',
    point: streetPoint(995, 72),
    name: 'Wind bell lookout',
    hint: 'A bell rings on the high ground west of the kiln.',
  },
  {
    id: 'cove',
    point: streetPoint(565, 869),
    name: 'Reed cove',
    hint: 'Look for the white egret just east of the south ferry.',
  },
] as const
export function findCorner(w: World) {
  if (!w.town || w.town.room || w.town.courts.ride || !outdoors(w)) return
  return corners.find((p) => Math.hypot(w.x - p.point.x, w.y - p.point.y) < 44)
}

export function townGrowth(w: World) {
  const t = w.town
  const elapsed = t ? w.day - t.since : 0
  // A neighbor can open early after meeting the player. A quiet café can
  // also see the entire town mature by the start of the following year.
  return {
    market: elapsed >= 1 || !!t?.lane.merchant,
    books: elapsed >= 6 || !!t?.pastimes?.browse || !!t?.people.binder.visits,
    tea: elapsed >= 12 || !!t?.memories.teaIsle || !!t?.pastimes?.tea,
    music: elapsed >= 20 || !!t?.memories.hill || !!t?.pastimes?.music,
  }
}
export const marketMenu = {
  summer: ['Chilled lotus seeds', 'seeds'],
  autumn: ['Hot pear cake', 'preserves'],
  winter: ['Roasted lotus root', 'roots'],
  spring: ['Green bean cake', 'beans'],
} as const satisfies Record<Season, [string, string]>
const where: Partial<Record<Pastime, Address>> = {
  fishing: 'gallery',
  ducks: 'gallery',
  tea: 'teaIsle',
  tasting: 'brewer',
  browse: 'bindery',
  market: 'camphor',
  music: 'hill',
  books: 'binderHome',
  festival: 'bridge',
  binder: 'binderHome',
  wright: 'boatHome',
}
export const duration: Record<Pastime, number> = {
  fishing: 12,
  ducks: 5,
  tea: 10,
  tasting: 8,
  browse: 8,
  market: 3,
  music: 8,
  books: 5,
  festival: 12,
  binder: 8,
  wright: 8,
  gardenSeat: 4,
  outlook: 4,
  cove: 4,
}
export function availableHere(w: World, id: Pastime) {
  if (!w.town || !outdoors(w) || w.town.courts.ride) return false
  if (
    (id === 'market' && !townGrowth(w).market) ||
    (id === 'books' && !townGrowth(w).books) ||
    (id === 'festival' && !calendar(w).festival)
  )
    return false
  const spot = where[id]
  if (!spot) return w.panel === 'discovery' && findCorner(w)?.id === id
  return w.panel === spot && nearby(w)?.id === spot
}
export function menuPrice(w: World, id: Pastime, choice: 0 | 1) {
  if (id === 'market') return choice === 0 ? 1 : prices[marketMenu[calendar(w).season][1]]
  if (id === 'tea') return choice === 1 ? 1 : 0
  return 0
}
export function pastimeProblem(w: World, id: Pastime, choice: 0 | 1) {
  if (!availableHere(w, id)) return 'Visit this spot first.'
  if (w.town?.pastimes[id]?.day === w.day) return 'Come back tomorrow.'
  const site = where[id]
  if (site && !shopOpen(w, site)) return 'Closed for today.'
  if (spendable(w) < menuPrice(w, id, choice)) return 'Save a little more for this.'
  return timeProblem(w, duration[id] * minute)
}
export function rememberOuting(
  w: World,
  a: PastimeAction,
  wait: (w: World, end: number) => World,
): World {
  const { id, choice } = a
  if (
    !w.town ||
    !keys.includes(id) ||
    !(choice === 0 || choice === 1) ||
    pastimeProblem(w, id, choice)
  )
    return w
  const [snack, item] = marketMenu[calendar(w).season]
  const paid =
    id === 'market'
      ? choice === 0
        ? purchase(w, 1, snack)
        : market(w, { type: 'market', item })
      : id === 'tea' && choice === 1
        ? buy(w, 'tea', 1)
        : w
  if (menuPrice(w, id, choice) > 0 && paid === w) return w
  const company =
    id === 'binder' || id === 'wright'
      ? { home: !!roomHost(w, id === 'binder' ? 'binderHome' : 'boatHome') }
      : {}
  const pastimes = {
    ...w.town.pastimes,
    [id]: { ...company, day: w.day, count: (w.town.pastimes[id]?.count ?? 0) + 1, choice },
  }
  const after = wait({ ...paid, panel: '' }, w.tick + duration[id] * minute)
  return {
    ...after,
    panel: w.panel,
    town: { ...after.town!, pastimes },
    message:
      id === 'market' ? (choice ? stockName(item) + ' delivered.' : snack + ' · 1 coin') : '',
  }
}
export function pastimesValid(w: World) {
  const t = w.town
  return (
    !t ||
    Object.values(t.pastimes).every(
      (m) => m && m.day >= t.since && m.day <= w.day && m.count <= m.day - t.since + 1,
    )
  )
}
