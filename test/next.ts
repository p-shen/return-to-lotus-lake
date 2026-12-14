import { decode } from '../src/save'
import { type World } from '../src/sim/world'
import { inTown, type townPlaces } from '../src/sim/map'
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
  if (!inTown(w)) w = play(w, { type: 'cross' })
  return play(walk(w, place), { type: 'panel', page: place })
}

export function counter(w: World) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  if (inTown(w)) w = play(w, { type: 'cross' })
  return walk(w, 'counter')
}
