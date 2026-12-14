import { z } from 'zod'
import { familyTable, minute, night } from '../content'
import { calendar, seasons } from './calendar'
import { stages } from './family'
import type { World } from './model'
import { residents, type Person } from './people'

export const shareMinutes = 35
const pot = z.enum(familyTable.pots)
const guest = z.enum(residents).nullable()
const childStage = z
  .int()
  .min(0)
  .max(stages.length - 1)
const choice = z.enum(['listen', 'stories'])
const invitation = z.strictObject({ pot, guest, bring: z.boolean() })
const seating = invitation.extend({
  day: z.int().positive(),
  servedAt: z
    .int()
    .min(shareMinutes * minute)
    .max(night)
    .optional(),
  partner: guest,
  child: childStage.nullable(),
  choice,
})
const plan = invitation.extend({ place: z.enum(['bridge', 'home']), joined: z.boolean() })
const table = z.strictObject({
  holidays: z.partialRecord(z.enum(seasons), seating),
  home: seating.nullable(),
  plan: plan.nullable(),
})
type Plan = z.infer<typeof plan>
export type TableMemory = z.infer<typeof seating>
export const tableSchema = table.default(() => ({ holidays: {}, home: null, plan: null }))
export type TableAction =
  | { type: 'joinTable' | 'contribute' }
  | { type: 'pot'; pot: z.infer<typeof pot> }
  | { type: 'invite'; who: Person | null }
  | { type: 'shareTable'; choice: z.infer<typeof choice> }

export const offerings = {
  summer: 'seeds',
  autumn: 'pears',
  winter: 'roots',
  spring: 'herbs',
} as const
const usual = { summer: 'grass carp', autumn: 'duck', winter: 'lamb', spring: 'goose' } as const
export function tableMemory(w: World, place: Plan['place']) {
  const t = w.town?.table
  return place === 'home' ? t?.home : t?.holidays[calendar(w).season]
}
export function attended(w: World, place: Plan['place']) {
  const last = tableMemory(w, place)
  if (!last) return false
  return place === 'home'
    ? last.day === w.day
    : calendar(w).year === calendar({ ...w, day: last.day }).year
}
export function seatsOpen(w: World, place: Plan['place']) {
  return (
    !!w.town &&
    (place === 'home' || calendar(w).festival) &&
    !attended(w, place) &&
    w.tick + minute * shareMinutes <= night
  )
}
export function partnerAtTable(w: World) {
  const b = w.town?.people.bond
  return b?.wedding ? b.who : null
}
export function mayInvite(w: World, who: Person) {
  return w.town?.people[who].visits === 3 && partnerAtTable(w) !== who
}

export function gather(
  w: World,
  a: TableAction | { type: 'panel' },
  advance: (w: World, end: number) => World,
): World {
  if (!w.town) return w
  const { table, land } = w.town
  const { season } = calendar(w)
  const crop = offerings[season]
  const prepare = (plan: Plan | null): World => ({
    ...w,
    panel: plan ? 'table' : '',
    town: { ...w.town!, table: { ...table, plan } },
  })
  if (
    a.type === 'joinTable' &&
    (w.panel === 'home' || w.panel === 'bridge') &&
    seatsOpen(w, w.panel)
  ) {
    return prepare({ place: w.panel, joined: false, guest: null, pot: usual[season], bring: false })
  }
  if (w.panel !== 'table' || !table.plan) return w
  if (a.type === 'panel') return prepare(null)
  const plan = table.plan
  if (plan.joined || !seatsOpen(w, plan.place)) return w
  if (a.type === 'pot') return prepare({ ...plan, pot: a.pot })
  if (a.type === 'invite' && (!a.who || mayInvite(w, a.who)))
    return prepare({ ...plan, guest: a.who })
  if (a.type === 'contribute' && land.basket[crop]) return prepare({ ...plan, bring: !plan.bring })
  if (a.type !== 'shareTable' || (plan.bring && !land.basket[crop])) return w
  const later = advance({ ...w, panel: '' }, w.tick + shareMinutes * minute)
  const meal: TableMemory = {
    day: w.day,
    servedAt: later.tick,
    pot: plan.pot,
    guest: plan.guest,
    bring: plan.bring,
    choice: a.choice,
    child: w.town.family.child?.stage ?? null,
    partner: partnerAtTable(w),
  }
  const town = later.town!
  const basket = { ...town.land.basket }
  if (plan.bring) basket[crop]--
  const saved =
    plan.place === 'home'
      ? { ...table, home: meal }
      : { ...table, holidays: { ...table.holidays, [season]: meal } }
  return {
    ...later,
    panel: 'table',
    town: {
      ...town,
      land: { ...town.land, basket },
      table: { ...saved, plan: { ...plan, joined: true } },
    },
  }
}

export function tableValid(w: World, site: string | undefined) {
  const t = w.town?.table
  if (!w.town || !t) return w.panel !== 'table'
  const { plan } = t
  if ((w.panel === 'table') !== !!plan) return false
  for (const key of [...seasons, 'home'] as const) {
    const meal = key === 'home' ? t.home : t.holidays[key]
    if (!meal) continue
    if (meal.day < w.town.since || meal.day > w.day) return false
    if (meal.day === w.day && meal.servedAt !== undefined && meal.servedAt > w.tick) return false
    const date = calendar({ ...w, day: meal.day })
    if (key !== 'home' && (!date.festival || date.season !== key)) return false
    if (meal.guest && (w.town.people[meal.guest].visits < 3 || meal.guest === meal.partner))
      return false
    const b = w.town.people.bond
    if (meal.partner && (!b?.wedding || b.who !== meal.partner || b.wedding > meal.day))
      return false
    const c = w.town.family.child
    if (meal.child !== null && (!meal.partner || !c || c.since > meal.day || meal.child > c.stage))
      return false
  }
  if (!plan) return true
  if (plan.place === 'bridge' && (!calendar(w).festival || site !== 'bridge')) return false
  if (plan.guest && !mayInvite(w, plan.guest)) return false
  if (!plan.joined) {
    return (
      seatsOpen(w, plan.place) &&
      (!plan.bring || w.town.land.basket[offerings[calendar(w).season]] > 0)
    )
  }
  const saved = tableMemory(w, plan.place)
  return (
    w.tick >= minute * shareMinutes &&
    saved?.day === w.day &&
    (saved.servedAt === undefined || saved.servedAt === w.tick) &&
    saved.bring === plan.bring &&
    saved.guest === plan.guest &&
    saved.pot === plan.pot &&
    saved.partner === partnerAtTable(w) &&
    saved.child === (w.town.family.child?.stage ?? null)
  )
}
