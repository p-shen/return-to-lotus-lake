import type { DesignId } from './designs'
import { hosts } from '../wardrobe'

// An individual keeps the same work clothes across appointments and meals.
// The three leads take their collection from the current wardrobe preview.
type Cut = 'elder' | 'short' | 'ponytail'
const neighbors: Record<string, [DesignId, Cut]> = {
  Regular: ['linen', 'ponytail'],
  Supplier: ['island', 'short'],
  Walker: ['track', 'short'],
  Teacher: ['denim', 'elder'],
  'Ferry pilot': ['rain', 'short'],
  Bookbinder: ['campus', 'ponytail'],
  Boatwright: ['denim', 'short'],
  Cook: ['roast', 'short'],
  'Young adult': ['linen', 'short'],
  Child: ['island', 'ponytail'],
  Pupil: ['campus', 'ponytail'],
  Teen: ['street', 'short'],
  'Uncle He': ['roast', 'elder'],
  Lan: ['counter', 'ponytail'],
  Qiao: ['roast', 'ponytail'],
  Bo: ['track', 'short'],
  'Chess player': ['campus', 'elder'],
  'Bell keeper': ['track', 'elder'],
  Weaver: ['denim', 'ponytail'],
  Potter: ['counter', 'short'],
  'Tea host': ['linen', 'short'],
  'Net mender': ['island', 'elder'],
  'Home cook': ['street', 'ponytail'],
  'Kite maker': ['island', 'short'],
  Musician: ['campus', 'short'],
  'Young artist': ['track', 'ponytail'],
  Tailor: ['linen', 'ponytail'],
  Brewer: ['roast', 'ponytail'],
  Projectionist: ['rain', 'elder'],
  'Fruit seller': ['counter', 'ponytail'],
}
const visitors: [DesignId, Cut][] = [
  ['denim', 'short'],
  ['campus', 'elder'],
  ['street', 'ponytail'],
  ['track', 'short'],
  ['linen', 'elder'],
  ['island', 'short'],
  ['denim', 'ponytail'],
  ['linen', 'short'],
]
export function costume(name: string, collection: DesignId, coat?: number) {
  const player = name === 'Player' || name === 'Parent'
  const lead = player || name === 'Grandma' || name === 'Assistant'
  const seed = Array.from(name).reduce((n, s) => (n * 31 + s.charCodeAt(0)) >>> 0, 0)
  const [style, cut] = neighbors[name] ?? visitors[seed % visitors.length]
  const id = lead ? collection : style
  const gran = lead ? name === 'Grandma' : cut === 'elder'
  const hero = lead ? player : cut === 'short'
  const accent = lead ? undefined : (hosts[name] ?? coat)
  return { id, gran, hero, accent, seed }
}
