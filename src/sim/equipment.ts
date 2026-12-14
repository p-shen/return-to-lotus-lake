import type { Job, World } from './model'
import { countLabel, methods, skillet } from '../content'
import { calendar } from './calendar'

export const fixtures = {
  irrigation: {
    name: 'Garden irrigation',
    price: 24,
    benefit: 'Water the scallions and every active plot each night.',
  },
  canopy: {
    name: 'Courtyard awning',
    price: 24,
    benefit: 'Keep four seats dry and welcome a visitor for tea on rainy mornings.',
  },
  pantry: {
    name: 'Pantry cupboard',
    price: 22,
    benefit: 'Store two more finished batches. Food still keeps through tomorrow.',
  },
  secondOven: { name: 'Second oven', price: 26, benefit: 'Bake two batches at the same time.' },
  glasshouse: {
    name: 'Glasshouse',
    price: 46,
    benefit: 'Raise a small coffee crop in every season.',
  },
  roaster: {
    name: 'Coffee roaster',
    price: 36,
    benefit: 'Roast green beans for a light or deep house blend.',
  },
  press: {
    name: 'Espresso machine',
    price: 30,
    benefit: 'Serve a short espresso from the glasshouse harvest.',
  },
} as const
export type Fixture = keyof typeof fixtures
export const fixturesList = Object.keys(fixtures) as Fixture[]
export const installed = (w: World, key: Fixture) => !!w.town?.improvements.includes(key)
export const capacity = (w: World) => 2 + Number(w.shelf) + 2 * Number(installed(w, 'pantry'))
export const seats = (w: World) => (calendar(w).rain && !installed(w, 'canopy') ? 0 : 4)
export const technique = (job: Pick<Job, 'method' | 'pan'>) =>
  job.pan ? skillet : methods[job.method]
export function slots(w: World, method: Job['method'], pan = false) {
  const station = pan ? skillet.station : methods[method].station
  const size = station === 'Oven' && installed(w, 'secondOven') ? 2 : 1
  return size - w.jobs.filter((j) => technique(j).station === station).length
}

export function missing(w: World, key: Fixture) {
  if (!w.town || installed(w, key)) return 'Already installed.'
  if (key === 'press' && (!installed(w, 'glasshouse') || !installed(w, 'roaster')))
    return 'Needs a glasshouse and a roaster.'
  if (w.service) return 'Choose improvements between services.'
  if (w.cash < fixtures[key].price)
    return 'Save ' + countLabel(fixtures[key].price - w.cash, 'more coin') + '.'
  return ''
}
