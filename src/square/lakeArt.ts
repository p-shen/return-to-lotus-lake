import { landing, washingTime, type Wash } from '../sim/lakeside'
import type { World } from '../sim/model'

// Crops in the 62° town and 59° market orthographic projections.
// Use the same crops for the studio camera, flat game and illustrated map.
type Crop = {
  site: Wash | 'pods'
  x: number
  y: number
  width: number
  height: number
  market?: boolean
}
export const lakeCrops: Crop[] = [
  { site: 'noodleHouse', x: 938, y: 452, width: 90, height: 89 },
  { site: 'roastery', x: 1133, y: 444, width: 84, height: 80 },
  { site: 'binderHome', x: 1283, y: 432, width: 82, height: 78 },
  { site: 'line', x: 459, y: 872, width: 70, height: 69 },
  { site: 'pods', x: 204, y: 593, width: 152, height: 97 },
  { site: 'noodleHouse', market: true, x: 392, y: 0, width: 153, height: 200 },
  { site: 'roastery', market: true, x: 790, y: 0, width: 160, height: 195 },
]
export const lakeName = (crop: Crop, pose: string) =>
  'shore-' + (crop.market ? 'market-' : '') + crop.site + '-' + pose
export function lakeArt(w: World, crop: Crop) {
  if (crop.site === 'pods') {
    const phase = landing(w)
    return phase && lakeName(crop, phase)
  }
  const p = washingTime(w, crop.site)
  return p === 1 ? undefined : lakeName(crop, p ? 'fold' : 'out')
}
