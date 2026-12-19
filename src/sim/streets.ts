// All coordinates here use the 1536 × 1024 town painting. Stored positions share
// the world with the three close views, which retain their original coordinates.
import {
  drawFooting,
  canalTop,
  canalBottom,
  walkway,
  townBuildings,
  boardwalkCenter,
  boardwalkHalf,
} from './terrain'
import type { World } from './model'
import type { Point } from './map'
export const west = 3200
export const outdoors = (p: Point) => p.x >= west
export const streetPoint = (x: number, y: number) => ({ x: x + west, y })
export const plaza = streetPoint(755, 508)
export const homeGate = streetPoint(253, 581)
export const walkingSpeed = 6 // map units per 50 ms of active play

// Feet first, then the clickable facade. Activities keep their stable IDs.
export const doors = {
  counter: [228, 583, 160, 395, 224, 147],
  terrace: [328, 582, 269, 543, 105, 32],
  garden: [94, 426, 54, 253, 143, 159],
  supplier: [473, 563, 410, 447, 127, 105],
  bench: [181, 876, 120, 800, 123, 56],
  allotment: [1058, 403, 973, 272, 205, 120],
  bindery: [1291, 418, 1232, 250, 118, 149],
  bridge: [87, 704, 39, 623, 92, 162],
  landing: [711, 999, 612, 883, 247, 106],
  bank: [824, 565, 763, 578, 112, 56],
  joinery: [863, 561, 791, 409, 131, 126],
  noodleHouse: [992, 561, 938, 412, 120, 134],
  roastery: [1140, 562, 1070, 415, 126, 130],
  quay: [515, 586, 486, 608, 96, 65],
  camphor: [667, 509, 605, 385, 134, 108],
  pavilion: [1406, 187, 1406, 47, 114, 120],
  loom: [1450, 503, 1414, 337, 114, 121],
  kiln: [1124, 230, 1034, 68, 98, 115],
  teaIsle: [1428, 963, 1351, 788, 145, 155],
  nets: [119, 998, 46, 891, 135, 96],
  cottage: [345, 1002, 273, 894, 165, 93],
  bamboo: [160, 238, 108, 85, 123, 130],
  hill: [1356, 365, 1349, 208, 110, 100],
  school: [329, 222, 252, 77, 189, 127],
  tailor: [395, 408, 305, 270, 151, 120],
  brewer: [1031, 230, 1132, 60, 188, 151],
  screen: [699, 171, 698, 36, 182, 160],
  gallery: [1134, 760, 974, 679, 222, 130],
  northFerry: [400, 651, 346, 608, 112, 61],
  southFerry: [403, 814, 352, 782, 103, 71],
  binderHome: [1319, 545, 1279, 425, 81, 79],
  boatHome: [985, 994, 924, 887, 122, 84],
} as const
export type Address = keyof typeof doors
export const addresses = Object.keys(doors) as Address[]
export const doorstep = (id: Address) => streetPoint(doors[id][0], doors[id][1])
export const localStops = [
  'camphor',
  'pavilion',
  'loom',
  'kiln',
  'teaIsle',
  'nets',
  'cottage',
  'bamboo',
  'hill',
  'school',
] as const
export type LocalStop = (typeof localStops)[number]
export const isStop = (id: string): id is LocalStop => localStops.some((s) => s === id)
export function neighborhood(p: Point) {
  const x = p.x - west
  if (x >= 1350 && p.y > 806) return 'Tea island'
  if (p.y > 857) return 'South wharf'
  if (p.y > 601) return x > 862 ? 'Willow promenade' : 'Canal crossing'
  if (p.y < 260) return x < 560 ? 'Bamboo heights' : x < 990 ? 'Cinema court' : 'Brewers’ row'
  if (x < 550) return p.y > 512 ? 'Breakfast courtyard' : 'Linen court'
  if (x > 1210) return 'Weavers’ row'
  return p.y >= 535 ? 'Market lane' : 'Camphor square'
}

export const gates = [
  { id: 'tailor', x: 468, y: 396, top: 226, bit: 1, name: 'Linen gate' },
  { id: 'brewer', x: 1005, y: 401, top: 240, bit: 2, name: 'Pear gate' },
] as const
export function gateAt(x: number, y: number) {
  return gates.find((g) => Math.abs(x - west - g.x) < 30 && y >= g.y - 64 && y <= g.y)
}
export function gateKeys(p: Point) {
  const t = (p as Partial<World>).town?.courts
  return (t?.tailor ? 1 : 0) | (t?.brewer ? 2 : 0)
}
type XY = [number, number]
export const paths: [number, ...XY[]][] = [
  // Outer towpath, then the two long lanes linking the courtyards.
  [
    14,
    [148, 581],
    [110, 544],
    [94, 482],
    [37, 397],
    [32, 328],
    [51, 259],
    [79, 217],
    [63, 156],
    [99, 93],
    [200, 65],
    [388, 53],
    [477, 71],
    [618, 48],
    [803, 17],
    [956, 49],
    [1140, 37],
    [1303, 59],
    [1409, 182],
    [1474, 229],
    [1489, 291],
    [1452, 318],
    [1367, 371],
    [1291, 421],
    [1320, 467], // former spur, kept here to recognize older saves
  ],
  [14, [1269, 551], [1362, 561], [1452, 511], [1517, 466]],
  [
    13,
    [1280, 61],
    [1340, 131],
    [1373, 178],
    [1336, 230],
    [1176, 233],
    [1001, 237],
    [817, 255],
    [690, 253],
    [536, 257],
    [456, 220],
    [307, 220],
    [174, 235],
    [71, 224],
  ],
  [11, [475, 67], [469, 136], [476, 232]],
  [10, [1002, 44], [993, 135], [1004, 236]],
  [15, [677, 252], [675, 175], [716, 159]],
  [12, [678, 225], [695, 175], [719, 165]],
  [15, [83, 422], [163, 426], [210, 399]],
  [15, [353, 399], [486, 416], [554, 410], [587, 409], [574, 467], [564, 550], [529, 601]],
  [17, [557, 406], [553, 322], [561, 260]],
  [13, [559, 402], [611, 382], [660, 365], [723, 380], [749, 411], [755, 506]],
  [19, [566, 508], [647, 510], [759, 507], [748, 548]],
  [16, [748, 416], [911, 397], [1019, 405], [1167, 402], [1242, 435], [1259, 541]],
  [14, [1187, 237], [1205, 383], [1217, 408]],
  [15, [1261, 444], [1301, 407], [1347, 366], [1417, 329], [1478, 307]],
  [
    14,
    [144, 582],
    [299, 583],
    [415, 575],
    [551, 559],
    [602, 521],
    [706, 525],
    [766, 563],
    [1174, 560],
    [1345, 557],
  ],
  [16, [400, 578], [400, 659]],
  [13, [404, 581], [509, 588], [546, 599]],
  // Both bridges and both ferryheads stay reachable without invitations.
  [
    22,
    [152, 582],
    [118, 623],
    [87, 704],
    [61, 816],
    [103, 855],
    [152, 879],
    [373, 870],
    [591, 871],
    [819, 864],
    [985, 884],
    [1164, 886],
    [1323, 895],
  ],
  [17, [404, 875], [403, 803]],
  [16, [1335, 542], [1355, 585], [1247, 676], [1134, 760], [984, 853], [949, 886]],
  [12, [978, 859], [1119, 750], [1239, 673], [1355, 571]],
  [
    13,
    [68, 846],
    [23, 894],
    [23, 988],
    [90, 1004],
    [262, 999],
    [479, 1003],
    [730, 1000],
    [953, 1003],
    [1293, 998],
    [1419, 992],
    [1429, 949],
  ],
  [12, [472, 1002], [484, 877]],
  [12, [860, 999], [880, 873]],
  [15, [1101, 1002], [1100, 881]],
  [12, [218, 1003], [205, 879]],
  [12, [1322, 890], [1337, 956], [1420, 956]],
]
export const courts: [number, number, number, number][] = [
  [132, 568, 382, 598],
  [376, 554, 524, 592],
  [341, 396, 456, 418],
  [522, 390, 601, 432],
  [543, 483, 747, 523],
  [725, 494, 761, 547],
  [843, 395, 1174, 413],
  [1225, 421, 1271, 554],
  [753, 549, 1332, 575],
  [548, 514, 746, 566],
  [352, 630, 452, 664],
  [359, 802, 449, 829],
  [80, 866, 810, 883],
  [40, 989, 1460, 1013],
  [100, 218, 439, 241],
  [1006, 218, 1330, 246],
  [661, 151, 715, 247],
  [451, 95, 483, 228],
  [970, 396, 1034, 412],
  // Continuous paving under the camphor and the eaves. The ring,
  // buildings and shop furniture are subtracted below at ground level.
  [547, 307, 788, 411],
  [558, 403, 773, 523],
  [730, 406, 1201, 435],
  [733, 517, 770, 566],
  [1217, 416, 1279, 553],
  [286, 219, 443, 250],
  [417, 408, 555, 437],
  [765, 550, 1195, 581],
  [93, 420, 158, 458],
]
let mask: Uint8Array | undefined
let legacy: Uint8Array | undefined
const width = 1536,
  height = 1024
function drawPaths() {
  const bitmap = new Uint8Array(width * height)
  for (const [x, y, r, b] of courts)
    for (let row = y; row <= b; row++) bitmap.fill(1, row * width + x, row * width + r + 1)
  for (const [radius, first, ...points] of paths) {
    let [x, y] = first
    for (const [u, v] of points) {
      const steps = Math.ceil(Math.hypot(u - x, v - y))
      for (let i = 0; i <= steps; i++) {
        const cx = Math.round(x + ((u - x) * i) / steps),
          cy = Math.round(y + ((v - y) * i) / steps)
        for (let k = -radius; k <= radius; k++) {
          const a = Math.floor(Math.sqrt(radius * radius - k * k))
          bitmap.fill(1, (cy + k) * width + cx - a, (cy + k) * width + cx + a + 1)
        }
      }
      x = u
      y = v
    }
  }
  return bitmap
}
export function streetFree(x: number, y: number, keys = 0) {
  const u = Math.round(x - west),
    v = Math.round(y)
  if (
    keys &&
    gates.some((g) => keys & g.bit && Math.abs(g.x - u) <= 14 && v >= g.top && v <= g.y + 11)
  )
    return true
  return (
    u >= 0 &&
    v >= 0 &&
    u < width &&
    v < height &&
    (mask ??= drawFooting(gates))[v * width + u] === 1
  )
}

// Ground material is only sampled for feedback at a legal point. Standing
// on lawn is just as fast as using a nearby paved path.
export function surfaceAt(p: Point): 'grass' | 'stone' | 'wood' {
  const y = Math.round(p.y)
  if (!outdoors(p)) {
    if (p.x >= 1920) return y >= 393 ? 'wood' : 'stone'
    if (p.x >= 960) return y >= 342 && (p.x < 1351 || p.x > 1533) ? 'wood' : 'stone'
    return y >= 485 ? 'wood' : 'stone'
  }
  const x = Math.round(p.x - west)
  if (y >= canalTop && y < canalBottom && x < 1410) return x < 200 ? 'stone' : 'wood'
  if (
    (Math.abs(y - canalTop) <= 18 || Math.abs(y - canalBottom) <= 18) &&
    Math.abs(x - boardwalkCenter(y <= canalTop ? canalTop : canalBottom)) <= boardwalkHalf(0)
  )
    return 'stone'
  if (x >= walkway.x && x < 1370 && Math.abs(y - walkway.y) <= walkway.half) return 'wood'
  if (x >= 1370 && y >= 884 && y <= 956) return 'stone'
  if (gates.some((g) => Math.abs(g.x - x) <= 18 && y >= g.top && y <= g.y + 15)) return 'stone'
  if (
    townBuildings.some(
      ([, u, v, , d]) => Math.abs(x - u) < 18 && y >= v + d / 2 && y <= v + d / 2 + 23,
    )
  )
    return 'stone'
  return (legacy ??= drawPaths())[y * width + x] ? 'stone' : 'grass'
}

// Only relocate a save if the old walk mask explicitly included this pixel.
export function recoverFooting(p: Point) {
  const x = Math.round(p.x - west),
    y = Math.round(p.y)
  if (!(x >= 0 && x < width && y >= 0 && y < height)) return
  const keys = gateKeys(p)
  if (streetFree(p.x, p.y, keys) || (legacy ??= drawPaths())[y * width + x] !== 1) return
  let nearest: Point | undefined,
    limit = 31
  for (const id of addresses) {
    const at = doorstep(id)
    const d = Math.hypot(p.x - at.x, p.y - at.y)
    if (d < limit) {
      nearest = at
      limit = d
    }
  }
  if (nearest) return nearest
  // Search outwards from the old position, preferring a little clearance.
  for (let radius = 1; radius <= 64; radius++) {
    for (let d = -radius; d <= radius; d++) {
      for (const [dx, dy] of [
        [d, radius],
        [d, -radius],
        [radius, d],
        [-radius, d],
      ]) {
        const u = p.x + dx,
          v = p.y + dy
        if (
          streetFree(u, v, keys) &&
          streetFree(u + 2, v, keys) &&
          streetFree(u - 2, v, keys) &&
          streetFree(u, v + 2, keys) &&
          streetFree(u, v - 2, keys)
        )
          return { x: u, y: v }
      }
    }
  }
}

// Eight-pixel navigation grid with line-of-sight smoothing. Every segment
// is checked at sub-step resolution before being handed to the walking loop.
const unit = 8,
  cols = width / unit,
  rows = height / unit
const cell = (p: Point) => Math.round(p.y / unit) * cols + Math.round((p.x - west) / unit)
const vertex = (i: number) => streetPoint((i % cols) * unit, Math.floor(i / cols) * unit)
// Traverse pixel boundaries, including both sides of exact corners. A
// route must remain clear at any frame rate, even on a fractional step.
export function straight(p: Point, q: Point, keys: number) {
  let x = Math.round(p.x),
    y = Math.round(p.y)
  const endX = Math.round(q.x),
    endY = Math.round(q.y)
  const sx = Math.sign(endX - x),
    sy = Math.sign(endY - y)
  const dx = Math.abs(q.x - p.x),
    dy = Math.abs(q.y - p.y)
  let tx = (0.5 + sx * (x - p.x)) * dy,
    ty = (0.5 + sy * (y - p.y)) * dx
  while (x !== endX || y !== endY) {
    if (y === endY || (x !== endX && tx < ty - 1e-7)) {
      x += sx
      tx += dy
    } else if (x === endX || ty < tx - 1e-7) {
      y += sy
      ty += dx
    } else {
      if (!streetFree(x + sx, y, keys) || !streetFree(x, y + sy, keys)) return false
      x += sx
      y += sy
      tx += dy
      ty += dx
    }
    if (!streetFree(x, y, keys)) return false
  }
  return true
}
// The collision raster is immutable for each combination of opened gates.
// Cache edge visibility lazily across repeated pointer routes and NPC trips.
const edgeCache = new Map<number, Uint8Array>()
const delta = [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -cols - 1]
export function streetRoute(p: Point, q: Point) {
  const keys = gateKeys(p)
  if (!streetFree(q.x, q.y, keys) || !streetFree(p.x, p.y, keys)) return []
  if (straight(p, q, keys)) return [q]
  let points = gridPath(p, q, keys)
  if (!points.length) {
    // A very narrow strip can be connected on foot while missing every
    // grid vertex (e.g. the outside of a stool on the island). Walk out
    // along legal pixels at either end and connect those two approaches.
    const main = new Int32Array(cols * rows).fill(-1)
    gridPath(plaza, undefined, keys, main)
    const a = approach(p, keys, main),
      b = approach(q, keys, main)
    const middle = gridPath(a.at(-1)!, b.at(-1)!, keys)
    if (!middle.length) return []
    points = [...b, ...middle.slice(1, -1), ...a.reverse()]
  }
  const path: Point[] = []
  for (let a = points.length - 1; a > 0;) {
    let b = 0
    while (b < a - 1 && !straight(points[a], points[b], keys)) b++
    path.push(points[b])
    a = b
  }
  return path
}

function approach(p: Point, keys: number, main: Int32Array) {
  const start = Math.round(p.y) * width + Math.round(p.x - west)
  const paths = new Map([[start, [p]]])
  for (const [i, steps] of paths) {
    const at = steps.at(-1)!
    if (main[cell(at)] !== -1 && straight(at, vertex(cell(at)), keys)) return steps
    for (const d of [1, -1, width, -width]) {
      const id = i + d
      if (paths.has(id)) continue
      const next = streetPoint(id % width, Math.floor(id / width))
      if (straight(at, next, keys)) paths.set(id, [...steps, next])
    }
  }
  return [p]
}

function gridPath(
  p: Point,
  q: Point | undefined,
  keys: number,
  parent = new Int32Array(cols * rows).fill(-1),
): Point[] {
  const queue: number[] = []
  const push = (prev: number, from: Point, id: number) => {
    if (id < 0 || id >= parent.length || parent[id] !== -1 || !straight(from, vertex(id), keys))
      return
    parent[id] = prev
    queue.push(id)
  }
  let links = edgeCache.get(keys)
  if (!links) {
    links = new Uint8Array(parent.length)
    edgeCache.set(keys, links)
  }
  for (const d of [0, ...delta]) push(-2, p, cell(p) + d)
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i],
      at = vertex(id)
    if (q && Math.hypot(at.x - q.x, at.y - q.y) < unit * 2 && straight(at, q, keys)) {
      const points = [q]
      for (let j = id; j >= 0; j = parent[j]) points.push(vertex(j))
      points.push(p)
      return points
    }
    let valid = links[id]
    if (!valid) {
      for (let i = 0; i < 8; i++) {
        const next = id + delta[i]
        if (next >= 0 && next < parent.length && straight(at, vertex(next), keys)) valid |= 1 << i
      }
      links[id] = valid
    }
    for (let i = 0; i < 8; i++)
      if (valid & (1 << i)) {
        const next = id + delta[i]
        if (parent[next] !== -1) continue
        parent[next] = id
        queue.push(next)
      }
  }
  return []
}
