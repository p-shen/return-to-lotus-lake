import type { Address } from './streets'

// Town coordinates. The size here is the solid ground floor, before eaves.
// Both map renderers use this same list, including the mature trees.
export const townBuildings: [Address, number, number, number, number, number, string][] = [
  ['counter', 228, 474, 133, 101, 110, '早点'],
  ['supplier', 475, 488, 114, 98, 88, '粮油'],
  ['joinery', 850, 485, 117, 88, 88.2, '木工'],
  ['noodleHouse', 993, 491, 118, 96, 94, '米粉'],
  ['roastery', 1144, 488, 114, 90, 115, '咖啡'],
  ['bamboo', 167, 159, 100, 108, 85, '风筝'],
  ['school', 334, 143, 166, 120, 121, '小学'],
  ['tailor', 358, 306, 143, 84, 99, '裁缝'],
  ['kiln', 1080, 130, 93, 110, 89, '陶坊'],
  ['brewer', 1205, 143, 145, 126, 108, '酒坊'],
  ['pavilion', 1463, 115, 89, 77, 110, '风亭'],
  ['hill', 1390, 267, 75, 68, 113, '琴室'],
  ['bindery', 1290, 315, 91, 101, 97, '书坊'],
  ['loom', 1462, 406, 102, 91, 109, '织坊'],
  ['nets', 107, 935, 108, 88, 85, '渔家'],
  ['cottage', 354, 931, 143, 92, 95, '水居'],
  ['landing', 706, 928, 163, 88, 89, '船厂'],
  ['teaIsle', 1422, 846, 118, 78, 96, '茶舍'],
  ['binderHome', 1319, 465, 81, 79, 80, '书香居'],
  ['boatHome', 985, 929, 122, 84, 84, '湖畔居'],
]

export const townTrees = [
  [46, 516, 73],
  [175, 361, 67],
  [242, 309, 81],
  [515, 313, 75],
  [852, 321, 90],
  [909, 329, 77],
  [951, 290, 60],
  [559, 184, 81],
  [600, 138, 79],
  [510, 121, 68],
  [924, 137, 89],
  [1389, 493, 72],
  [601, 593, 62],
  [712, 591, 54],
  [264, 864, 54],
  [543, 929, 71],
  [1067, 914, 66],
  [1176, 942, 79],
  [1261, 954, 66],
]

// Explicit land and structures replace "walk on the painted pixels" logic.
// The inset is the horizontal clearance for a character's shoes. The deck
// and the island round their corners at the same points in both views.
export const canalTop = 615,
  canalBottom = 845
export const promenade = { x: 1140, y: 744, slope: 0.72, half: 49 }
export const walkway = { x: 1298, y: 947, half: 24 }
export const island = { x: 1420, y: 885, rx: 105, ry: 90 }
export const marketPier = { left: 463, right: 549, end: 667 }
export const ferryPiers = [
  { left: 349, right: 455, top: canalTop, bottom: 673 },
  { left: 351, right: 455, top: 788, bottom: canalBottom },
]
export const bridgeCenter = (y: number) => 87 + (704 - y) * (y < 704 ? 0.38 : 0.23)
export function boardwalkCenter(y: number) {
  return promenade.x + (promenade.y - y) / promenade.slope
}
export const boardwalkHalf = (inset: number) =>
  ((promenade.half - inset) * Math.hypot(1, promenade.slope)) / promenade.slope

// Actual shopfronts can be approached independently of the owner's usual
// outdoor meeting place. Keep the existing address and save coordinates.
export const entrances = townBuildings.map(([site, x, y, , depth]) => ({
  site,
  x,
  y: y + depth / 2 + 22,
}))

const width = 1536,
  height = 1024
export function drawFooting(gates: readonly { x: number; y: number; top: number; bit: number }[]) {
  const shoes = 6
  const feet = new Uint8Array(width * height)
  function span(y: number, left: number, right: number, solid = 1) {
    const start = y * width
    feet.fill(solid, start + Math.ceil(left), start + Math.floor(right) + 1)
  }
  for (let y = 10; y < height - 8; y++) {
    if (y <= canalTop - shoes || y >= 975 + shoes) {
      span(y, 8, width - 8)
      continue
    }
    if (y >= canalBottom + shoes) span(y, 8, walkway.x - shoes)
    if (Math.abs(y - island.y) <= island.ry - shoes) {
      const r = (island.rx - shoes) * Math.sqrt(1 - ((y - island.y) / (island.ry - shoes)) ** 2)
      span(y, island.x - r, island.x + r)
    }
    if (Math.abs(y - walkway.y) <= walkway.half - shoes) span(y, walkway.x - shoes, island.x)
    if (y > canalBottom + shoes) continue
    const a = boardwalkCenter(y),
      r = boardwalkHalf(shoes)
    span(y, a - r, a + r)
    const b = bridgeCenter(y)
    span(y, b - 23, b + 23)
    for (const { left, right, top, bottom } of ferryPiers) {
      if (
        y >= (top === canalTop ? top - shoes : top + shoes) &&
        y <= (bottom === canalBottom ? bottom + shoes : bottom - shoes)
      )
        span(y, left + shoes, right - shoes)
    }
    if (y <= marketPier.end - shoes) span(y, marketPier.left + shoes, marketPier.right - shoes)
  }
  function wall(x: number, y: number, w: number, h: number, pad = shoes) {
    for (let row = Math.ceil(y - h / 2 - pad); row <= y + h / 2 + pad; row++)
      span(row, x - w / 2 - pad, x + w / 2 + pad, 0)
  }
  function circle(x: number, y: number, rx: number, ry = rx) {
    for (let v = -ry; v <= ry; v++) {
      const r = rx * Math.sqrt(1 - (v / ry) ** 2)
      span(y + v, x - r, x + r, 0)
    }
  }
  for (const [id, x, y, w, h] of townBuildings) {
    wall(x, y, w, h)
    wall(x, y + h / 2 + 4, 32, 8, 5)
    if (['tailor', 'joinery', 'brewer', 'noodleHouse'].includes(id)) {
      const side = w / 2 - 17
      for (const dir of [-1, 1]) wall(x + dir * (17 + side / 2), y + h / 2 + 6, side, 12)
    }
  }
  for (const [x, y, h] of townTrees) circle(x, y, Math.round(h * 0.077) + shoes)
  circle(1301, 604, 12)
  circle(1079, 867, 12)
  circle(982, 43, 9)
  circle(670, 452, 69, 45)
  circle(1120, 282, 12)
  // Two low terraces, crop beds, stock outside the shops and the loom.
  for (const [x, y] of [
    [330, 549],
    [336, 506],
    [1479, 909],
  ]) {
    circle(x, y, 21)
    for (const side of [-1, 1]) circle(x + side * 22, y, 11)
  }
  wall(230, 279, 117, 6)
  wall(132, 341, 110, 106)
  wall(1105, 334, 110, 84)
  wall(190, 539, 56, 18)
  wall(1183, 541, 41, 16)
  wall(1050, 199, 29, 15)
  wall(1117, 199, 43, 15)
  wall(1250, 377, 60, 11)
  for (const x of [1388, 1496]) circle(x, 453, 8)
  // The footprints remain constant as residents improve these spaces.
  wall(1235, 470, 49, 21)
  wall(1474, 294, 63, 25)
  wall(591, 542, 48, 20)
  wall(215, 938, 49, 28)
  wall(494, 934, 46, 31)
  wall(839, 927, 53, 29)
  // Cinema benches, waterside seats and street furniture.
  for (const x of [647, 707]) wall(x, 234, 24, 12)
  wall(794, 81, 155, 8)
  for (let j = 0; j < 3; j++) wall(795, 117 + j * 31, 121, 11)
  wall(181, 838, 86, 11)
  wall(819, 600, 85, 11)
  for (const [x, y] of [
    [402, 646],
    [403, 815],
    [506, 620],
  ])
    for (const s of [-1, 1]) circle(x + s * 44, y, 10)
  for (const [x, y] of [
    [1050, 762],
    [1190, 661],
  ]) {
    for (let v = -29; v <= 29; v++)
      for (let u = -32; u <= 32; u++) {
        if (Math.abs(u - 0.72 * v) < 37 && Math.abs(v + 0.72 * u) < 13.55)
          feet[(y + v) * width + x + u] = 0
      }
  }
  for (const gate of gates) {
    const n = gate.y - gate.top
    wall(gate.x, gate.top + n / 2, 68, n, 0)
    for (const side of [-1, 1]) {
      wall(gate.x + side * 28, gate.top + n / 2, 16, n - 10, shoes)
    }
    wall(gate.x, gate.y, 54, 8)
  }
  return feet
}
