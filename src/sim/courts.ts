import { z } from 'zod'
import type { World } from './model'
import { doorstep } from './streets'
import { shopOpen } from './townLife'
import { minute, night } from '../content'

const where = z.enum(['tailor', 'brewer', 'gallery', 'screen'])
const pier = z.enum(['northFerry', 'southFerry'])
const choice = z.union([z.literal(0), z.literal(1)])
const stop = z.strictObject({
  day: z.int().positive(),
  phase: z.int().min(0).max(2),
  choice,
  returning: z.boolean(),
  end: z.int().positive().max(night),
})
const travel = z.strictObject({
  day: z.int().positive(),
  from: pier,
  choice,
  started: z.int().nonnegative(),
  repeat: z.boolean(),
})
export const courtSchema = z
  .strictObject({
    tailor: stop.optional(),
    brewer: stop.optional(),
    gallery: stop.optional(),
    screen: stop.optional(),
    passage: travel.optional(),
    ride: travel.optional(),
  })
  .default({})
export type Court = z.infer<typeof where>
export type Pier = z.infer<typeof pier>
export function isCourt(id: string): id is Court {
  return where.options.some((o) => id === o)
}
export function isPier(id: string): id is Pier {
  return pier.options.some((o) => id === o)
}
export const opposite = (from: Pier) => (from === 'northFerry' ? 'southFerry' : 'northFerry')
export type CourtAction =
  { type: 'joinNeighbors'; where: Court; choice: 0 | 1 } | { type: 'board'; choice: 0 | 1 }
export const sailTicks = 3 * minute
export const supper = 720 * minute
export const meal = (tick: number) => (tick < 300 * minute ? 0 : tick < supper ? 1 : 2)
export const sitting = (id: Court, tick: number) =>
  id === 'gallery' ? meal(tick) : id === 'screen' && tick >= supper ? 1 : 0
export const duration = (id: Court) => (id === 'gallery' ? 15 : id === 'screen' ? 12 : 6)
export function joined(w: World, id: Court) {
  const last = w.town?.courts[id]
  return last?.day === w.day && (last.phase === sitting(id, w.tick) || last.end === w.tick)
}
export function timeProblem(w: World, ticks: number) {
  const end = w.tick + ticks
  if (end > night) return 'It’s late. Come back tomorrow.'
  if (w.service && (!w.shift || w.shift.until < end || w.tickets.some((t) => t.actor === 'player')))
    return 'Finish your orders and arrange cover for the whole visit, or come back after service.'
  return ''
}
export function neighborVisit(
  w: World,
  a: CourtAction,
  advance: (w: World, end: number) => World,
): World {
  const t = w.town
  if (!t || t.courts.ride || !choice.safeParse(a.choice).success) return w
  const c = t.courts
  if (a.type === 'board') {
    if (!isPier(w.panel) || timeProblem(w, sailTicks)) return w
    const ride = {
      from: w.panel,
      choice: a.choice,
      day: w.day,
      started: w.tick,
      repeat: c.passage?.choice === a.choice,
    }
    return { ...w, ...doorstep(w.panel), panel: '', town: { ...t, courts: { ...c, ride } } }
  }
  const id = a.where
  const ticks = duration(id) * minute
  const place = id === 'gallery' ? 'noodleHouse' : id
  if (w.panel !== place || !shopOpen(w, place) || joined(w, id) || timeProblem(w, ticks)) return w
  const visit = {
    end: w.tick + ticks,
    day: w.day,
    choice: a.choice,
    phase: sitting(id, w.tick),
    returning: c[id]?.choice === a.choice,
  }
  const later = advance({ ...w, panel: '' }, w.tick + ticks)
  return { ...later, panel: place, town: { ...later.town!, courts: { ...c, [id]: visit } } }
}
export function disembark(w: World): World {
  const town = w.town,
    ride = town?.courts.ride
  if (!town || !ride || w.tick < ride.started + sailTicks) return w
  const courts = { ...town.courts, passage: ride }
  delete courts.ride
  const panel = opposite(ride.from)
  return { ...w, ...doorstep(panel), panel, town: { ...town, courts } }
}
export function courtsValid(w: World) {
  if (!w.town) return true
  const { courts: c, since } = w.town
  for (const id of where.options) {
    const m = c[id]
    if (
      m &&
      (m.day < since ||
        m.day > w.day ||
        (m.day === w.day && m.end > w.tick) ||
        m.phase > sitting(id, m.day === w.day ? w.tick : night))
    )
      return false
  }
  if (
    c.passage &&
    (c.passage.day < since ||
      c.passage.day > w.day ||
      c.passage.started + sailTicks > (c.passage.day === w.day ? w.tick : night))
  )
    return false
  if (!c.ride) return true
  const { from, day, started } = c.ride,
    p = doorstep(from)
  return (
    !w.panel &&
    day === w.day &&
    w.x === p.x &&
    w.y === p.y &&
    started <= w.tick &&
    w.tick < started + sailTicks &&
    started + sailTicks <= night
  )
}
