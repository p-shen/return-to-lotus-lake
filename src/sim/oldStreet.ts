import { doorstep, west, type Address } from './streets'

// The first outdoor painting stored raw pixel positions. Preserve the nearest
// door, including the one under a paused visit, before validating a v2 slot.
const oldDoors = {
  counter: [224, 531],
  terrace: [249, 567],
  garden: [50, 353],
  supplier: [409, 576],
  bench: [960, 811],
  allotment: [451, 364],
  bindery: [1123, 562],
  bridge: [725, 685],
  landing: [448, 906],
  bank: [1054, 604],
  joinery: [574, 319],
  noodleHouse: [778, 307],
  roastery: [979, 320],
  quay: [883, 790],
  camphor: [743, 576],
  pavilion: [1265, 110],
  loom: [1378, 326],
  kiln: [1395, 545],
  teaIsle: [1385, 750],
  nets: [142, 949],
  cottage: [895, 950],
  bamboo: [281, 188],
  hill: [1027, 126],
  school: [753, 99],
} as const
export function oldDoor(x: number, y: number) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < west ||
    x >= west + 1536 ||
    y < 0 ||
    y >= 1024
  )
    return
  let best: Address = 'counter',
    dist = Infinity
  for (const [id, [u, v]] of Object.entries(oldDoors)) {
    const d = Math.hypot(x - west - u, y - v)
    if (d < dist) {
      best = id as Address
      dist = d
    }
  }
  return doorstep(best)
}
