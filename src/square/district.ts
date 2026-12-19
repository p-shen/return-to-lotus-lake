import { gateway } from './canalModels'
import { calendar, type Season } from '../sim/calendar'
import { gateKeys, gates, streetFree, west, type Address } from '../sim/streets'
import type { Decorate, Kit } from './kit'

const W = 1536,
  H = 1024
const gold = 0xf9bb4d,
  porcelain = 0xffebc9,
  red = 0xc83a26,
  ink = 0x483127
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0')

// Clip the paving to the simulation's shoe clearance, including the two
// shortcuts. The stone surround sits outside this line, in the planting.
function paving(keys: number) {
  const path = new Path2D()
  for (let y = 0; y < H; y++) {
    let left = -1
    for (let x = 0; x <= W; x++) {
      if (streetFree(x + west, y, keys)) {
        if (left < 0) left = x
      } else if (left >= 0) {
        path.rect(left, y, x - left, 1)
        left = -1
      }
    }
  }
  return path
}

function surface({ floor, f }: Kit, keys: number, season: Season) {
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
  const water = g.createLinearGradient(0, 615, 0, 850)
  water.addColorStop(0, '#28596a')
  water.addColorStop(0.22, hex(f.lake))
  water.addColorStop(0.87, hex(f.lake))
  water.addColorStop(1, '#82bea0')
  g.fillStyle = water
  g.fillRect(0, 615, W, 230)
  g.fillRect(1298, 830, 238, 144)
  oval(1420, 886, 76, 69, '#95b948')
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
    [235, 695],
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
  for (const y of [609, 845]) {
    for (let x = 0; x < 1298; x += 26) {
      g.fillStyle = '#7d7358'
      g.fillRect(x, y, 26, 6)
      g.fillStyle = '#c0b697'
      g.fillRect(x, y, 25, 4)
    }
  }
  // Darker decking beneath the occupied benches. The light planks on the
  // free side of the table follow the walk mask precisely.
  g.save()
  g.translate(1128, 723)
  g.rotate(-0.624)
  for (let x = -147; x < 147; x += 7) {
    g.fillStyle = x % 14 ? '#9e5630' : '#ae6837'
    g.fillRect(x, -28, 7, 60)
  }
  g.restore()
  const paths = paving(keys)
  g.save()
  g.lineWidth = 6
  g.strokeStyle = '#998159'
  g.stroke(paths)
  g.clip(paths)
  g.fillStyle = '#b18c6b'
  g.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 12) {
    for (let x = y % 24 ? -11 : 0; x < W; x += 22) {
      g.fillStyle = hex(f.stone)
      g.fillRect(x, y, 21.5, 11.5)
      g.fillStyle = random() < 0.6 ? '#fff3cf44' : '#ac60381a'
      g.fillRect(x, y, 21.5, 11.5)
      g.fillStyle = '#fff3c777'
      g.fillRect(x, y, 21, 1)
    }
  }
  // Wooden ferry piers and the long diagonal gallery.
  for (const [x, y, width, height, angle] of [
    [401, 655, 145, 100, 0],
    [403, 803, 140, 87, 0],
    [1140, 744, 508, 98, -0.629],
  ]) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.fillStyle = '#885634'
    g.fillRect(-width / 2, -height / 2, width, height)
    for (let i = 0; i < width; i += 10) {
      g.fillStyle = i % 30 ? '#db9554' : '#e4aa63'
      g.fillRect(i - width / 2, -height / 2, 9, height)
    }
    g.restore()
  }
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
  house('counter', 228, 474, 133, 101, 110, '早点')
  house('supplier', 475, 488, 114, 98, 88, '粮油')
  house('joinery', 850, 485, 117, 88, 105, '木工')
  house('noodleHouse', 993, 491, 118, 96, 94, '米粉')
  house('roastery', 1144, 488, 114, 90, 115, '咖啡')
  // The joiner keeps cut lumber on trestles. Two stools outside Lan's
  // identify her place even when the shop sign is hidden by a roof.
  for (let j = 0; j < 4; j++) {
    box(j % 2 ? 0xd69852 : 0xad673f, 811 + j * 2, 541, 2 + j * 4, 42, 4, 10, 'joinery')
  }
  for (const x of [952, 968]) {
    pole(f.wood, x, 543, 6, 6, 12, 6, 'noodleHouse')
    pole(red, x, 543, 13, 12, 3, 12, 'noodleHouse')
  }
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
    const x = 182 + i * 18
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
  house('bamboo', 167, 159, 100, 108, 85, '风筝')
  house('school', 334, 143, 166, 120, 121, '小学')
  house('tailor', 358, 306, 143, 84, 99, '裁缝')
  house('kiln', 1080, 130, 93, 110, 89, '陶坊')
  house('brewer', 1205, 143, 145, 126, 108, '酒坊')
  house('pavilion', 1463, 115, 89, 77, 110, '风亭')
  house('hill', 1390, 267, 75, 68, 113, '琴室')
  house('bindery', 1290, 315, 91, 101, 97, '书坊')
  house('loom', 1462, 406, 102, 91, 109, '织坊')
  for (let j = -2; j <= 2; j++) {
    const x = 1086 + j * 17
    orb(j % 2 ? f.cloth : porcelain, x, 199, 9, 15, 18, 15, 'kiln')
    pole(j % 2 ? porcelain : f.cloth, x, 199, 18, 10, 4, 10, 'kiln')
    pole(ink, x, 199, 20, 7, 1, 7, 'kiln')
  }
  for (let j = 0; j < 3; j++) {
    const x = 1262 + j * 22
    orb(0x753c23, x, 209, 14, 21, 27, 21, 'brewer')
    pole(red, x, 209, 27, 15, 5, 15, 'brewer')
    pole(gold, x, 209, 31, 6, 4, 6, 'brewer')
  }
  seat('bindery', 1270, 377, 60)
  for (let j = 0; j < 4; j++) {
    const x = 1249 + j * 14
    box(porcelain, x, 377, 12, 11, 6, 12, 'bindery')
    box(f.cloth, x, 377, 15, 12, 1, 13, 'bindery')
    box(porcelain, x + 3, 377, 16, 2, 1, 8, 'bindery')
  }
  for (const [x, y, site] of [
    [371, 363, 'tailor'],
    [1442, 453, 'loom'],
  ] as const) {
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
  house('nets', 107, 935, 108, 88, 85, '渔家')
  house('cottage', 354, 931, 143, 92, 95, '水居')
  house('landing', 706, 928, 163, 88, 89, '船厂')
  seat('bench', 181, 838, 86)
  seat('bank', 819, 600, 85)
  table('teaIsle', 1426, 916)
  tree(1454, 852, 95, true, 'teaIsle')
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
    if (id === 'quay') for (let i = 0; i < 9; i++) box(0xd79253, x, y + i * 6, 2, 86, 4, 5.6, id)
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
  const slope = 0.624
  box(f.wood, 1128, 718, 11, 272, 20, 9, 'gallery', slope)
  box(0xd68b42, 1128, 718, 22, 283, 4, 16, 'gallery', slope)
  for (let j = -4; j <= 4; j++) {
    const x = 1128 + j * 24,
      y = 718 - j * 17.28
    pole(porcelain, x, y, 26, 10, 5, 10, 'gallery')
    pole(j % 2 ? 0x687f43 : 0xd8762b, x, y, 28.6, 9, 1, 9, 'gallery')
    if (j % 2 === 0) {
      pole(f.wood, x - 12, y - 17, 33, 4, 66, 4, 'gallery')
      lantern(x - 12, y - 17, 71, 'gallery')
    }
  }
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
  for (const [x, y, h] of [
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
    [1341, 481, 72],
    [601, 593, 62],
    [712, 591, 54],
    [264, 820, 54],
    [543, 929, 71],
    [991, 944, 66],
    [1176, 942, 79],
    [1261, 954, 66],
  ]) {
    tree(x, y, h, season === 'spring' || x === 515 || x === 1176)
  }
}
