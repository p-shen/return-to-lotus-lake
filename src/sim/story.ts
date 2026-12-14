import { minute } from '../content'
import { nearby } from './map'
import type { World } from './model'

export const supperTime = 720 * minute
export type StoryAction =
  | { type: 'lotus'; choice: 'quiet' | 'talk' }
  | { type: 'supper' }
  | { type: 'stool' | 'pass' | 'linger' }

export function availableScenes(w: World, who: 'grandma' | 'household') {
  if (who === 'household') return w.household.request ? ['guest'] : []
  if (w.panel === 'intro' || w.panel === 'ask') return ['handover']
  if (!w.story.lotus) return ['lotus']
  return w.awayReceipt && !w.story.meal ? ['walk', 'supper'] : ['walk']
}

export function breakfastLine(w: World) {
  const morning = w.story.meal ? w.story.meal.breakfast : w.story.breakfast
  switch (morning) {
    case 'player':
      return '“I opened up. I still like being the first one there.”'
    case 'helper':
      return '“Our assistant took the first shift. I could hear the cups from outside.”'
    default:
      return '“We stayed closed this morning. It was good to have the courtyard to ourselves.”'
  }
}

export function share(w: World, a: Exclude<StoryAction, { type: 'supper' }>): World {
  switch (a.type) {
    case 'lotus':
      if (nearby(w)?.id !== 'bench' || w.panel !== 'inspect' || w.story.lotus) return w
      return {
        ...w,
        panel: 'seeds',
        story: { ...w.story, lotus: { choice: a.choice, day: w.day } },
        message: 'A few fresh lotus seeds for the walk back.',
      }
    case 'stool':
      return w.panel === 'supper' ? { ...w, panel: 'stool' } : w
    case 'pass':
      if (w.panel !== 'stool' || !availableScenes(w, 'grandma').includes('supper')) return w
      return {
        ...w,
        panel: 'meal',
        story: { ...w.story, meal: { day: w.day, breakfast: w.story.breakfast } },
        message: 'The bowls are put away. The courtyard is yours tomorrow.',
      }
    case 'linger':
      return w.panel === 'meal' ? { ...w, panel: 'linger' } : w
    default:
      return w
  }
}
