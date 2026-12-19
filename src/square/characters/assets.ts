import { designs, findDesign, workwear, everyday, type Design } from './designs'

// Only photos which contain a lead change between the ten collections.
export const sharedSheets = ['villagers', 'shopkeepers', 'screen']
export const leadSheets = [
  'townspeople',
  'neighbors',
  'walk',
  'dining',
  'lotus',
  'supper',
  'seasons',
  'seasons-alternate',
  'brewer',
  'tailor',
  'gallery',
  'ferry',
]
export const wardrobeSheets = [
  ...sharedSheets.map((id) => 'characters/shared/' + id),
  ...designs.flatMap((d) => leadSheets.map((id) => 'characters/' + d.id + '/' + id)),
]
export const outfitKey = 'lotus-lake:equipped-wardrobe'
export function equipped() {
  if (typeof window === 'undefined') return undefined
  try {
    return findDesign(localStorage.getItem(outfitKey))
  } catch {
    return undefined
  }
}
const override =
  typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('wardrobe')
export const wardrobe = findDesign(override) ?? equipped()
// The player changes on crossing the courtyard boundary, even during a
// delegated shift. Each worker changes according to their own assignment.
export function outfit(working: boolean) {
  return wardrobe ?? (working ? workwear : everyday)
}
export function characterArt(id: string, choice: Design | undefined = wardrobe) {
  if (choice) {
    if (sharedSheets.includes(id)) return '/characters/shared/' + id + '.webp'
    if (leadSheets.includes(id)) return '/characters/' + choice.id + '/' + id + '.webp'
  }
  return '/art/' + id + '.webp'
}
