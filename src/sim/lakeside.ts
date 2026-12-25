import { minute } from '../content'
import { calendar } from './calendar'
import type { World } from './model'

// Minutes after the 06:00 opening bell. Every pose can be recovered from
// a save, even if the player skipped the morning through a story or shift.
export function landing(w: World) {
  if (!w.town || calendar(w).season !== 'summer' || w.tick >= 480 * minute) return
  return w.tick < 120 * minute ? 'unload' : w.tick < 330 * minute ? 'split' : 'shells'
}

const collection = { noodleHouse: 0, roastery: 9, binderHome: 18, line: 27 }
export type Wash = keyof typeof collection
const foldingMinutes = 8
export function foldingTick(w: World, site: Wash) {
  return ((calendar(w).wetTomorrow ? 570 : 720) + collection[site]) * minute
}
export function washingTime(w: World, site: Wash) {
  const { rain, snow } = calendar(w)
  if (rain || snow) return 1
  return Math.min(1, Math.max(0, (w.tick - foldingTick(w, site)) / (minute * foldingMinutes)))
}
