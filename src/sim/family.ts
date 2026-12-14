import { z } from 'zod'
import { minute, night } from '../content'
import type { World } from './model'

export const stages = ['Baby', 'Toddler', 'School days', 'Teenager', 'Grown up'] as const
const outings = [
  { first: 'landing', second: 'bridge' },
  { first: 'bank', second: 'allotment' },
  { first: 'bridge', second: 'landing' },
  { first: 'bindery', second: 'bank' },
  { first: 'allotment', second: 'bindery' },
] as const

const day = z.int().positive()
const choice = z.enum(['first', 'second'])
const moment = z.strictObject({ day, choice, outing: day.nullable() })
const child = z.strictObject({
  since: day,
  stage: z
    .int()
    .min(0)
    .max(stages.length - 1),
  moments: z.array(moment).max(stages.length),
  visit: day.nullable(),
})
const family = z.strictObject({
  child: child.nullable(),
  step: z.enum(['home', 'confirm', 'moment', 'outing', 'visit']).nullable(),
})
type Family = z.infer<typeof family>
export type Child = z.infer<typeof child>
export const familySchema = family.default(() => ({ child: null, step: null }))
export type FamilyAction =
  | { type: 'familyTime' | 'talkAboutGrowing' | 'confirmGrowth' | 'familyWalk' | 'visitChild' }
  | { type: 'childMoment'; choice: z.infer<typeof choice> }

export function nextOuting(c: Child) {
  const record = c.moments[c.stage]
  return record && !record.outing ? outings[c.stage][record.choice] : undefined
}

export function mayGrow(w: World, c: Child | null) {
  if (!w.town?.people.bond?.wedding) return false
  if (!c) return true
  const record = c.moments[c.stage]
  return c.stage < stages.length - 1 && !!record?.outing && record.day < w.day
}
export function mayVisit(w: World, c: Child) {
  const record = c.moments[c.stage]
  return !!record && record.day < w.day && record.outing !== w.day && c.visit !== w.day
}

function scene(w: World, step: Family['step'], child: Child | null): World {
  return { ...w, panel: 'family', town: { ...w.town!, family: { child, step } } }
}
export function atHome(
  w: World,
  a: FamilyAction | { type: 'panel'; page: World['panel'] },
  advance: (w: World, end: number) => World,
): World {
  if (!w.town?.people.bond?.wedding) return w
  const { child: c, step } = w.town.family
  if (a.type === 'familyTime') return w.panel === 'home' ? scene(w, 'home', c) : w
  function spend(step: Family['step'], c: Child, minutes = 20) {
    const end = w.tick + minute * minutes
    return end > night ? w : scene(advance({ ...w, panel: '' }, end), step, c)
  }
  if (a.type === 'familyWalk' && c && nextOuting(c) === w.panel) {
    const moments = c.moments.map((m, i) => (i === c.stage ? { ...m, outing: w.day } : m))
    return spend('outing', { ...c, moments }, 25)
  }
  if (w.panel !== 'family') return w
  if (a.type === 'panel') {
    return {
      ...w,
      panel: a.page === 'home' ? 'home' : '',
      town: { ...w.town, family: { child: c, step: null } },
    }
  }
  if (a.type === 'confirmGrowth' && step === 'confirm' && mayGrow(w, c)) {
    return scene(
      w,
      'home',
      c ? { ...c, stage: c.stage + 1 } : { stage: 0, since: w.day, moments: [], visit: null },
    )
  }
  if (step !== 'home') return w
  if (a.type === 'talkAboutGrowing' && mayGrow(w, c)) return scene(w, 'confirm', c)
  if (!c) return w
  if (a.type === 'childMoment' && c.stage === c.moments.length) {
    return spend('moment', {
      ...c,
      moments: [...c.moments, { day: w.day, choice: a.choice, outing: null }],
    })
  }
  if (a.type === 'visitChild' && mayVisit(w, c)) return spend('visit', { ...c, visit: w.day })
  return w
}

export function familyValid(w: World, site: string | undefined) {
  const f = w.town?.family
  if (!f) return w.panel !== 'family'
  if ((w.panel === 'family') !== !!f.step) return false
  const wedding = w.town?.people.bond?.wedding
  if (!wedding) return !f.child && !f.step
  const { child: c, step } = f
  if (!c) return !step || step === 'home' || step === 'confirm'
  if (
    c.since < wedding ||
    c.since > w.day ||
    c.stage > c.moments.length ||
    c.moments.length > c.stage + 1
  )
    return false
  if (c.visit && (c.visit <= c.since || c.visit > w.day)) return false
  for (let i = 0; i < c.moments.length; i++) {
    const { day, outing } = c.moments[i]
    const previous = c.moments[i - 1]
    if (day < c.since || day > w.day || (outing && (outing < day || outing > w.day))) return false
    if (i < c.stage && (!outing || day >= w.day)) return false
    if (previous && (day <= previous.day || day < previous.outing!)) return false
  }
  const current = c.moments[c.stage]
  if (step === 'confirm') return mayGrow(w, c)
  if (step === 'moment') return current?.day === w.day && !current.outing && w.tick >= 20 * minute
  if (step === 'outing')
    return (
      current?.outing === w.day &&
      outings[c.stage][current.choice] === site &&
      w.tick >= 25 * minute
    )
  if (step === 'visit')
    return c.visit === w.day && !!current && current.day < w.day && w.tick >= 20 * minute
  return true
}
