import { skiff as vessel } from './canalModels'
import { boatEnd, boatSite } from '../sim/map'
import { calendar } from '../sim/calendar'
import { installed } from '../sim/equipment'
import { district } from '../sim/map'
import type { Address } from '../sim/streets'
import type { Decorate } from './kit'

const cream = 0xffedbc,
  pink = 0xff8299,
  honey = 0xe99d48,
  clay = 0xb86130,
  brass = 0xf4bf57,
  dark = 0x482e27

// Each vignette uses the same ground coordinates as its collision map.
// Keep the open walkways clear, including both sides of the table gap.
export const closeDistrict: Decorate = ({ box, pole, orb, house, tree, f, group, backdrop }, w) => {
  const here = district(w)
  const { season, rain, festival, snow } = calendar(w)
  const { wood, cloth, leaves } = f
  let seed = 117
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const flower =
    season === 'autumn'
      ? 0xf49621
      : season === 'winter'
        ? 0xe44838
        : season === 'spring'
          ? pink
          : 0xffcc47
  const stone = snow ? 0xeee9e8 : f.stone
  const rim = stone - 0x221814

  function pave(left: number, top: number, width: number, depth: number, site?: Address) {
    box(0x9f836c, left + width / 2, top + depth / 2, -15, width, 27, depth, site)
    const rows = Math.round(depth / 20),
      cols = Math.round(width / 34),
      step = width / cols
    for (let i = 0; i < rows; i++) {
      const y = top + ((i + 0.5) * depth) / rows
      for (let j = 0; j < cols + (i % 2); j++) {
        const a = Math.max(0, j - (i % 2) * 0.5),
          b = Math.min(cols, a + 1 - (j === 0 ? (i % 2) * 0.5 : 0))
        const edge = i === 0 || i === rows - 1 || a === 0 || b === cols
        const tint = (edge ? rim : stone) - Math.floor(rand() * 14) * 0x010101
        box(
          tint,
          left + (a + b) * step * 0.5,
          y,
          -1,
          (b - a) * step - 0.7,
          2,
          depth / rows - 0.7,
          site,
        )
      }
    }
  }
  function lantern(x: number, y: number, h: number, site?: Address) {
    pole(wood, x, y, h / 2, 5, h, 5, site)
    box(wood, x, y, h, 10, 5, 10, site)
    pole(brass, x, y, h + 5, 10, 4, 10, site)
    orb(0xeb4423, x, y, h + 16, 20, 22, 20, site)
    pole(brass, x, y, h + 27, 12, 4, 12, site)
    pole(dark, x, y, h + 30, 6, 3, 6, site)
  }
  function planter(x: number, y: number, n: number, site?: Address) {
    box(clay, x, y, 6, n * 22, 12, 27, site)
    box(honey, x, y, 12, n * 22 + 4, 4, 30, site)
    box(dark, x, y, 14, n * 22 - 3, 2, 24, site)
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 22,
        v = y + rand() * 5 - 2
      orb(leaves[1], u, v, 21, 29, 21, 25, site)
      orb(leaves[3], u + 1, v, 26, 21, 17, 18, site)
      for (let j = 0; j < 5; j++) {
        const a = i + j * 2.4
        orb(
          j % 2 ? flower : cream,
          u + Math.cos(a) * 9,
          v + Math.sin(a) * 8,
          30 + rand() * 5,
          6,
          6,
          6,
          site,
        )
      }
    }
  }
  function deck(x: number, y: number, width: number, depth: number, site?: Address) {
    const n = Math.round(depth / 13)
    for (let i = 0; i < n; i++) {
      const v = y + ((i + 0.5) * depth) / n
      box(i % 2 ? 0x935635 : 0xa76336, x, v, -3, width, 6, depth / n - 1, site)
      for (const s of [-1, 1]) {
        pole(dark, x + s * (width / 2 - 11), v, 0.3, 2, 1, 2, site)
        if (i % 5 === 0) {
          pole(wood, x + (s * width) / 2, v, 0, 11, 37, 11, site)
          pole(honey, x + (s * width) / 2, v, 16, 12, 5, 12, site)
        }
      }
    }
  }
  function lily(x: number, y: number, s: number, bloom: boolean, site?: Address) {
    pole(leaves[2], x, y, -9, s, 2, s, site)
    pole(leaves[3], x, y, -8, s * 0.7, 1, s * 0.7, site)
    if (!bloom || season === 'winter') return
    pole(leaves[1], x, y, -4, 2, 13, 2, site)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      orb(i % 2 ? pink : 0xffc3be, x + 6 * Math.sin(a), y + 6 * Math.cos(a), 6, 6, 12, 6, site)
    }
    orb(brass, x, y, 9, 7, 6, 7, site)
  }
  function rail(x: number, y: number, length: number, site?: Address) {
    const n = Math.round(length / 47)
    for (let i = 0; i <= n; i++) {
      const u = x + (i * length) / n
      box(wood, u, y, 16, 7, 32, 7, site)
      box(honey, u, y, 32, 10, 4, 10, site)
      if (festival && i % 2 === 0) lantern(u, y, 35, site)
    }
    for (const h of [10, 26]) box(wood, x + length / 2, y, h, length, 4, 4, site)
  }
  function awning(x: number, y: number, n: number, h: number, site: Address) {
    for (const side of [-1, 1]) pole(wood, x + side * (n * 8 - 6), y, h / 2, 5, h, 5, site)
    box(wood, x, y, h - 2, n * 16, 5, 5, site)
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? cream : cloth,
        u = x + (i - (n - 1) / 2) * 16
      box(c, u, y, h, 16, 5, 56, site)
      box(c, u, y + 27, h - 6, 16, 10, 4, site)
      orb(c, u, y + 27, h - 11, 16, 13, 4, site)
    }
  }
  function bench(x: number, y: number, width: number, site: Address) {
    for (const side of [-1, 1]) {
      box(wood, x + side * (width / 2 - 8), y, 9, 7, 18, 18, site)
      box(honey, x, y + side * 5, 19, width, 5, 9, site)
    }
  }
  function bowl(x: number, y: number, h: number, site: Address) {
    pole(cloth, x, y, h + 2, 13, 5, 13, site)
    pole(cream, x, y, h + 5, 17, 4, 17, site)
    pole(0xad4923, x, y, h + 7, 14, 1, 14, site)
    for (let i = 0; i < 4; i++)
      orb(
        i % 2 ? cream : leaves[2],
        x + 4 * Math.cos(i * 4),
        y + 4 * Math.sin(i * 4),
        h + 8,
        5,
        3,
        4,
        site,
      )
    for (const d of [-1, 1]) box(wood, x + d, y + 5, h + 10, 20, 1, 1, site, 0.35)
  }
  function counter(x: number, y: number, width: number, site: Address) {
    box(wood, x, y, 15, width, 30, 25, site)
    box(0xd48136, x, y, 32, width + 4, 5, 31, site)
    for (let i = 0; i < width - 10; i += 12)
      box(i % 24 ? 0xc66f34 : 0xb75e2b, x - width / 2 + i + 6, y + 13, 16, 11, 23, 2, site)
  }

  // Leave a margin of lake and lotus pads beyond the quay for wide cameras.
  box(f.lake, 480, 265, -20, 2400, 20, 1600)
  for (let i = 0; i < 390; i++) {
    const x = rand() * 1320 - 180,
      y = rand() * 920 - 190
    box(0x9adcd5, x, y, -9.8, 4 + rand() * 18, 0.4, 1)
    if (i % 4 === 0 && (x < 0 || x > 960 || y < 0 || y > 554))
      lily(x, y, 15 + rand() * 29, i % 3 === 0)
  }

  if (here === 'courtyard') {
    pave(0, 115, 944, 370)
    pave(0, 5, 394, 110)
    // The same inlaid blossom as Camphor Square marks the open court.
    pole(rim, 501, 307, 0.2, 98, 0.4, 98)
    pole(stone, 501, 307, 0.5, 94, 0.4, 94)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      const point = (r: number) => [501 + Math.sin(a) * r, 307 + Math.cos(a) * r] as const
      orb(i % 2 ? cream : cloth, ...point(29), 0.8, 10, 0.5, 23, undefined, a)
      pole(honey, ...point(43), 0.8, 3, 0.5, 3)
    }
    pole(brass, 501, 307, 0.8, 10, 0.5, 10)
    rail(398, 121, 530)
    planter(467, 137, 6)
    planter(810, 137, 7, 'garden')
    tree(550, 125, 142, season === 'spring')
    tree(914, 97, 146, true)
    bench(644, 146, 84, 'bench')
    box(wood, 644, 135, 37, 81, 11, 6, 'bench')
    for (const x of [607, 681]) box(wood, x, 135, 21, 6, 42, 6, 'bench')
    for (let i = 0; i < 11; i++) lily(410 + i * 42, 37 + rand() * 55, 25 + rand() * 18, i % 3 === 0)

    house('counter', 189, 138, 343, 185, 213, '早 點')
    counter(213, 298, 304, 'counter')
    // Two open bamboo steamers leave the staff's position visible.
    for (const x of [116, 226]) {
      for (let i = 0; i < 3; i++) {
        pole(clay, x, 297, 38 + i * 6, 36, 6, 36, 'counter')
        pole(honey, x, 297, 40 + i * 6, 37, 4, 37, 'counter')
      }
      for (let k = -1; k < 6; k++) {
        const a = (k * Math.PI) / 3,
          r = k < 0 ? 0 : 11
        const u = x + r * Math.sin(a),
          v = 297 + r * Math.cos(a)
        orb(cream, u, v, 55, 10, 9, 10, 'counter')
        orb(0xfff5dc, u, v, 59, 4, 3, 4, 'counter')
      }
    }
    bowl(151, 298, 35, 'counter')
    if (installed(w, 'press')) box(f.roof, 334, 297, 48, 26, 27, 25, 'counter')
    else bowl(338, 298, 35, 'counter')
    lantern(67, 286, 71, 'counter')
    lantern(368, 286, 71, 'counter')
    // The supplier's baskets sit outside the queue for breakfast.
    awning(87, 338, 8, 78, 'supplier')
    for (let j = 0; j < 3; j++) {
      const x = 52 + j * 39
      pole(wood, x, 388, 12, 35, 24, 35, 'supplier')
      pole(honey, x, 388, 23, 37, 6, 37, 'supplier')
      for (let i = 0; i < 24; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i) * 3
        orb(
          [cream, 0xf09a1e, leaves[4]][j],
          x + r * Math.sin(a),
          388 + r * Math.cos(a),
          32 - 0.45 * r,
          8,
          8,
          8,
          'supplier',
        )
      }
    }
    planter(76, 418, 6, 'supplier')
    for (const [index, stage] of w.beds.entries()) {
      const y = 202 + index * 53
      box(wood, 802, y, 6, 190, 12, 49, 'garden')
      box(honey, 802, y, 12, 192, 4, 50, 'garden')
      box(stage === 'watered' ? 0x4b2a20 : 0x834529, 802, y, 14, 185, 4, 43, 'garden')
      for (let i = 0; i < 24; i++) {
        const u = 721 + 15 * (i % 12),
          v = y + (i < 12 ? -10 : 10)
        if (stage === 'empty') continue
        if (stage === 'planted') {
          orb(cream, u, v, 16, 5, 3, 5, 'garden')
          continue
        }
        const h = stage === 'mature' ? 27 + Math.sin(i * 7) * 4 : 9
        pole(cream, u, v, 19, 6, 7, 6, 'garden')
        for (const side of [-1, 0, 1])
          orb(
            leaves[side + 3],
            u + side * 4,
            v + 2 * side,
            21 + h * 0.4,
            5,
            h * (side ? 0.72 : 1),
            6,
            'garden',
          )
      }
      if (installed(w, 'irrigation')) pole(f.roof, 891, y, 23, 8, 27, 8, 'garden')
    }
    for (const x of [675, 836]) {
      for (const side of [-1, 1]) {
        const u = x + side * 41
        pole(wood, u, 365, 9, 11, 18, 11, 'terrace')
        pole(honey, u, 365, 18, 24, 5, 24, 'terrace')
      }
      pole(wood, x, 365, 16, 15, 32, 15, 'terrace')
      pole(honey, x, 365, 33, 54, 6, 54, 'terrace')
      pole(cream, x, 365, 36, 48, 1, 48, 'terrace')
      bowl(x - 9, 360, 37, 'terrace')
      bowl(x + 9, 371, 37, 'terrace')
    }
    if (rain && installed(w, 'canopy')) awning(755, 353, 18, 86, 'terrace')
    tree(896, 456, 128, true)
    planter(871, 426, 5)
    planter(198, 472, 4)
    planter(720, 472, 7)
    deck(473, 485, 132, 180)
    for (const x of [404, 542]) lantern(x, 485, 47)
    return
  }
  function skiff(x: number, y: number, site: Address) {
    const market = !!w.town && w.tick < boatEnd && boatSite(w) === site
    if (backdrop && site === 'quay') return
    const boat = vessel(f, market && !backdrop)
    boat.userData.site = site
    boat.position.set(x, -9, y)
    boat.scale.setScalar(1.8)
    group.add(boat)
  }
  if (here === 'canal') {
    pave(34, 54, 883, 288)
    house('bindery', 220, 110, 322, 145, 200, '書 坊')
    // Drying book covers with a stitched spine.
    counter(107, 198, 86, 'bindery')
    for (let i = 0; i < 3; i++) {
      const x = 80 + 26 * i
      for (let j = 0; j <= i; j++) {
        box(cream, x, 198, 37 + j * 6, 20, 4, 24, 'bindery')
        box(0x26467c, x, 198, 40 + j * 6, 21, 2, 25, 'bindery')
      }
      box(cream, x - 7, 198, 42 + i * 6, 1, 1, 21, 'bindery')
    }
    planter(357, 195, 4, 'bindery')
    tree(488, 103, 180, season === 'spring')
    planter(492, 174, 6)
    rail(390, 64, 190)
    tree(869, 101, 151, false, 'allotment')
    const land = w.town?.land
    if (land?.tree.nights === 2)
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4
        orb(
          brass,
          869 + Math.cos(a) * 66,
          101 + Math.sin(a) * 66,
          105 + 14 * Math.sin(j),
          13,
          18,
          13,
          'allotment',
        )
      }
    for (let i = 0; i < 7; i++) {
      const x = 601 + i * 30
      orb(leaves[1], x, 115, 20, 38, 42, 42, 'allotment')
      orb(leaves[land?.tea.nights === 2 ? 4 : 2], x, 115, 33, 33, 32, 38, 'allotment')
    }
    const row = land?.row
    box(wood, 724, 168, 8, 259, 16, 55, 'allotment')
    box(row?.watered ? dark : 0x935029, 724, 168, 16, 251, 3, 47, 'allotment')
    if (row)
      for (let i = 0; i < 40; i++) {
        const x = 610 + (i % 20) * 12,
          y = i < 20 ? 157 : 179,
          h = 9 + row.nights * 10
        orb(leaves[3], x, y, 17 + h * 0.5, 11, h, 16, 'allotment')
        if (row.nights === 2)
          orb(row.crop === 'grain' ? brass : leaves[4], x, y, 17 + h, 9, 12, 9, 'allotment')
      }
    deck(181, 342, 208, 112, 'landing')
    skiff(176, 488, 'landing')
    lantern(79, 357, 43, 'landing')
    pave(391, 342, 182, 362, 'bridge')
    for (const x of [396, 568]) {
      box(rim, x, 507, 22, 10, 10, 331, 'bridge')
      for (let i = 0; i < 7; i++) {
        const y = 358 + 50 * i
        box(stone, x, y, 17, 15, 34, 15, 'bridge')
        orb(brass, x, y, 38, 14, 13, 14, 'bridge')
      }
      lantern(x, 358, 38, 'bridge')
    }
    bench(480, 394, 74, 'bridge')
    deck(726, 342, 159, 87, 'bank')
    for (let i = 0; i < 104; i++) {
      const x = 584 + rand() * 370,
        y = 357 + rand() * 210
      if (x < 819 && x > 632 && y < 444) continue
      lily(x, y, 17 + rand() * 22, i % 5 === 0, 'bank')
    }
    return
  }
  pave(8, 49, 938, 344)
  house('joinery', 162, 147, 269, 157, 168.84, '木 作')
  house('noodleHouse', 489, 142, 236, 163, 224, '米 粉')
  house('roastery', 802, 146, 253, 155, 209, '焙 坊')
  for (let j = 0; j < 5; j++) {
    box(j % 2 ? honey : clay, 69, 241, 5 + j * 8, 79, 8, 22, 'joinery')
    box(cream, 69, 241, 8 + j * 8, 70, 2, 19, 'joinery')
  }
  bench(251, 240, 75, 'joinery')
  counter(556, 241, 103, 'noodleHouse')
  for (const x of [527, 556, 585]) bowl(x, 241, 35, 'noodleHouse')
  for (const x of [387, 417]) pole(wood, x, 239, 12, 20, 24, 20, 'noodleHouse')
  for (const x of [718, 863, 895]) {
    pole(clay, x, 239, 15, 31, 30, 31, 'roastery')
    pole(brass, x, 239, 30, 33, 4, 33, 'roastery')
    for (let i = 0; i < 25; i++)
      orb(
        i % 2 ? dark : wood,
        x + Math.cos(i * 2.4) * Math.sqrt(i) * 2.7,
        239 + Math.sin(i * 2.4) * Math.sqrt(i) * 2.7,
        36 - i * 0.17,
        5,
        5,
        7,
        'roastery',
      )
  }
  for (const x of [327, 644]) tree(x, 163, 131, x === 644)
  deck(224, 393, 318, 78, 'quay')
  skiff(243, 503, 'quay')
  rail(402, 389, 510)
  for (const x of [50, 401, 914]) lantern(x, 389, 54, x < 485 ? 'quay' : undefined)
  for (let i = 0; i < 42; i++)
    lily(480 + rand() * 455, 437 + rand() * 109, 18 + rand() * 22, i % 6 === 0)
}
