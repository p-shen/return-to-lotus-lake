import { processes, type Process } from '../src/sim/processing'
import { decode } from '../src/save'
import { type World } from '../src/sim/world'
import { type Project, workFor } from '../src/sim/marketLane'
import { atMarket, inTown, type townPlaces } from '../src/sim/map'
import { play, walk } from './play'
import supper from './fixtures/v1-meal.json'

// Leave the completed chapter through Home, with all its real inventory, training and receipts.
export function summer() {
  return play(
    decode(JSON.stringify(supper))!.world,
    { type: 'rest' },
    { type: 'panel', page: 'home' },
    { type: 'explore' },
  )
}

export function visit(w: World, place: (typeof townPlaces)[number]['id']) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  if (atMarket(w)) w = play(w, { type: 'marketLane' })
  if (!inTown(w)) w = play(w, { type: 'cross' })
  return play(walk(w, place), { type: 'panel', page: place })
}

export function counter(w: World) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  if (inTown(w)) w = play(w, { type: 'cross' })
  return walk(w, 'counter')
}

export function processBatch(w: World, method: Process) {
  let a = play(w, { type: 'panel', page: 'workshop' }, { type: 'study', method })
  for (let step = 0; step < processes[method].steps.length; step++)
    a = play(a, { type: 'guide', step })
  return play(a, { type: 'process', method })
}
export function learn(w: World, method: import('../src/content').Special) {
  return play(
    w,
    { type: 'panel', page: 'specialties' },
    { type: 'learn', method },
    { type: 'practice', step: 0 },
    { type: 'practice', step: 1 },
    { type: 'record' },
  )
}

// Exercise the same crossings, visits and elapsed game time as a player.
export function fit(w: World, ...keys: Project[]) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  if (!atMarket(w)) w = play(w, { type: 'marketLane' })
  for (const key of keys) {
    const shop = workFor[key]
    w = play(walk(w, shop), { type: 'panel', page: shop })
    if (!w.town!.lane.visits[shop]) w = play(w, { type: 'sitDown', shop, choice: 0 })
    w = play(w, { type: 'install', key, when: 'together' })
  }
  return counter(w)
}
