import { z } from 'zod'
import { minute, night, morningEnd, specialties, cookEnd, time } from '../content'
import { outdoors, doorstep } from './streets'
import { allSites, inTown, nearby } from './map'
import { allot, freePortions } from './production'
import { recorded } from './menu'
import { calendar } from './calendar'
import type { World, Food } from './model'

export const arcs = ['bowl', 'film', 'ferry'] as const
export type Arc = (typeof arcs)[number]
export const titles = {
  bowl: 'The First Bowl',
  film: 'One Laugh Too Soon',
  ferry: 'Ferry to a Field',
  gate: 'The walk to your gate',
}
const nat = z.int().nonnegative()
const progress = (max: number) =>
  z
    .strictObject({ step: nat.max(max), last: nat, ending: nat.max(2) })
    .default({ step: 0, last: 0, ending: 0 })
const encounter = z.strictObject({
  arc: z.enum([...arcs, 'gate']),
  beat: nat.max(8),
  page: nat.max(16),
  detail: nat.max(6),
  dish: z.enum(['tuanzi', 'light', 'generous', ...specialties]).optional(),
})
type Scene = z.infer<typeof encounter>
export const talesSchema = z
  .strictObject({
    film: progress(4),
    bowl: progress(4),
    ferry: progress(7),
    rubbing: z.enum(['bank', 'allotment']).nullable().default(null),
    passengers: z.array(z.int().min(1).max(4)).max(4).default([]),
    active: encounter.nullable().default(null),
    invitation: nat.default(0),
    appointment: nat.default(0),
    walked: nat.default(0),
    promised: z.boolean().default(false),
  })
  .prefault({})
type Tales = z.infer<typeof talesSchema>
export type TaleAction =
  | { type: 'beginTale'; arc: Arc; beat: number; dish?: Food }
  | { type: 'turnPage'; from: number; page: number; detail?: number; ending?: number }
  | { type: 'appointment'; days: 1 | 2 }
  | { type: 'knock' }
  | { type: 'storyEvening' }

export function completed(t: Tales) {
  return arcs.filter((k) => t[k].ending).length
}
export function afterGathering(w: World) {
  const t = w.town!.tales
  if (t.invitation || completed(t) < 2) return w
  return set(w, { ...t, invitation: w.day, appointment: w.day + 1, promised: !!t.ferry.ending })
}
export function visits(w: World, k: Arc) {
  const town = w.town!
  return k === 'ferry'
    ? town.people.binder.visits
    : Math.min(3, town.routines[k === 'bowl' ? 'regular' : 'assistant']?.visits ?? 0)
}
type Stop = (typeof allSites)[number]['id']
type Episode = { site: Stop; name: string; start: number; end: number; minutes: number }
const dusk = 660 * minute,
  noon = 360 * minute
function episode(site: Stop, name: string, start = 0, end = night, minutes = 10): Episode {
  return { site, name, start, end, minutes }
}
const evening = (site: Stop, name: string) => episode(site, name, dusk, night, 20)
const morning = (site: Stop, name: string) => episode(site, name, 0, morningEnd)
const film = [
  evening('bindery', 'One seat, back row'),
  evening('landing', 'Take her place'),
  evening('bindery', 'The second reel'),
  evening('landing', 'Opening night'),
  evening('landing', 'Night shows'),
]
const bowl = [
  morning('counter', 'First where?'),
  episode('bindery', 'The cook’s first pupil', 0, cookEnd),
  evening('landing', 'Ask her'),
  morning('counter', 'Before the gate opens'),
  morning('counter', 'First bowl mornings'),
]
const ferry = [
  episode('bindery', 'The red pencil', 0, noon),
  episode('landing', 'Paper and pencil', 0, noon),
  episode('bank', 'Rub the ramp'),
  episode('allotment', 'Trace the gate'),
  episode('landing', 'Fit the tracks', 0, noon),
  episode('supplier', 'Six little shoes'),
  episode('bindery', 'Leave room at the edge', 0, noon),
  episode('bank', 'Upper Landing walk', 0, night, 15),
]
export const finish = { film: 4, bowl: 4, ferry: 7 }
export function paths(t: Tales, k: Arc) {
  if (k === 'ferry') {
    if (t.ferry.ending) return [7, 8]
    if (t.ferry.step === 2) return [2, 3].filter((i) => ferry[i].site !== t.rubbing)
  }
  return [t[k].step]
}
export function stop(t: Tales, k: Arc, i: number) {
  if (k === 'film') return film[i]
  if (k === 'bowl') return bowl[i]
  if (i === 8)
    return t.ferry.ending === 1
      ? evening('bridge', 'The window walk')
      : evening('landing', 'The last crossing')
  return ferry[i]
}
export function siteName(id: Stop) {
  return allSites.find((p) => p.id === id)!.name
}
export function availableTales(w: World) {
  const t = w.town?.tales
  if (!t) return []
  return arcs.flatMap((arc) =>
    visits(w, arc) < 3 ? [] : paths(t, arc).map((beat) => ({ arc, beat, ...stop(t, arc, beat) })),
  )
}
export function windowLabel(e: Episode) {
  return time(e.start) + '–' + time(e.end)
}
export function laterDay(w: World, k: Arc, i: number) {
  const t = w.town!
  if (i >= finish[k]) return false
  if (k === 'film') return w.day === (i === 0 ? t.routines.assistant?.day : t.tales.film.last)
  return k === 'bowl'
    ? i === 3 && w.day === t.tales.bowl.last
    : (i === 0 && w.day === t.people.binder.last) || (i === 6 && w.day === t.tales.ferry.last)
}
export function issue(w: World, k: Arc, i: number) {
  const e = stop(w.town!.tales, k, i)
  if (laterDay(w, k, i)) return 'Come back another day.'
  if (w.tick < e.start) return 'From ' + time(e.start) + '.'
  if (w.tick + e.minutes * minute > e.end)
    return 'Try another day, by ' + time(e.end - e.minutes * minute) + '.'
  if (
    w.service &&
    (!w.shift ||
      w.shift.until < w.tick + e.minutes * minute ||
      w.tickets.some((t) => t.actor === 'player'))
  )
    return 'Finish service or arrange cover for the whole visit.'
  if (k === 'bowl') {
    if (e.site === 'counter' && w.openedToday) return 'Visit before opening another morning.'
    if (i === 4 && !w.lots.some((l) => freePortions(w, l.method) > 0))
      return 'Prepare a dish to share.'
    if (i === 1 && w.town?.cook.duty) return 'Let the cook finish the batch first.'
    if (i === 3 && !freePortions(w, 'noodles'))
      return 'Bring one free portion of rice noodles. Get a noodle kit from the supplier and use Town breakfasts at the counter.'
  }
  return ''
}
export function gateProblem(w: World, minutes: number) {
  const t = w.town?.tales
  if (!t?.appointment || w.day < t.appointment) return 'Meet at Home on day ' + t?.appointment + '.'
  if (
    inTown(w) &&
    !(outdoors(w) && ['counter', 'garden', 'terrace', 'supplier'].includes(nearby(w)?.id ?? ''))
  )
    return 'Return to the courtyard first.'
  if (t.walked === w.day || w.tick >= 180 * minute)
    return 'Catch the walking club before 09:00 another day.'
  if (
    w.service &&
    (!w.shift ||
      w.shift.until < w.tick + minutes * minute ||
      w.tickets.some((x) => x.actor === 'player'))
  )
    return 'Your counter needs cover for the walk.'
  return ''
}
function set(w: World, tales: Tales): World {
  return { ...w, town: { ...w.town!, tales } }
}
type Advance = (w: World, end: number) => World
function start(w: World, a: Extract<TaleAction, { type: 'beginTale' }>, advance: Advance) {
  const { arc, beat, dish } = a
  const e = availableTales(w).find((x) => x.arc === arc && x.beat === beat)
  if (!e || w.panel !== e.site || nearby(w)?.id !== e.site || issue(w, arc, beat)) return w
  let lots = w.lots
  if (arc === 'bowl' && beat >= 3) {
    if (!dish || (beat === 3 && dish !== 'noodles')) return w
    const [portion] = allot(w, dish, 1)
    if (!portion) return w
    lots = lots
      .map((l) => (l.id === portion.lot ? { ...l, qty: l.qty - 1 } : l))
      .filter((l) => l.qty)
  } else if (dish) return w
  const next = advance({ ...w, lots, panel: '' }, w.tick + e.minutes * minute)
  const active = { arc, beat, page: 0, detail: 0, ...(dish ? { dish } : {}) }
  return set({ ...next, panel: 'tale' }, { ...next.town!.tales, active })
}

// A saved page also identifies the available decisions. Replayed clicks from an
// earlier page cannot spend another portion, advance the clock or change a cut.
const lastPage = {
  film: [2, 2, 2, 3, 2],
  bowl: [2, 3, 2, 4, 1],
  ferry: [2, 0, 2, 2, 3, 16, 8, 1, 2],
  gate: [1, 0],
}
function validPage(s: Scene) {
  const { arc, beat: i, detail: d, page: p, dish } = s
  const max = lastPage[arc][i]
  if (
    max === undefined ||
    p > max ||
    !!dish !== (arc === 'bowl' && i >= 3) ||
    (arc === 'bowl' && i === 3 && dish !== 'noodles')
  )
    return false
  if (!p) return d === 0
  if (arc === 'film' && i === 4) return d > 0 && d <= (p === 1 ? 3 : 6)
  if (arc === 'bowl' && i === 4) return d > 0 && d <= 3
  if (arc === 'ferry' && i === 8) return d > 0 && d <= 4
  if ((arc === 'film' && (i === 3 || (i === 1 && p === 2))) || (arc === 'bowl' && i === 3))
    return d === 1 || d === 2
  return d === 0
}
function transition(s: Scene, p: number) {
  const at = s.page
  if (s.arc === 'ferry') {
    if (s.beat === 4 && at === 0 && p === 2) return true
    if (s.beat === 5 && ((at >= 2 && at <= 7 && p === 8) || (at >= 8 && at <= 13 && p === 14)))
      return true
    if (s.beat === 6) return [[1], [2, 4], [3], [7], [5], [6], [8], [-1], [-1]][at].includes(p)
  }
  return p === (at === lastPage[s.arc][s.beat] ? -1 : at + 1)
}
function turn(w: World, a: Extract<TaleAction, { type: 'turnPage' }>, advance: Advance) {
  const t = w.town!.tales
  const s = t.active!
  if (a.from !== s.page || !transition(s, a.page)) return w
  const { arc, beat } = s
  const detail = a.detail ?? s.detail
  if (a.page >= 0) {
    if (
      s.detail &&
      s.detail !== detail &&
      !(arc === 'film' && beat === 4 && detail === s.detail + 3)
    )
      return w
    const active = { ...s, page: a.page, detail }
    return validPage(active) ? set(w, { ...t, active }) : w
  }
  if (arc === 'gate') {
    if (detail !== 1 && detail !== 2) return w
    const minutes = detail === 1 ? 10 : 30
    if (gateProblem(w, minutes)) return w
    const later = advance({ ...w, x: 400, y: 330, panel: '' }, w.tick + minutes * minute)
    const bench = allSites.find((p) => p.id === 'bench')!.approach
    return set(
      {
        ...later,
        ...(outdoors(w)
          ? doorstep(detail === 2 ? 'bench' : 'counter')
          : detail === 2
            ? bench
            : { x: 400, y: 330 }),
        panel: 'home',
        message: 'Back from the walk with Grandma.',
      },
      { ...t, walked: w.day, active: null },
    )
  }
  const end = finish[arc]
  const ending = beat === end - 1 ? (arc === 'ferry' ? (s.page === 7 ? 1 : 2) : s.detail) : 0
  if ((a.ending ?? 0) !== ending) return w
  const next = { ...t, active: null }
  let step = Math.min(beat + 1, end)
  if (arc === 'ferry') {
    if (beat === 2 || beat === 3) {
      step = t.rubbing ? 4 : 2
      next.rubbing = t.rubbing ? null : beat === 2 ? 'bank' : 'allotment'
    }
    if (beat === 8 && t.ferry.ending === 2 && !t.passengers.includes(s.detail))
      next.passengers = [...t.passengers, s.detail]
  }
  next[arc] = { step, last: w.day, ending: ending || t[arc].ending }
  const dest =
    arc === 'ferry' && beat === 7
      ? outdoors(w)
        ? doorstep('allotment')
        : allSites.find((p) => p.id === 'allotment')!.approach
      : {}
  const upcoming = paths(next, arc).map((i) => stop(next, arc, i))
  const lead = upcoming[0]
  const when =
    laterDay(set(w, next), arc, paths(next, arc)[0]) || w.tick + lead.minutes * minute > lead.end
      ? 'Another day'
      : w.tick < lead.start
        ? 'From ' + time(lead.start)
        : 'Next'
  return set(
    {
      ...w,
      ...dest,
      panel: '',
      message: ending
        ? 'New outing · ' + stop(next, arc, end).name
        : beat >= end
          ? 'Town stories · ' + titles[arc]
          : when + ' · ' + upcoming.map((e) => siteName(e.site)).join(' or ') + ' · T for details',
    },
    next,
  )
}
export function tell(w: World, a: TaleAction, advance: Advance): World {
  const t = w.town?.tales
  if (!t) return w
  if (w.panel === 'tale') return a.type === 'turnPage' ? turn(w, a, advance) : w
  if (a.type === 'beginTale') return start(w, a, advance)
  if (
    a.type === 'storyEvening' &&
    w.panel === 'stories' &&
    !w.service &&
    w.tick < dusk &&
    w.preorder?.day !== w.day
  ) {
    return { ...advance({ ...w, panel: '' }, dusk), panel: 'stories' }
  }
  if (w.panel === 'home') {
    if (a.type === 'appointment' && (a.days === 1 || a.days === 2) && t.invitation && !t.walked)
      return set(w, { ...t, appointment: w.day + a.days })
    if (a.type === 'knock' && !gateProblem(w, 10))
      return set(
        { ...w, panel: 'tale' },
        { ...t, active: { arc: 'gate', beat: t.walked ? 1 : 0, page: 0, detail: 0 } },
      )
  }
  return w
}
export function talesValid(w: World) {
  const t = w.town?.tales
  if ((w.panel === 'tale') !== !!t?.active) return false
  if (!t) return w.panel !== 'stories'
  for (const k of arcs) {
    const r = t[k]
    if (
      r.last > w.day ||
      (r.last === 0) !== (r.step === 0) ||
      !!r.ending !== (r.step === finish[k])
    )
      return false
    if (r.step && (r.last < w.town!.since || visits(w, k) < 3)) return false
  }
  if (
    t.ferry.step === 3 ||
    (t.rubbing && t.ferry.step !== 2) ||
    (t.passengers.length &&
      (t.ferry.ending !== 2 || new Set(t.passengers).size !== t.passengers.length))
  )
    return false
  if (t.invitation) {
    if (
      completed(t) < 2 ||
      t.invitation > w.day ||
      t.invitation < w.town!.since ||
      !calendar({ ...w, day: t.invitation }).festival ||
      t.appointment <= t.invitation ||
      t.appointment > w.day + 2 ||
      (t.promised && !t.ferry.ending)
    )
      return false
  } else if (t.appointment || t.walked || t.promised) return false
  if (t.walked && (t.walked < t.appointment || t.walked > w.day)) return false
  const s = t.active
  if (!s) return true
  if (!validPage(s) || (s.dish && !recorded(w, s.dish))) return false
  if (s.arc === 'gate') return s.beat === Number(!!t.walked) && !gateProblem(w, 10)
  const e = availableTales(w).find((x) => x.arc === s.arc && x.beat === s.beat)
  return (
    !!e &&
    nearby(w)?.id === e.site &&
    w.tick >= e.start + e.minutes * minute &&
    w.tick <= e.end &&
    !laterDay(w, s.arc, s.beat)
  )
}
