import type { World } from '../src/sim/model'
import { whereabouts, type Person } from '../src/sim/people'
import { play } from './play'
import { summer, visit } from './next'

export function meet(w: World, who: Person) {
  const site = whereabouts(w, who)
  return play(visit(w, site), { type: 'meet', who })
}
export function tomorrow(w: World) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  return play(w, { type: 'rest' })
}
export function friends(who: Person, reply: 'first' | 'second' = 'first') {
  let w = summer()
  for (let i = 0; i < 3; i++) {
    const chat = meet(w, who)
    w = tomorrow(play(chat, { type: 'spendTime', reply: i === 1 ? reply : undefined }))
  }
  return w
}
export function dating(who: Person) {
  const w = meet(friends(who), who)
  return play(w, { type: 'intention', what: 'date' }, { type: 'confirmIntention' })
}
export function proposed(who: Person) {
  const again = meet(tomorrow(dating(who)), who)
  const date = play(again, { type: 'spendTime', reply: 'second' })
  return play(meet(tomorrow(date), who), { type: 'intention', what: 'marry' })
}
export const married = (who: Person) => play(proposed(who), { type: 'confirmIntention' })
