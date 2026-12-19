import type { Brush } from './models'
import type { houses } from './plan'

const lanternCourtRoof = { rise: 0.82, pitch: 1.73 } as const

// Geometry, materials and planting are bound together so the review images,
// inspection gallery and simulation renderer can all use the same design.
export const flavors = [
  {
    id: 'indigo',
    name: 'Indigo Lane',
    note: 'Resist-dyed cloth, white plaster and blue clay pots',
    roof: 0x334673,
    wood: 0x734932,
    cloth: 0x254b96,
    stone: 0xe5d5b9,
    lake: 0x489dae,
    leaves: [0x1f5653, 0x237166, 0x509747, 0x83ba60, 0xaecc68, 0xd6e787],
    rise: 0.29,
    pitch: 1.55,
  },
  {
    id: 'orchard',
    name: 'Persimmon Yard',
    note: 'Drying racks, kiln chimneys and fruiting boughs',
    roof: 0xa74931,
    wood: 0x733e27,
    cloth: 0xe59419,
    stone: 0xe8bc89,
    lake: 0x368779,
    leaves: [0x604323, 0xab5425, 0xcc6e1f, 0xd79a21, 0xffbc32, 0xffdf62],
    rise: 0.16,
    pitch: 1.05,
  },
  {
    id: 'lotus',
    name: 'Lotus Porcelain',
    note: 'Celadon tiles, sweeping eaves and coral cloth',
    roof: 0x187d79,
    wood: 0x654338,
    cloth: 0xd8606a,
    stone: 0xe9d9b9,
    lake: 0x40aaa0,
    leaves: [0x1c6152, 0x267d5e, 0x459955, 0x72b952, 0xa0ce69, 0xd2e78a],
    ...lanternCourtRoof,
  },
  {
    id: 'willow',
    name: 'Willow Landing',
    note: 'Bamboo blinds, rain chains and hanging willow leaves',
    roof: 0x53634a,
    wood: 0xa36032,
    cloth: 0x3b8063,
    stone: 0xe2c589,
    lake: 0x528e7b,
    leaves: [0x34551f, 0x477737, 0x74a23b, 0x9cbb36, 0xb6d652, 0xeadc5d],
    rise: 0.37,
    pitch: 1.13,
  },
  {
    id: 'lantern',
    name: 'Lantern Court',
    note: 'Tiered red lanterns, wish slips and gilt eaves',
    roof: 0x493644,
    wood: 0x962e22,
    cloth: 0xd43622,
    stone: 0xefc089,
    lake: 0x367e89,
    leaves: [0x1f473a, 0x285636, 0x4c8030, 0x779e29, 0xaeb22d, 0xe0c953],
    ...lanternCourtRoof,
  },
  {
    id: 'wisteria',
    name: 'Wisteria Walk',
    note: 'Flowering trellises under curved violet tiles',
    roof: 0x5b537c,
    wood: 0x673f40,
    cloth: 0x895190,
    stone: 0xedd1bd,
    lake: 0x599daa,
    leaves: [0x324a56, 0x346056, 0x508359, 0x75ac55, 0x99c764, 0xbfe375],
    rise: 0.42,
    pitch: 1.16,
  },
  {
    id: 'crane',
    name: 'Crane & Ink',
    note: 'White gables, charcoal ridges and nesting cranes',
    roof: 0x293439,
    wood: 0x3f3837,
    cloth: 0x7c4035,
    stone: 0xd2c7ad,
    lake: 0x5e9591,
    leaves: [0x112f31, 0x1d473e, 0x326546, 0x588c5d, 0x7aa061, 0xb2c578],
    rise: 0.25,
    pitch: 1.98,
  },
  {
    id: 'carp',
    name: 'Carp Stream',
    note: 'Painted fish kites above scalloped blue awnings',
    roof: 0x295c85,
    wood: 0x80472e,
    cloth: 0xe65524,
    stone: 0xf7d29e,
    lake: 0x208f9f,
    leaves: [0x16534c, 0x287464, 0x3f9665, 0x72af41, 0x98cd4a, 0xb6e462],
    rise: 0.8,
    pitch: 1.32,
  },
  {
    id: 'tea',
    name: 'Tea Terraces',
    note: 'Clerestory roofs above cloud-pruned trees',
    roof: 0x30564e,
    wood: 0x754128,
    cloth: 0x528137,
    stone: 0xf0ce91,
    lake: 0x358d82,
    leaves: [0x274726, 0x45652c, 0x558c33, 0x7baf30, 0xa2cf31, 0xc8e663],
    rise: 0.5,
    pitch: 1.15,
  },
  {
    id: 'plum',
    name: 'Plum Moon',
    note: 'Red silk fans, plum blossoms and dark violet tiles',
    roof: 0x433954,
    wood: 0x6a3336,
    cloth: 0xb23143,
    stone: 0xf0d3b9,
    lake: 0x508f9e,
    leaves: [0x862748, 0xb03e55, 0xd94d6c, 0xe86c80, 0xfa9698, 0xffbdad],
    rise: 0.64,
    pitch: 1.56,
  },
] as const
export type Flavor = Omit<(typeof flavors)[number], 'leaves'> & { leaves: readonly number[] }
export const recommended: Flavor['id'] = 'indigo'
export const defaultFlavor: Flavor['id'] = 'lotus'
export function flavorFor(id: string | null): Flavor {
  return flavors.find((f) => f.id === id) ?? flavors.find((f) => f.id === defaultFlavor)!
}

const gold = 0xf7b33f,
  ivory = 0xfff2d6,
  ink = 0x2b2530
function tint(color: number, amount: number) {
  const channel = (n: number) => Math.max(0, Math.min(255, ((color >> n) & 255) + amount))
  return channel(16) * 65536 + channel(8) * 256 + channel(0)
}
export function materials(f: Flavor) {
  const colors = new Map<number, number>()
  const ramp = (base: number, list: number[], steps: number[]) =>
    list.forEach((c, i) => colors.set(c, tint(base, steps[i])))
  ramp(
    f.roof,
    [
      0x26435b, 0x2f5064, 0x355c72, 0x345769, 0x587f8b, 0x203449, 0x1d343f, 0x375063, 0x223848,
      0x22343d,
    ],
    [-15, -3, 8, 2, 31, -29, -24, 10, -16, -24],
  )
  ramp(
    f.wood,
    [0x934c2a, 0x63372b, 0x693827, 0xa94123, 0xc25129, 0xbb6335, 0x82462b],
    [14, -20, -13, 9, 24, 5, 10],
  )
  ramp(
    f.stone,
    [0xf2d4a3, 0xeed09d, 0xefcd99, 0xe9c592, 0xf7dbaa, 0xe5c295, 0xe6cda3],
    [6, 1, -2, -7, 11, -12, 10],
  )
  colors.set(0xef6842, f.cloth)
  colors.set(0xe78836, tint(f.cloth, 25))
  colors.set(0x298b81, f.cloth)
  colors.set(0x668c83, f.roof)
  colors.set(0xc2885c, tint(f.wood, 45))
  colors.set(0xe8ae75, tint(f.cloth, 37))
  if (f.id === 'crane' || f.id === 'indigo') {
    colors.set(0xfbe3b8, 0xfff9e6)
    colors.set(0xd69a50, f.id === 'crane' ? 0x6d736b : 0xc1d3db)
    colors.set(0xffbc48, f.id === 'crane' ? 0xcab995 : 0xd6e2ea)
  }
  return colors
}

function lotus({ piece }: Brush, x: number, y: number, z: number, s: number, petal: number) {
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    piece(
      'orb',
      i % 2 ? petal : ivory,
      x + Math.sin(a) * s * 0.29,
      y,
      z + Math.cos(a) * s * 0.29,
      s * 0.285,
      s * 0.64,
      s * 0.25,
      0.96,
      a,
    )
  }
  piece('orb', gold, x, y + 0.12 * s, z, 0.36 * s, 0.32 * s, 0.36 * s)
}
function raceme({ piece }: Brush, x: number, y: number, z: number, s: number) {
  for (let k = 0; k < 7; k++) {
    const r = s * (0.175 - k * 0.016)
    piece(
      'bud',
      [0x6b4098, 0x9162ca, 0xba85df, 0xdfa6ff][k >> 1],
      x + 0.04 * Math.sin(k),
      y - k * s * 0.106,
      z,
      r * 1.45,
      r * 1.8,
      r * 1.45,
    )
  }
}
export function boughs(b: Brush, f: Flavor, x: number, z: number, h: number) {
  const { piece, beam } = b
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4,
      r = h * (0.435 + 0.044 * Math.cos(i * 7)),
      u = x + Math.sin(a) * r,
      v = z + Math.cos(a) * r,
      y = h * (0.76 + 0.074 * Math.sin(3 * a))
    if (f.id === 'willow') {
      for (let j = 0; j < 8; j++)
        piece(
          'blade',
          f.leaves[2 + ((i + j) % 4)],
          u + Math.sin(a) * j * 0.035,
          y - j * 0.165,
          v + Math.cos(a) * j * 0.035,
          0.19,
          0.22,
          0.56,
          1.27,
          a,
          0.24,
        )
    } else if (f.id === 'orchard') {
      piece('orb', 0xf45b13, u, y - 0.26, v, 0.29, 0.263, 0.28)
      piece('bud', 0x555321, u, y - 0.125, v, 0.134, 0.051, 0.136)
    } else if (f.id === 'wisteria') raceme(b, u, y - 0.05, v, 0.78 + 0.59 * Math.cos(i) ** 2)
    else if (f.id === 'plum' || f.id === 'lotus') {
      const q = (i % 7) / 7
      lotus(
        b,
        x + (u - x) * q,
        h * (1.26 - 0.32 * q * q + 0.056 * Math.sin(i)),
        z + (v - z) * q,
        0.34,
        f.id === 'plum' ? 0xfe5781 : 0xf99eb0,
      )
    } else if ((f.id === 'indigo' || f.id === 'lantern' || f.id === 'carp') && i % 4 === 0) {
      beam(0x6e5538, [u, y, v], [u, y - 0.54, v], 0.018, 'twig')
      piece('box', i % 8 ? f.cloth : gold, u, y - 0.63, v, 0.135, 0.42, 0.024, 0.2, a * 0.25, 0.18)
      piece('bud', gold, u, y - 0.4, v, 0.096, 0.122, 0.096)
    } else if ((f.id === 'tea' || f.id === 'crane') && i % 3 === 0) {
      const q = i / 39
      piece('crown', f.leaves[(i % 4) + 1], u, y + 0.35 * q, v, 1.37, 0.46, 1.19, 0, a)
    }
  }
}
function crane({ piece, beam }: Brush, x: number, y: number, z: number, s: number) {
  for (const dx of [-0.12, 0.12]) beam(ink, [x + dx, y, z], [x + dx, y + 0.54, z], 0.047)
  piece('orb', ivory, x, y + 0.65, z, 1.03, 0.48, 0.57)
  piece('bud', ink, x - 0.39 * s, y + 0.6, z, 0.63, 0.32, 0.5)
  beam(ivory, [x + s * 0.32, y + 0.7, z], [x + s * 0.52, y + 1.3, z], 0.142)
  piece('orb', ivory, x + s * 0.52, y + 1.32, z, 0.29, 0.25, 0.23)
  piece('orb', 0xc62022, x + s * 0.51, y + 1.43, z, 0.19, 0.086, 0.18)
  beam(ink, [x + s * 0.6, y + 1.32, z], [x + s * 0.99, y + 1.25, z], 0.066)
}
export function trimRoof(b: Brush, f: Flavor, { x, z, w, d }: (typeof houses)[number]) {
  if (f.id === 'lotus') return
  const { piece, beam } = b
  const edge = z + d / 2 + 0.84
  const ridge = 3.23 + f.pitch
  if (f.id === 'tea') {
    piece('box', f.wood, x, ridge, z, w * 0.59, 0.82, 1.4)
    for (let i = -4; i <= 4; i++)
      piece('box', 0xf2c265, x + i * w * 0.054, ridge + 0.08, z + 0.713, w * 0.039, 0.39, 0.046)
    for (const side of [-1, 1]) {
      piece('box', f.roof, x, ridge + 0.61, z + side * 0.563, w * 0.72, 0.129, 1.34, side * 0.472)
      for (let j = -9; j <= 9; j++)
        piece(
          'box',
          0x678881,
          x + w * j * 0.039,
          ridge + 0.68,
          z + side * 0.563,
          0.068,
          0.066,
          1.34,
          side * 0.472,
        )
    }
  }
  if (f.id === 'crane') crane(b, x - w * 0.27, ridge + 0.16, z, 1)
  if (f.id === 'orchard') {
    for (let j = 0; j < 2; j++) {
      const u = x - w * 0.32 + j * 0.45
      piece('pole', 0xb75d38, u, ridge + 0.1, z, 0.45, 1.43 - j * 0.55, 0.45)
      piece('pole', 0x6e332a, u, ridge + 0.81 - j * 0.275, z, 0.55, 0.18, 0.55)
    }
  }
  for (const side of [-1, 1]) {
    const u = x + side * (w / 2 - 0.24)
    if (f.id === 'carp') {
      beam(f.wood, [u, 2.72, edge], [u, 4.78, edge], 0.055)
      piece('orb', gold, u, 4.8, edge, 0.14, 0.14, 0.14)
      for (let i = 0; i < 2; i++) {
        const y = 4.51 - i * 0.57,
          len = 1.19 - 0.21 * i
        const col = i ? 0x388ca7 : 0xee5228
        piece('orb', col, u - side * len * 0.5, y, edge, len, 0.41, 0.34)
        for (let k = 0; k < 3; k++)
          piece(
            'pole',
            ivory,
            u - side * len * (0.46 + k * 0.14),
            y,
            edge,
            0.406 - 0.03 * k,
            0.049,
            0.4,
            0,
            0,
            1.57,
          )
        piece('orb', ivory, u - side * 0.21, y, edge + 0.132, 0.143, 0.143, 0.1)
        piece('orb', ink, u - side * 0.21, y, edge + 0.182, 0.07, 0.073, 0.06)
        for (const a of [-1, 1])
          piece(
            'blade',
            col,
            u - side * len,
            y + a * 0.109,
            edge,
            0.41,
            0.29,
            0.51,
            0.45,
            Math.PI / 2,
            a * 0.6,
          )
      }
    }
    for (let j = 0; j < 5; j++) {
      const p = x + side * (1.01 + ((w * 0.5 - 0.96) * j) / 4)
      if (f.id === 'lantern') {
        const y = 2.62 - Math.sin(j * 0.78) * 0.37
        beam(ink, [p, 3, edge], [p, y, edge], 0.023)
        piece('orb', j % 2 ? 0xff6b16 : 0xc62118, p, y, edge, 0.43, 0.455, 0.43)
        piece('pole', gold, p, y - 0.246, edge, 0.18, 0.066, 0.18)
        piece('pole', 0xbe261d, p, y - 0.397, edge, 0.063, 0.279, 0.062)
      }
      if (f.id === 'wisteria') {
        for (let k = 0; k < 3; k++) {
          const px = p + side * 0.116 * k
          piece('leaf', 0x538343, px, 3.21, edge - 0.069, 0.46, 0.32, 0.46)
          raceme(b, px, 3.16, edge, 0.68 + 0.4 * Math.sin(j + k) ** 2)
        }
      }
      if (f.id === 'orchard')
        for (let k = 0; k < 4; k++) {
          const y = 2.79 - k * 0.24
          piece('orb', 0xff851a, p, y, edge, 0.215, 0.224, 0.22)
          piece('pole', 0x8c4619, p, y + 0.121, edge, 0.033, 0.135, 0.033)
        }
      if (f.id === 'indigo' || f.id === 'carp') {
        const width = (w * 0.5 - 0.85) / 5,
          px = x + side * (0.88 + (j + 0.5) * width)
        piece(
          'box',
          f.id === 'carp' ? 0x247498 : f.cloth,
          px,
          2.59,
          edge,
          width - 0.012,
          0.644,
          0.05,
        )
        piece('box', ivory, px, 2.34, edge + 0.032, width - 0.014, 0.037, 0.024)
        piece('box', ivory, px, 2.618, edge + 0.033, width * 0.38, width * 0.38, 0.021, 0, 0, 0.785)
        if (f.id === 'carp') piece('orb', 0x247498, px, 2.29, edge, width - 0.01, 0.211, 0.046)
      }
    }
    if (f.id === 'willow' || f.id === 'indigo' || f.id === 'tea') {
      const tube = f.id === 'willow'
      const mid = x + side * (0.5 + w * 0.25)
      const l = w * 0.5 - 0.86
      if (tube)
        for (let j = 0; j < 10; j++)
          piece(
            'pole',
            j % 2 ? 0xd6954b : 0xcca753,
            mid,
            2.82 - j * 0.076,
            edge,
            0.085,
            l,
            0.085,
            0,
            0,
            Math.PI / 2,
          )
      for (const dx of [-0.34, 0.34])
        piece('box', 0x653720, mid + l * dx, 2.48, edge + 0.047, 0.035, 0.84, 0.052)
      if (tube)
        for (let j = 0; j < 8; j++)
          piece('orb', 0x986131, u, 2.82 - j * 0.172, edge + 0.04, 0.102, 0.15, 0.105)
    }
    if (f.id === 'plum') {
      const m = x + side * (0.45 + w * 0.25)
      for (let i = 0; i < 13; i++) {
        const a = -1.4 + i * 0.233
        piece(
          'box',
          i % 2 ? 0xd73140 : 0xf67562,
          m + Math.sin(a) * 0.33,
          2.16 + Math.cos(a) * 0.33,
          edge,
          0.17,
          0.69,
          0.052,
          0,
          0,
          -a,
        )
        piece(
          'box',
          gold,
          m + Math.sin(a) * 0.24,
          2.16 + Math.cos(a) * 0.24,
          edge + 0.04,
          0.025,
          0.48,
          0.021,
          0,
          0,
          -a,
        )
      }
    }
  }
}
