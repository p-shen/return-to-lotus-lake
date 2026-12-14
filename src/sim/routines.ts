import { seats } from './equipment'
import { z } from 'zod'
import { minute, night } from '../content'
import { calendar } from './calendar'
import type { World } from './model'

export const locals = ['grandma', 'assistant', 'regular', 'supplier'] as const
const local = z.enum(locals)
export type Local = (typeof locals)[number]
const choice = z.enum(['first', 'second'])
const history = z.strictObject({ day: z.int().positive(), visits: z.int().min(1).max(4), choice })
export const routinesSchema = z.partialRecord(local, history).default(() => ({}))
export const visitingSchema = local.nullable().default(null)
export const visitLength = 15
export type VisitAction = { type: 'visitNeighbor'; who: Local; choice?: z.infer<typeof choice> }
export function grandmaPlace(w: World, at = w.tick) {
  const { season } = calendar(w)
  if (at < 180 * minute) return { location: 'bridge', x: 1440, y: 384 } as const
  if (at < 330 * minute || at >= 660 * minute) return { location: 'bench', x: 670, y: 194 } as const
  if (at < 420 * minute && seats(w)) return { location: 'terrace', x: 640, y: 377 } as const
  if (at < 420 * minute || season === 'autumn' || season === 'winter')
    return { location: 'bindery', x: 1150, y: 222 } as const
  return { location: 'allotment', x: 1666, y: 212 } as const
}
export function localPlace(w: World, who: Local, at = w.tick) {
  if (who === 'grandma') return grandmaPlace(w, at)
  if (who === 'supplier') return { location: 'supplier', x: 187, y: 416 } as const
  if (at < 660 * minute) return null
  return who === 'assistant'
    ? ({ location: 'bindery', x: 1202, y: 206 } as const)
    : ({ location: 'landing', x: 1105, y: 409 } as const)
}
export function catchUp(
  w: World,
  a: VisitAction | { type: 'panel' },
  advance: (w: World, end: number) => World,
): World {
  if (!w.town) return w
  if (a.type === 'panel') return { ...w, panel: '', town: { ...w.town, visiting: null } }
  const { who } = a
  const site = localPlace(w, who)?.location
  const end = w.tick + visitLength * minute
  if (w.panel !== (site === 'bench' ? 'inspect' : site) || end > night) return w
  const before = w.town.routines[who]
  if (before?.day === w.day || (!before && !a.choice)) return w
  const visit = {
    day: w.day,
    visits: Math.min(4, (before?.visits ?? 0) + 1),
    choice: before?.choice ?? a.choice!,
  }
  const next = advance({ ...w, panel: '' }, end)
  const town = next.town!
  return {
    ...next,
    panel: 'visit',
    town: { ...town, visiting: who, routines: { ...town.routines, [who]: visit } },
  }
}

export function visitsValid(w: World, site: string | undefined) {
  if (!w.town) return w.panel !== 'visit'
  const { visiting, routines, since } = w.town
  for (const m of Object.values(routines)) {
    if (m.day > w.day || m.day < since + m.visits - 1) return false
  }
  if (!visiting) return w.panel !== 'visit'
  const start = w.tick - visitLength * minute
  return (
    w.panel === 'visit' &&
    start >= 0 &&
    routines[visiting]?.day === w.day &&
    localPlace(w, visiting, start)?.location === site
  )
}
