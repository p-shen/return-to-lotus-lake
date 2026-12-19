// Physical extents in the 960×540 close views. The illustrated rectangles
// in the Tiled maps remain interaction targets, e.g. the landing includes
// the boat but its collision surface ends at the last timber on the pier.
type Bounds = readonly [left: number, top: number, right: number, bottom: number]
const courtyard: Bounds[] = [
  [0, 0, 370, 241], // shop
  [52, 276, 378, 322], // counter and lanterns
  [52, 276, 82, 296], // west lantern
  [135, 326, 156, 350], // awning post
  [0, 360, 157, 443], // supplier's baskets and planters
  [395, 120, 575, 162],
  [594, 120, 696, 161],
  [719, 120, 900, 161],
  [698, 169, 905, 290], // crops
  [613, 344, 737, 386],
  [774, 344, 898, 386], // tables and stools
  [807, 402, 936, 449],
  [874, 436, 926, 485], // corner planter and tree
  [144, 457, 252, 488],
  [633, 457, 807, 488],
  [390, 469, 417, 498],
  [529, 469, 555, 498],
]
const canal: Bounds[] = [
  [49, 22, 390, 191], // bookbindery
  [54, 179, 160, 221],
  [302, 179, 405, 220],
  [462, 75, 514, 132],
  [419, 148, 565, 198],
  [572, 84, 841, 141],
  [585, 130, 864, 206],
  [841, 75, 900, 129], // fruit tree
  [433, 375, 527, 413], // bench on the bridge
]
const market: Bounds[] = [
  [17, 58, 306, 235],
  [361, 50, 617, 234],
  [665, 57, 939, 234],
  [18, 220, 118, 262],
  [203, 217, 299, 261], // timber and bench
  [372, 221, 433, 260],
  [494, 218, 618, 263], // stools and service window
  [693, 216, 743, 263],
  [838, 216, 920, 263],
  [307, 143, 347, 183],
  [624, 143, 664, 183],
]

function clear(x: number, y: number, items: Bounds[]) {
  for (const [left, top, right, bottom] of items)
    if (x >= left && x <= right && y >= top && y <= bottom) return false
  return true
}
const sides = [
  [19, 926],
  [50, 900],
  [24, 930],
] as const
const oldSides = [
  [90, 914],
  [68, 875],
  [30, 920],
] as const
export function laneExit(x: number, dx: number) {
  const area = Math.floor(x / 960)
  const local = x - area * 960
  const side = dx > 0 ? 1 : 0
  // Keep positions exactly at an old district exit usable on load. A
  // new arrival can continue past that line onto the wider pavement.
  return Math.abs(local - sides[area][side]) < 5 || local === oldSides[area][side]
}
export function closeGround(x: number, y: number) {
  if (x >= 1920) {
    x -= 1920
    return (
      ((x >= sides[2][0] && x <= sides[2][1] && y >= 70 && y <= 380) ||
        (x >= 79 && x <= 369 && y >= 380 && y <= 458)) &&
      clear(x, y, market)
    )
  }
  if (x >= 960) {
    x -= 960
    return (
      ((x >= sides[1][0] && x <= sides[1][1] && y >= 88 && y <= 336) ||
        (y >= 336 &&
          ((x >= 92 && x <= 270 && y <= 442) ||
            (x >= 415 && x <= 549 && y <= 498) ||
            (x >= 660 && x <= 792 && y <= 418)))) &&
      clear(x, y, canal)
    )
  }
  return (
    ((x >= sides[0][0] && x <= sides[0][1] && y >= 134 && y <= 475) ||
      (x >= 420 && x <= 526 && y >= 475 && y <= 498)) &&
    clear(x, y, courtyard)
  )
}
