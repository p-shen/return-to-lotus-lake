import {
  townBuildings,
  townTrees,
  canalTop,
  canalBottom,
  promenade,
  boardwalkCenter,
  boardwalkHalf,
  marketPier,
  ferryPiers,
  island,
  walkway,
  bridgeCenter,
} from '../sim/terrain'
import { gateway } from './canalModels'
import { neighborhood } from './neighborhood'
import { calendar, type Season } from '../sim/calendar'
import { gateKeys, gates, paths, courts, type Address } from '../sim/streets'
import type { Decorate, Kit } from './kit'

const W = 1536,
  H = 1024
const gold = 0xf9bb4d,
  porcelain = 0xffebc9,
  red = 0xc83a26,
  ink = 0x483127
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0')

// Keep the edges of the camera on finished scenery. The vertical faces
// sit outside the legal foot area and leave both canal mouths open.
function outerBank({ f, box, pole, orb }: Kit, season: Season) {
  box(f.lake, W / 2, H / 2, -18, W + 440, 20, H + 440)
  function edge(x: number, y: number, length: number, vertical = false) {
    const count = Math.ceil(length / 30)
    const piece = length / count
    box(0x7c7468, x, y, -4, vertical ? 8 : length, 13, vertical ? length : 8)
    for (let i = 0; i < count; i++) {
      const a = piece * (i + 0.5) - length / 2
      const u = vertical ? x : x + a,
        v = vertical ? y + a : y
      box(
        i % 3 ? 0xc5b59b : 0xd7c5a8,
        u,
        v,
        3,
        vertical ? 10 : piece - 0.9,
        3,
        vertical ? piece - 0.9 : 10,
      )
      if (i % 4 === 0) box(0xa3977f, u, v, 5, 10, 9, 10)
    }
  }
  for (const y of [0, H]) edge(W / 2, y, W)
  for (const [x, begin, end] of [
    [0, 0, canalTop],
    [0, canalBottom, H],
    [W, 0, canalTop],
    [W, 975, H],
  ]) {
    edge(x, (begin + end) / 2, end - begin, true)
  }
  let seed = 193
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 440; i++) {
    const side = i % 4
    const distance = 16 + rand() * 79
    const x = side < 2 ? rand() * (W + 98) - 49 : side === 2 ? -distance : W + distance
    const y = side < 2 ? (side === 0 ? -distance : H + distance) : rand() * H
    box(i % 5 ? 0x7bc9bc : 0x27666d, x, y, -7.7, 3 + rand() * 18, 0.4, 1.2)
    if (i % 11) continue
    for (let k = 0; k < 4; k++) {
      const u = x + rand() * 19 - 9,
        v = y + rand() * 19 - 9
      const size = 9 + rand() * 13
      pole(k % 2 ? 0x7fae48 : 0x98c24e, u, v, -6.91 + k * 0.25, size, 1.04, size * 0.86)
      if (k === 3 && season !== 'winter') {
        for (let j = 0; j < 6; j++) {
          orb(0xffafaa, u + Math.cos(j * 1.05) * 3, v + Math.sin(j * 1.05) * 3, -3, 5, 6, 4)
        }
        orb(gold, u, v, -1, 5, 4, 5)
      }
    }
  }
}

function surface({ floor, f, box, pole, orb, backdrop }: Kit, keys: number, season: Season) {
  let seed = 701
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')!
  function oval(x: number, y: number, rx: number, ry: number, fill: string, angle = 0) {
    g.fillStyle = fill
    g.beginPath()
    g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = { spring: '#a8c76e', summer: '#8fb44f', autumn: '#cc9a48', winter: '#dbe5dc' }[
    season
  ]
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 4000; i++) {
    const x = random() * W,
      y = random() * H
    oval(x, y, 24 * random(), 13 * random(), i % 2 ? '#3e653719' : '#ffffaa27')
    for (let k = -1; k <= 1; k++) oval(x + k * 2, y, 1.2, 2 + random() * 2, '#43613a42', k * 0.52)
    if (i % 7 === 0) oval(x + 2, y - 3, 2, 2, i % 5 ? '#fff0ad' : '#ff9480')
  }
  // Paths are a surface finish. Grass on both sides stays walkable. Draw
  // the coping first so overlapping paths do not leave lines at junctions.
  const tile = document.createElement('canvas')
  tile.width = 264
  tile.height = 192
  const t = tile.getContext('2d')!
  t.fillStyle = '#ad8866'
  t.fillRect(0, 0, tile.width, tile.height)
  for (let y = 0; y < tile.height; y += 12) {
    for (let x = y % 24 ? -11 : 0; x < tile.width; x += 22) {
      t.fillStyle = hex(f.stone)
      t.fillRect(x, y, 21.4, 11.4)
      t.fillStyle = random() < 0.6 ? '#ffefc643' : '#ad64352a'
      t.fillRect(x, y, 21.4, 11.4)
      t.fillStyle = '#fff4cd7a'
      t.fillRect(x, y, 21.4, 1)
    }
  }
  const stone = g.createPattern(tile, 'repeat')!
  g.lineJoin = 'round'
  g.lineCap = 'round'
  for (const edge of [2, 0]) {
    g.fillStyle = g.strokeStyle = edge ? '#a28564' : stone
    for (const [r, [x, y], ...points] of paths) {
      g.beginPath()
      g.moveTo(x, y)
      for (const [u, v] of points) g.lineTo(u, v)
      g.lineWidth = 2 * (r + edge)
      g.stroke()
    }
    for (const [x, y, right, bottom] of courts)
      g.fillRect(x - edge, y - edge, right - x + edge * 2, bottom - y + edge * 2)
    for (const [, x, y, , d] of townBuildings)
      g.fillRect(x - 17 - edge, y + d / 2, 34 + edge * 2, 23 + edge)
    for (const { x, y, top } of gates) g.fillRect(x - 18, top, 36, y - top + 15)
  }
  for (const [site, x, y, , depth] of townBuildings) {
    const front = y + depth / 2
    box(0xa38667, x, front + 4, 1, 32, 2, 8, site)
    box(0xe5c893, x, front + 3, 2.5, 32, 3, 6, site)
  }
  // Vine trellises enclose the two shortcut yards. An explicit latch at
  // the far end explains why a locked yard also stops a northbound walk.
  for (const { x, y, top, bit } of gates) {
    for (const side of [-1, 1]) {
      const u = x + side * 28
      box(f.wood, u, (top + y) / 2, 5, 16, 10, y - top - 10)
      for (let v = top + 8; v < y; v += 13) {
        orb(v % 2 ? f.leaves[1] : f.leaves[2], u, v, 14, 18, 16, 22)
        orb(v % 3 ? f.cloth : gold, u + side * 4, v, 22, 5, 4, 5)
      }
    }
    if (!backdrop && !(keys & bit)) {
      for (const h of [6, 17]) box(f.wood, x, top + 2, h, 48, 4, 5)
      for (let d = -20; d <= 20; d += 10) box(f.wood, x + d, top + 2, 11, 4, 22, 4)
    }
  }
  // The tailor’s second drying rail stands between the garden and the yard.
  box(f.wood, 230, 279, 34, 117, 3, 3, 'tailor')
  for (const u of [174, 286]) pole(f.wood, u, 279, 18, 5, 36, 5, 'tailor')
  for (let i = 0; i < 6; i++) {
    const x = 185 + i * 18
    box(i % 2 ? 0x32567b : porcelain, x, 279, 23, 16, 23, 3, 'tailor')
    box(f.cloth, x, 279, 15, 16, 2, 3.5, 'tailor')
  }
  for (const x of [647, 707]) {
    box(f.stone, x, 234, 6, 24, 12, 12, 'screen')
    for (const dx of [-7, 0, 7]) {
      orb(f.leaves[2], x + dx, 234, 14, 11, 9, 13, 'screen')
      orb(dx ? porcelain : f.cloth, x + dx, 234, 19, 6, 6, 6, 'screen')
    }
  }
  const water = g.createLinearGradient(0, 615, 0, 850)
  water.addColorStop(0, '#28596a')
  water.addColorStop(0.22, hex(f.lake))
  water.addColorStop(0.87, hex(f.lake))
  water.addColorStop(1, '#82bea0')
  g.fillStyle = water
  g.fillRect(0, canalTop, W, canalBottom - canalTop)
  g.fillRect(walkway.x, canalBottom, W - walkway.x, 975 - canalBottom)
  if (!backdrop) {
    // Fade the shaded shallows into open water at both canal mouths.
    for (const [x, edge, end] of [
      [0, 73, canalBottom],
      [W, W - 73, 975],
    ]) {
      const mouth = g.createLinearGradient(x, 0, edge, 0)
      mouth.addColorStop(0, hex(f.lake))
      mouth.addColorStop(1, hex(f.lake) + '00')
      g.fillStyle = mouth
      g.fillRect(x, canalTop, edge - x, end - canalTop)
    }
  }
  for (let i = 0; i < 2000; i++) {
    oval(
      random() * W,
      621 + random() * 219,
      random() * 11,
      0.45 + random(),
      i % 4 ? '#b2fff536' : '#11566937',
    )
  }
  for (const [cx, cy] of [
    [224, 725],
    [275, 797],
    [619, 733],
    [840, 677],
    [938, 765],
    [1332, 759],
    [1490, 710],
  ]) {
    for (let i = 0; i < 38; i++) {
      const x = cx + random() * 110 - 55,
        y = cy + random() * 96 - 48,
        r = 4 + random() * 9
      oval(x + 1, y + 2, r, r * 0.77, '#0f585474')
      g.fillStyle = i % 3 ? '#73ac43' : '#acc946'
      g.beginPath()
      g.moveTo(x, y)
      g.ellipse(x, y, r, r * 0.75, i, 0.38, 6.29)
      g.fill()
      if (season !== 'winter' && i % 8 === 0) {
        for (let j = 0; j < 7; j++)
          oval(
            x + Math.sin(j * 0.9) * 4,
            y + Math.cos(j * 0.9) * 4,
            2.8,
            5,
            j % 2 ? '#ffd2c9' : '#fc8b95',
            -j * 0.9,
          )
        oval(x, y, 2, 2, '#ffcf3c')
      }
    }
  }
  // Stone banks and the curving bridge use the same cross-sections as
  // walking. A shadow under the coping marks a visible step down to water.
  for (const [y, extent] of [
    [canalTop - 6, W],
    [canalBottom, walkway.x],
    [975, W - walkway.x],
  ]) {
    const start = y === 975 ? walkway.x : 0
    g.fillStyle = '#154f4f66'
    g.fillRect(start, y + (start || y === canalBottom ? -2 : 4), extent, 6)
    for (let x = start; x < start + extent; x += 26) {
      const n = Math.min(26, start + extent - x)
      g.fillStyle = '#786c58'
      g.fillRect(x, y, n, 6)
      g.fillStyle = '#c8bba0'
      g.fillRect(x, y, n - 1, 4)
    }
  }
  g.fillStyle = stone
  g.beginPath()
  for (const y of [canalTop - 6, 704, canalBottom + 6]) g.lineTo(bridgeCenter(y) - 33, y)
  for (const y of [canalBottom + 6, 704, canalTop - 6]) g.lineTo(bridgeCenter(y) + 33, y)
  g.fill()

  oval(island.x, island.y, island.rx + 2, island.ry + 3, '#406c5e')
  oval(island.x, island.y, island.rx, island.ry, '#bba278')
  oval(
    island.x,
    island.y,
    island.rx - 4,
    island.ry - 4,
    season === 'winter' ? '#dde5da' : '#91b74d',
  )
  oval(island.x, island.y + 29, 72, 46, '#a28564')
  g.fillStyle = stone
  g.fill()

  function decks(x: number, y: number, length: number, half: number, angle = 0) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.fillStyle = '#794329'
    g.fillRect(-length / 2, -half, length, half * 2)
    const pieces = Math.round(length / 10)
    const w = length / pieces
    for (let i = 0; i < pieces; i++) {
      const u = i * w - length / 2
      g.fillStyle = i % 3 ? '#db924e' : '#eda95c'
      g.fillRect(u + 0.5, -half + 2, w - 1, half * 2 - 4)
      g.fillStyle = '#ffdc8f'
      g.fillRect(u + 1, -half + 2, 1, half * 2 - 4)
      for (const side of [-1, 1]) oval(u + w / 2, side * (half - 6), 1.2, 1.2, '#774628')
    }
    g.restore()
  }
  for (const { left, right, top, bottom } of [
    ...ferryPiers,
    { ...marketPier, top: canalTop, bottom: marketPier.end },
  ]) {
    decks((left + right) / 2, (top + bottom) / 2, bottom - top, (right - left) / 2, Math.PI / 2)
  }
  decks(walkway.x + 42, walkway.y, 84, walkway.half)
  // Clip the ends to the two shorelines. Rotating a rectangle without
  // clipping formerly extended boards into the grass and across the road.
  g.save()
  g.beginPath()
  g.rect(0, canalTop, W, canalBottom - canalTop)
  g.clip()
  decks(promenade.x, promenade.y, 668, promenade.half, -Math.atan(promenade.slope))
  g.restore()
  // Landing stones join the whole width of the boardwalk to each bank.
  for (const [y, side] of [
    [canalTop, -1],
    [canalBottom, 1],
  ]) {
    const half = boardwalkHalf(0)
    g.fillStyle = stone
    g.fillRect(boardwalkCenter(y) - half, y - 9 + side * 9, half * 2, 18)
  }
  g.save()
  g.translate(668, 514)
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6)
    oval(0, 23, 3, 8, hex(f.cloth))
    oval(0, 34, 1.5, 1.5, '#df9131')
  }
  g.restore()
  floor(canvas, W, H)
}

export const districtTown: Decorate = (kit, w) => {
  const { house, tree, box, pole, orb, f } = kit
  const { season, festival } = calendar(w)
  const keys = gateKeys(w)
  surface(kit, keys, season)
  if (!kit.backdrop) outerBank(kit, season)
  neighborhood(kit, w)
  for (const building of townBuildings) house(...building)
  function lantern(x: number, y: number, z: number, site: Address, color = red) {
    pole(ink, x, y, z + 7, 2, 7, 2, site)
    orb(color, x, y, z, 10, 12, 10, site)
    for (const d of [-5, 5]) pole(gold, x, y, z + d, 6, 2, 6, site)
    pole(red, x, y, z - 9, 2, 7, 2, site)
  }
  function seat(site: Address, x: number, y: number, width: number) {
    for (const dx of [-0.38, 0.38]) box(ink, x + dx * width, y, 4, 3, 8, 10, site)
    for (const d of [-4, 0, 4]) box(0xc68141, x, y + d, 8, width, 2, 3.6, site)
  }
  function table(site: Address, x: number, y: number) {
    pole(ink, x, y, 7, 8, 14, 8, site)
    pole(0xd89149, x, y, 14, 30, 3, 30, site)
    for (const dx of [-8, 8]) {
      pole(porcelain, x + dx, y, 17, 7, 4, 7, site)
      pole(f.cloth, x + dx, y, 19, 6, 1, 6, site)
      pole(f.wood, x + dx * 2.7, y, 5, 10, 10, 10, site)
    }
    orb(0xb3522b, x, y + 6, 19, 8, 8, 8, site)
    pole(gold, x, y + 6, 23, 3, 2, 3, site)
  }
  function crops(site: Address, x: number, y: number, rows: number) {
    for (let i = 0; i < rows; i++) {
      const v = y + i * 22
      box(f.wood, x, v, 2, 110, 5, 18, site)
      box(0x603321, x, v, 4, 106, 3, 15, site)
      for (let j = 0; j < 13; j++) {
        const u = x + j * 8 - 48
        for (const s of [-1, 1])
          orb(i % 2 ? 0x74a734 : 0x8ac449, u + s * 1.7, v, 8 + ((j + i) % 3), 5, 10, 8, site)
        if (j % 4 === 0) orb(i % 2 ? red : gold, u, v + 3, 10, 5, 6, 5, site)
      }
    }
  }
  // Breakfast courtyard and the market. Doorways face the lake.
  for (const x of [1172, 1194]) {
    pole(f.wood, x, 541, 7, 15, 14, 15, 'roastery')
    pole(0xc07c43, x, 541, 16, 20, 5, 20, 'roastery')
    pole(ink, x, 541, 19, 17, 2, 17, 'roastery')
    for (let j = -2; j <= 2; j++)
      orb(0x845535, x + j * 3, 541 + (j % 2) * 2, 20, 3, 2, 4, 'roastery')
  }
  table('terrace', 330, 549)
  table('terrace', 336, 506)
  for (let i = 0; i < 3; i++) {
    const x = 172 + i * 18
    pole(0xf6b64e, x, 539, 9, 16, 18, 16, 'counter')
    for (const z of [5, 11, 17]) pole(0xb46d2c, x, 539, z, 17, 1, 17, 'counter')
    pole(ink, x, 539, 20, 4, 3, 4, 'counter')
  }
  crops('garden', 132, 297, 5)
  crops('allotment', 1105, 301, 4)
  tree(1120, 282, 76, false, 'allotment')
  // The camphor is ringed with a stone seat, leaving a chess board at its foot.
  for (const [diameter, z] of [
    [127, 3],
    [119, 9],
  ])
    pole(z === 3 ? 0x918571 : 0xc0b6a3, 670, 452, z, diameter, 6, diameter * 0.62, 'camphor')
  tree(670, 450, 148, false, 'camphor')
  box(0xe6b46a, 642, 480, 12, 20, 4, 19, 'camphor')
  for (let i = -3; i <= 3; i++) {
    box(ink, 642 + i * 2.6, 480, 14.1, 0.35, 0.3, 17, 'camphor')
    box(ink, 642, 480 + i * 2.6, 14.1, 17, 0.3, 0.35, 'camphor')
    pole(i % 2 ? red : ink, 642 + i * 2.6, 480 + (((i * i) % 5) - 2) * 2.6, 15, 2, 1, 2, 'camphor')
  }
  // Northern lanes, cinema, drying cloth and the two gates.
  for (let j = -2; j <= 2; j++) {
    const x = [1043, 1057, 1103, 1117, 1131][j + 2]
    orb(j % 2 ? f.cloth : porcelain, x, 199, 9, 15, 18, 15, 'kiln')
    pole(j % 2 ? porcelain : f.cloth, x, 199, 18, 10, 4, 10, 'kiln')
    pole(ink, x, 199, 20, 7, 1, 7, 'kiln')
  }
  seat('bindery', 1250, 377, 60)
  for (let j = 0; j < 4; j++) {
    const x = 1229 + j * 14
    box(porcelain, x, 377, 12, 11, 6, 12, 'bindery')
    box(f.cloth, x, 377, 15, 12, 1, 13, 'bindery')
    box(porcelain, x + 3, 377, 16, 2, 1, 8, 'bindery')
  }
  for (const [x, y, site] of [[1442, 453, 'loom']] as const) {
    for (const dx of [-54, 54]) pole(f.wood, x + dx, y, 24, 4, 48, 4, site)
    box(ink, x, y, 46, 116, 2, 2, site)
    for (let j = -2; j <= 2; j++) {
      box(j % 2 ? f.cloth : porcelain, x + j * 20, y, 31, 18, 32, 2, site)
      for (let i = 0; i < 3; i++)
        box(j % 2 ? porcelain : f.cloth, x + j * 20, y + 1.2, 19 + i * 2, 18, 1, 0.5, site)
    }
  }
  if (!kit.backdrop)
    for (const { x, y, id, bit } of gates) {
      const open = !!(keys & bit)
      const gate = gateway(f, open)
      gate.position.set(x, 0, y)
      if (!open) gate.userData.site = id
      kit.group.add(gate)
    }
  box(ink, 794, 81, 46, 155, 86, 8, 'screen')
  box(porcelain, 794, 86, 47, 145, 73, 4, 'screen')
  orb(0xf9943e, 831, 89, 65, 25, 25, 2, 'screen')
  for (let j = 0; j < 3; j++) seat('screen', 795, 117 + j * 31, 121)
  // South bank and the ferry. Leave the centre channel clear for crossings.
  seat('bench', 181, 838, 86)
  seat('bank', 819, 600, 85)
  table('teaIsle', 1479, 909)
  for (const x of [158, 751]) {
    const site = x === 158 ? 'nets' : 'landing'
    for (let j = -6; j <= 6; j++) {
      const beam = 33 - j * j * 0.77
      box(j % 2 ? 0xac6431 : 0xc58349, x + j * 8, 805, 2, 8, 4, beam, site)
      for (const d of [-1, 1])
        box(f.wood, x + j * 8, 805 + (d * beam) / 2, 6, 8, 8 + j * j * 0.27, 3, site)
      if (j % 3 === 0) box(0xd89448, x + j * 8, 805, 9, 6, 3, beam, site)
    }
    pole(ink, x, 837, 13, 6, 26, 6, site)
  }
  for (const [id, x, y] of [
    ['northFerry', 402, 646],
    ['southFerry', 403, 815],
    ['quay', 506, 620],
  ] as const) {
    for (const dx of [-44, 44]) {
      pole(f.wood, x + dx, y, 19, 7, 38, 7, id)
      lantern(x + dx, y, 47, id)
    }
  }
  for (let i = 0; i < 8; i++) {
    const y = 643 + 22 * i,
      x = y < 704 ? 87 + (704 - y) * 0.38 : 87 - (y - 704) * 0.23
    for (const d of [-32, 32]) {
      pole(f.stone, x + d, y, 11, 8, 22, 8, 'bridge')
      orb(porcelain, x + d, y, 24, 9, 9, 9, 'bridge')
      box(0xbeaa91, x + d, y, 15, 4, 5, 24, 'bridge', y < 704 ? -0.36 : -0.23)
    }
  }
  // Keep the entire walking lane clear. The benches face the water.
  const slope = Math.atan(0.72)
  for (const [x, y] of [
    [1050, 762],
    [1190, 661],
  ]) {
    for (const d of [-1, 1]) {
      const u = x + d * 17 * Math.cos(slope),
        v = y - d * 17 * Math.sin(slope)
      box(f.wood, u, v, 5, 4, 10, 9, 'gallery', slope)
    }
    for (let j = -1; j <= 1; j++)
      box(0xc27843, x + j * 2, y + j * 2.8, 10, 48, 2, 3.18, 'gallery', slope)
    box(f.wood, x - 3, y - 4, 17, 48, 12, 2, 'gallery', slope)
  }
  for (let j = -3; j <= 3; j++) {
    const x = 1113 + j * 42,
      y = 706 - j * 42 * 0.72
    pole(f.wood, x, y, 10, 5, 20, 5, 'gallery')
    if (j < 3) box(0xbd7334, x + 21, y - 15.12, 16, 52, 4, 2, undefined, slope)
    if (j % 2 === 0) {
      pole(ink, x, y, 26, 3, 52, 3, 'gallery')
      lantern(x, y, 58, 'gallery')
    }
  }
  tree(1301, 604, 72, false, 'gallery')
  tree(1079, 867, 69, false, 'gallery')
  if (festival || w.town?.lane.visits.joinery) {
    for (let j = 0; j < 14; j++)
      lantern(
        790 + j * 31,
        550,
        55 + 6 * Math.cos(j * 0.93),
        'joinery',
        w.town?.lane.visits.joinery?.choice ? f.cloth : red,
      )
  }
  for (const [x, y, h] of townTrees) {
    tree(x, y, h, season === 'spring' || x === 515 || x === 1176)
  }
}
