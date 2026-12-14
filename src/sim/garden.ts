import { watered } from './land'
import { night } from '../content'
import type { World } from './model'

export type BedAction = { type: 'bed'; index: 0 | 1; action: 'plant' | 'water' | 'harvest' }
export function tendBed(w: World, { index, action }: BedAction): World {
  if (w.tick === night) return w
  const beds: World['beds'] = [...w.beds]
  if (action === 'plant' && beds[index] === 'empty' && w.stock.seed > 0) {
    beds[index] = watered(w) ? 'watered' : 'planted'
    return {
      ...w,
      beds,
      stock: { ...w.stock, seed: w.stock.seed - 1 },
      message: watered(w) ? 'The new row is already watered.' : 'Give the new row a little water.',
    }
  }
  if (action === 'water' && beds[index] === 'planted') {
    beds[index] = 'watered'
    return { ...w, beds, message: 'The watered scallions will be ready in the morning.' }
  }
  if (action === 'harvest' && beds[index] === 'mature') {
    beds[index] = 'empty'
    return {
      ...w,
      beds,
      stock: { ...w.stock, scallion: w.stock.scallion + 4 },
      message: 'Four fresh scallions. Try a bun at the counter.',
    }
  }
  return w
}
export function grow(beds: World['beds'], wet = false, wetTomorrow = false): World['beds'] {
  const morning = (b: World['beds'][number]) =>
    b === 'watered' || (b === 'planted' && wet)
      ? 'mature'
      : b === 'planted' && wetTomorrow
        ? 'watered'
        : b
  return [morning(beds[0]), morning(beds[1])]
}
