import { outdoors } from './streets'
import { occupants, scheduledResident } from './townLife'
import { z } from 'zod'
import { minute, night, cookEnd } from '../content'
import type { World } from './model'

export const roles = { binder: 'Bookbinder', wright: 'Boatwright' } as const
export const residents = ['binder', 'wright'] as const
const person = z.enum(residents)
export type Person = z.infer<typeof person>
const reply = z.enum(['first', 'second'])
type Reply = z.infer<typeof reply>
const positive = z.int().positive()
const friend = z.strictObject({
  visits: z.int().min(0).max(3),
  last: z.int().nonnegative(),
  choice: reply.nullable(),
})
const bond = z.strictObject({
  who: person,
  since: positive,
  dates: positive.max(2),
  preference: reply.nullable(),
  wedding: positive.nullable(),
})
const encounter = z.strictObject({
  who: person,
  started: z.int().min(0).max(night),
  step: z.enum([
    'hello',
    'date',
    'part',
    'marry',
    'first',
    'decided',
    'finished',
    'routine',
    'together',
    'farewell',
    'wedding',
    'outing',
    'homeTime',
  ]),
})
const people = z.strictObject({
  binder: friend,
  wright: friend,
  bond: bond.nullable(),
  encounter: encounter.nullable(),
})
type People = z.infer<typeof people>
type Encounter = z.infer<typeof encounter>
const initial = () => ({ visits: 0, last: 0, choice: null })
export const peopleSchema = people.default(() => ({
  binder: initial(),
  wright: initial(),
  bond: null,
  encounter: null,
}))
export type Intention = 'date' | 'marry' | 'part'
export type PeopleAction =
  | { type: 'meet'; who: Person }
  | { type: 'spendTime'; reply?: Reply }
  | { type: 'intention'; what: Intention }
  | { type: 'confirmIntention' }

export function whereabouts(w: World, who: Person, at = w.tick) {
  if (at < 360 * minute) return who === 'binder' ? 'bindery' : 'landing'
  if (at < 660 * minute) {
    if (who === 'binder') return w.day % 2 ? 'bridge' : 'bank'
    return w.day % 2 ? 'allotment' : 'bridge'
  }
  return who === 'binder' ? 'bridge' : 'bank'
}
export const meetingMinutes = (action: Intention | 'spend') =>
  action === 'marry' ? 60 : action === 'date' ? 35 : 20
export function canAsk(w: World, who: Person, what: Intention) {
  if (!w.town || w.tick + meetingMinutes(what) * minute > night) return false
  const { bond } = w.town.people
  const friend = w.town.people[who]
  if (friend.visits < 3) return false
  if (what === 'part') return !!bond && bond.who === who && !bond.wedding
  if (friend.last >= w.day) return false
  if (what === 'date') return !bond
  return !!bond && bond.who === who && !bond.wedding && bond.dates === 2
}

function visitingHome(w: World, who: Person, site: string | undefined, at: number) {
  const home = who === 'binder' ? 'binderHome' : 'boatHome'
  return site === home && occupants({ ...w, tick: at }, home).includes(roles[who])
}
export function canMeetHere(w: World, who: Person, site: string | undefined) {
  if (!outdoors(w)) return site === whereabouts(w, who)
  const guest = scheduledResident(w, roles[who])
  return (
    !!guest &&
    !guest.moving &&
    guest.id === site &&
    (site === whereabouts(w, who) || site === 'binderHome' || site === 'boatHome')
  )
}
export function meet(w: World, who: Person): World {
  if (!w.town || !canMeetHere(w, who, w.panel)) return w
  return withScene(w, w.town.people, { who, started: w.tick, step: 'hello' })
}
function withScene(w: World, people: People, encounter: Encounter): World {
  return { ...w, panel: 'company', town: { ...w.town!, people: { ...people, encounter } } }
}

export function company(
  w: World,
  a: PeopleAction | { type: 'panel' },
  advance: (w: World, end: number) => World,
): World {
  if (!w.town || !w.town.people.encounter || w.panel !== 'company') return w
  const people = w.town.people,
    scene = people.encounter!
  if (a.type === 'panel')
    return { ...w, panel: '', town: { ...w.town, people: { ...people, encounter: null } } }
  const { who, step } = scene
  const next = { ...people, [who]: { ...people[who], last: w.day } }
  const friend = next[who],
    bond = next.bond
  function spend(result: Encounter['step'], action: Intention | 'spend' = 'spend') {
    const until = w.tick + meetingMinutes(action) * minute
    if (until > night) return w
    const later = advance({ ...w, panel: '' }, until)
    return withScene(later, next, { ...scene, step: result })
  }
  if (a.type === 'intention') {
    if (step !== 'hello' || !canAsk(w, who, a.what)) return w
    return withScene(w, people, { ...scene, step: a.what })
  }
  if (a.type === 'confirmIntention') {
    if ((step !== 'date' && step !== 'marry' && step !== 'part') || !canAsk(w, who, step)) return w
    if (step === 'date') {
      next.bond = { who, since: w.day, dates: 1, preference: null, wedding: null }
      return spend('together', step)
    }
    if (step === 'marry' && bond) {
      next.bond = { ...bond, wedding: w.day }
      return spend('wedding', step)
    }
    next.bond = null
    return spend('farewell', step)
  }
  if (a.type !== 'spendTime' || step !== 'hello' || people[who].last >= w.day) return w
  if (friend.visits === 1 && !a.reply) return w
  if (friend.visits < 3) {
    if (friend.visits === 1) friend.choice = a.reply!
    friend.visits++
    return spend(friend.visits === 1 ? 'first' : friend.visits === 2 ? 'decided' : 'finished')
  }
  if (bond?.who === who) {
    if (bond.wedding) return spend('homeTime')
    if (bond.dates === 1 && !a.reply) return w
    next.bond = { ...bond, dates: 2, preference: bond.preference ?? a.reply! }
    return spend('outing')
  }
  return spend('routine')
}
export function peopleValid(w: World, site: string | undefined) {
  const current = w.town?.people
  if (!current || !w.town) return w.panel !== 'company'
  for (const id of residents) {
    const { visits, last, choice } = current[id]
    if (last > w.day || (visits === 0) !== (last === 0) || visits >= 2 !== !!choice) return false
    if (visits && last < w.town.since + visits - 1) return false
  }
  const { bond, encounter } = current
  if (bond) {
    const f = current[bond.who]
    if (f.visits < 3 || bond.since < w.town.since + 3 || bond.since + bond.dates - 1 > f.last)
      return false
    if ((bond.dates === 2) !== !!bond.preference) return false
    if (bond.wedding && (bond.dates < 2 || bond.wedding > f.last || bond.wedding < bond.since + 2))
      return false
  }
  if ((w.panel === 'company') !== !!encounter) return false
  if (!encounter) return true
  const { who, started, step } = encounter
  if (
    started > w.tick ||
    (whereabouts(w, who, started) !== site && !visitingHome(w, who, site, started))
  )
    return false
  if (step === 'hello') return started === w.tick
  if (step === 'date' || step === 'marry' || step === 'part')
    return started === w.tick && canAsk(w, who, step)
  const duration = meetingMinutes(
    step === 'wedding' ? 'marry' : step === 'together' ? 'date' : 'spend',
  )
  if (started + duration * minute !== w.tick || current[who].last !== w.day) return false
  if (step === 'first') return current[who].visits === 1
  if (step === 'decided') return current[who].visits === 2
  if (current[who].visits !== 3) return false
  if (step === 'wedding' || step === 'homeTime') return bond?.who === who && !!bond.wedding
  if (step === 'together' || step === 'outing') return bond?.who === who && !bond.wedding
  if (step === 'farewell') return !bond
  return bond?.who !== who
}

const stands = {
  bindery: [1195, 213],
  landing: [1100, 401],
  bridge: [1400, 383],
  allotment: [1601, 220],
  bank: [1691, 391],
} as const
export function meetingSpot(w: World, who: Person) {
  const location = whereabouts(w, who)
  const [x, y] = stands[location]
  return { x, y, location } as const
}

export function cookSpot(w: World) {
  if (w.town?.cook.duty) return { x: 180, y: 287, location: 'counter' as const }
  if (w.tick < cookEnd) return { x: 1111, y: 235, location: 'bindery' as const }
  if (w.tick < 660 * minute) return { x: 1742, y: 211, location: 'allotment' as const }
  return { x: 1488, y: 379, location: 'bridge' as const }
}
