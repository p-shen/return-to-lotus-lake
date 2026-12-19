import type { Flavor } from './flavors'
import * as T from 'three'
import type { houses, trees } from './plan'

export const styles = ['Simple', 'Original', 'Layered', 'Ornate'] as const
export type Style = (typeof styles)[number]
export type Detail = { tree: Style; house: Style }
export const kinds = ['tree', 'house'] as const
export const defaultDetail: Detail = { tree: 'Layered', house: 'Ornate' }
export const isDefaultDetail = (detail: Detail) =>
  detail.tree === defaultDetail.tree && detail.house === defaultDetail.house
const styleName = (value: string | null) => styles.find((s) => s.toLowerCase() === value)
export function modelChoice(params: URLSearchParams): Detail {
  const both = styleName(params.get('detail'))
  return {
    tree: styleName(params.get('tree')) ?? both ?? defaultDetail.tree,
    house: styleName(params.get('house')) ?? both ?? defaultDetail.house,
  }
}

// Count actual indexed or unindexed triangles, including repeated meshes.
export function triangles(model: T.Object3D) {
  let n = 0
  model.traverse((m) => {
    if (m instanceof T.Mesh) {
      const g = m.geometry
      n +=
        ((g.index?.count ?? g.attributes.position.count) / 3) *
        (m instanceof T.InstancedMesh ? m.count : 1)
    }
  })
  return n
}
export type ModelSample = { model: T.Group; count: number }

// A thin, folded leaf with a central vein and a pointed tip.
export function blade() {
  const g = new T.BufferGeometry()
  const points = [
    [0, 0, -0.5],
    [-0.48, 0, 0],
    [0, 0.19, 0.01],
    [0.48, 0, 0],
    [0, -0.11, 0.5],
  ]
  const indices = [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [...indices, ...indices.slice().reverse()].flatMap((i) => points[i]),
      3,
    ),
  )
  g.computeVertexNormals()
  return g
}

export type Shape = 'pole' | 'leaf' | 'orb' | 'box' | 'crown' | 'blade' | 'twig' | 'bud'
export type Brush = {
  piece: (
    shape: Shape,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx?: number,
    ry?: number,
    rz?: number,
  ) => void
  beam: (c: number, a: number[], b: number[], r: number, shape?: Shape) => void
  random: () => number
}
const bark = 0x693827,
  honey = 0xd58b43,
  ink = 0x392a29,
  beamRed = 0xa94123,
  gilt = 0xffbc48

export function canopy(
  { piece, beam, random }: Brush,
  t: (typeof trees)[number],
  pink: boolean,
  style: Style,
  flavor: Flavor,
  finishTrunk: () => void,
) {
  const { x, z, r, height: h } = t
  const simple = style === 'Simple',
    ornate = style === 'Ornate'
  const colors = pink ? [0x933859, 0xc95167, 0xec778a, 0xff9ca2, 0xffc3bd, 0xffe3d2] : flavor.leaves
  if (simple) {
    piece('twig', bark, x, h * 0.32, z, r * 2, h * 0.64, r * 2)
    finishTrunk()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      piece(
        'leaf',
        colors[(i % 2) + 1],
        x + Math.sin(a) * h * 0.34,
        h * (0.78 + 0.05 * Math.sin(i)),
        z + Math.cos(a) * h * 0.34,
        h * 0.63,
        h * 0.55,
        h * 0.59,
        0,
        a,
      )
    }
    piece('leaf', colors[3], x, h * 1.07, z, h * 0.89, h * 0.68, h * 0.85, 0.2)
    return
  }
  // A rooted, leaning trunk that forks above head height.
  piece('pole', bark, x, h * 0.26, z, 1.9 * r, h * 0.52, 1.92 * r)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a)
    const knee = [x + dx * r * 0.8, h * (0.21 + random() * 0.16), z + dz * r * 0.8]
    beam(
      i % 2 ? 0x82462b : 0x583021,
      [x + dx * r * 1.24, 0.06, z + dz * r * 1.24],
      knee,
      r * 0.57,
      'twig',
    )
    if (ornate) {
      beam(0xbe7540, knee, [x + dx * r * 0.99, h * 0.49, z + dz * r * 0.99], 0.044, 'twig')
      for (let j = 0; j < 3; j++)
        piece(
          'blade',
          colors[j + 1],
          x + dx * r * 1.18,
          0.12,
          z + dz * r * 1.18,
          0.14,
          0.13,
          0.42,
          -0.73,
          a + j * 0.54,
        )
    }
  }
  finishTrunk()
  // Keep the forks in the fading group too. Bare branches across the
  // player's face can obscure the route even when the leaves are translucent.
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    const bend = [
      x + Math.cos(a) * h * 0.21,
      h * (0.49 + random() * 0.14),
      z + Math.sin(a) * h * 0.21,
    ]
    beam(bark, [x, h * 0.32, z], bend, r * 0.8)
    for (const side of [-1, 1])
      beam(
        0x835032,
        bend,
        [
          x + h * 0.44 * Math.cos(a + side * 0.29),
          h * 0.76,
          z + h * 0.44 * Math.sin(a + side * 0.29),
        ],
        r * 0.34,
        'twig',
      )
  }
  // Overlapping sprays break the outline into distinct masses of light and shade.
  const count = ornate ? 88 : 48
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      v = Math.sqrt(i / count),
      u = h * v * (0.41 + 0.084 * random())
    const px = x + Math.cos(a) * u,
      pz = z + Math.sin(a) * u
    const py = h * (1.19 - 0.47 * v * v + 0.072 * Math.sin(a * 3) + random() * 0.077)
    const scale = h * (ornate ? 0.215 : 0.291) * (0.75 + 0.53 * random())
    const hue = Math.floor(1.5 * (1 - v) + random() * 1.75)
    piece('crown', colors[hue], px, py, pz, scale * 1.38, scale * 0.87, scale * 1.22, 0.1, a, 0.11)
    const sprays = ornate ? 17 : 7
    for (let j = 0; j < sprays; j++) {
      const angle = a + j * 2.4,
        dist = Math.sqrt((j + 0.5) / sprays)
      const lx = px + Math.cos(angle) * scale * 0.59 * dist,
        lz = pz + Math.sin(angle) * scale * 0.52 * dist
      const ly = py + scale * (0.41 - 0.32 * dist * dist)
      const tone = Math.min(5, hue + 1 + Math.floor(random() * 2.1))
      piece('bud', colors[tone], lx, ly, lz, 0.41 * scale, 0.26 * scale, 0.36 * scale, 0, angle)
      if (!ornate) {
        // Broad, paired leaves make the middle tier legible from the bridge.
        for (const side of [-1, 1]) {
          const b = Math.PI / 2 - angle + side * 0.55
          piece(
            'blade',
            colors[Math.min(5, tone + (side > 0 ? 1 : 0))],
            lx + Math.sin(b) * scale * 0.16,
            ly + scale * 0.109,
            lz + Math.cos(b) * scale * 0.16,
            0.26 * scale,
            0.22 * scale,
            0.42 * scale,
            0.19,
            b,
            0.24 * side,
          )
        }
      }
      if (ornate) {
        for (let k = 0; k < 5; k++) {
          const b = angle + k * 1.257,
            s = scale * (0.21 + 0.11 * random())
          piece(
            'blade',
            colors[Math.min(5, tone + (k % 2))],
            lx + Math.sin(b) * s * 0.55,
            ly + s * 0.39,
            lz + Math.cos(b) * s * 0.55,
            0.6 * s,
            0.65 * s,
            s,
            random() - 0.4,
            b,
            0.32,
          )
        }
        if (pink && j % 4 === 1) piece('bud', 0xffe4c5, lx, ly + 0.165, lz, 0.126, 0.151, 0.126)
      }
    }
  }
}

type House = (typeof houses)[number]
export function cottage({ piece }: Brush, { x, z, w, d, trim }: House, roof: boolean) {
  const front = z + d / 2
  if (roof) {
    for (const s of [-1, 1]) {
      const len = d / 2 + 0.76
      piece(
        'box',
        0x3e5263,
        x,
        3.66,
        z + s * len * 0.5,
        w + 0.92,
        0.21,
        Math.hypot(len, 1.28),
        s * Math.atan2(1.28, len),
      )
    }
    piece('box', ink, x, 4.34, z, w + 1.02, 0.23, 0.24)
    return
  }
  piece('box', 0xffe7bd, x, 1.5, z, w, 3, d)
  piece('box', bark, x, 1.18, front, 1.1, 2.36, 0.15)
  piece('box', trim, x, 2.36, front + 0.09, w, 0.36, 0.17)
  for (const side of [-1, 1]) {
    const u = x + side * w * 0.29
    piece('box', ink, u, 1.35, front, w * 0.25, 1.18, 0.1)
    piece('box', 0xffb651, u, 1.35, front + 0.065, w * 0.22, 1.04, 0.065)
    piece('box', bark, x + side * (w / 2 - 0.09), 1.53, front, 0.19, 3.06, 0.21)
    piece('bud', 0xe84623, x + side * (w / 2 - 0.25), 2.14, front + 0.37, 0.49, 0.66, 0.49)
  }
}

export function joinery({ piece, beam }: Brush, { x, z, w, d, trim }: House, ornate: boolean) {
  const f = z + d / 2
  // Tiled plinth, framed shutters, patterned transoms and a pair of carved doors.
  for (const side of [-1, 1]) {
    const mid = x + side * (w * 0.25 + 0.33)
    for (let j = 0; j < 5; j++) {
      const a = x + side * (0.74 + ((j + 0.5) * (w / 2 - 0.75)) / 5)
      piece(
        'box',
        j % 2 ? 0x917465 : 0x785548,
        a,
        0.22,
        f + 0.04,
        (w / 2 - 0.75) / 5 - 0.018,
        0.36,
        0.16,
      )
    }
    for (const y of [0.65, 2.32]) piece('box', honey, mid, y, f + 0.14, w * 0.31, 0.112, 0.15)
    for (let j = 0; j < 3; j++) {
      const u = mid + (j - 1) * w * 0.091
      piece('box', bark, u, 1.51, f + 0.161, 0.41, 0.41, 0.06, 0, 0, Math.PI / 4)
      piece('box', 0xffdc7b, u, 1.51, f + 0.205, 0.289, 0.289, 0.043, 0, 0, Math.PI / 4)
    }
    const post = x + side * (w / 2 - 0.08)
    for (const y of [0.24, 2.32, 2.56, 2.75])
      piece('box', y === 2.56 ? gilt : beamRed, post, y, f, 0.31, 0.13, 0.37)
    for (let j = 0; j < 3; j++)
      piece(
        'box',
        j === 1 ? gilt : beamRed,
        post,
        2.61 + 0.115 * j,
        f + 0.13 + 0.081 * j,
        0.3 + 0.18 * j,
        0.11,
        0.35 + 0.17 * j,
      )
    piece('box', 0xc25129, x + side * 0.289, 1.22, f + 0.111, 0.546, 2.11, 0.035)
    for (const y of [0.52, 1.66])
      piece('box', bark, x + side * 0.289, y, f + 0.135, 0.421, 0.54, 0.048)
    for (const y of [0.9, 1.13])
      piece('box', gilt, x + side * 0.288, y, f + 0.166, 0.486, 0.027, 0.034)
    piece('box', gilt, x + side * 0.14, 1.011, f + 0.177, 0.104, 0.124, 0.074, 0, 0, 0.785)
    if (!ornate) continue
    for (let j = 0; j < 9; j++) {
      const t = (j - 4) * 0.151
      piece(
        'box',
        j % 2 ? gilt : trim,
        x + side * 0.684,
        0.304 + j * 0.24,
        f + 0.117,
        0.146,
        0.115,
        0.045,
        0,
        0,
        Math.PI / 4,
      )
      piece('box', 0xffd67b, mid + t, 2.111, f + 0.24, 0.075, 0.075, 0.021, 0, 0, 0.785)
    }
    // Woven lattice panels on the gable walls.
    for (const s of [-1, 1]) {
      const zz = z + s * d * 0.217
      const edge = x + side * (w * 0.5 + 0.055)
      piece('box', ink, edge, 1.57, zz, 0.077, 1.72, d * 0.302)
      piece('box', 0xed9242, edge + side * 0.052, 1.57, zz, 0.052, 1.54, d * 0.258)
      for (let i = -2; i <= 2; i++)
        piece('box', bark, edge + side * 0.09, 1.57, zz + i * d * 0.056, 0.044, 1.59, 0.045)
      for (const y of [1.06, 1.6, 1.98])
        piece('box', bark, edge + side * 0.09, y, zz, 0.052, 0.052, d * 0.27)
    }
    const lx = x + side * (w / 2 - 0.33)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      const u = lx + Math.cos(a) * 0.172,
        v = f + 0.47 + Math.sin(a) * 0.172
      beam(
        0xff9751,
        [u, 1.99, v],
        [lx + Math.cos(a) * 0.238, 2.17, f + 0.47 + Math.sin(a) * 0.238],
        0.015,
        'twig',
      )
      beam(
        0xff9751,
        [u, 2.35, v],
        [lx + Math.cos(a) * 0.238, 2.17, f + 0.47 + Math.sin(a) * 0.238],
        0.015,
        'twig',
      )
    }
    piece('pole', 0xc62d21, lx, 1.724, f + 0.47, 0.118, 0.23, 0.118)
    piece('orb', gilt, lx, 1.87, f + 0.47, 0.13, 0.12, 0.13)
  }
}

export function porcelain(
  { piece, beam, random }: Brush,
  { x, z, w, d }: House,
  ornate: boolean,
  flavor: Flavor,
) {
  const width = w + 1.04,
    span = d / 2 + 0.79
  const cols = Math.ceil(width / (ornate ? 0.196 : 0.313)),
    rows = ornate ? 13 : 7
  const curve = (t: number) => 3.015 + flavor.pitch * (1 - t) ** 1.84
  const rise = (u: number) => flavor.rise * (2 * u) ** 6
  const palette = ornate ? [0x26435b, 0x2f5064, 0x355c72, 0x345769] : [0x455b69, 0x394a5b, 0x4e6476]
  for (let j = 0; j < cols; j++) {
    const u = (j + 0.5) / cols - 0.5,
      px = x + width * u,
      eave = rise(u)
    const step = width / cols
    for (const s of [-1, 1]) {
      for (let k = 0; k < rows; k++) {
        const a = k / rows,
          b = (k + 1) / rows
        const top = curve(a) + eave,
          end = curve(b) + eave
        const length = Math.hypot(top - end, span / rows)
        const rx = s * (Math.atan2(top - end, span / rows) - 0.089)
        const y = (top + end) / 2,
          pz = z + s * (a + b) * span * 0.5
        piece(
          'box',
          palette[Math.floor(random() * palette.length)],
          px,
          y,
          pz,
          step + 0.012,
          0.109,
          length + 0.04,
          rx,
          0,
          Math.atan((12 * flavor.rise * (2 * u) ** 5) / width),
        )
        beam(
          ornate ? 0x587f8b : 0x718492,
          [px, top + 0.061, z + s * a * span],
          [px, end + 0.083, z + s * (b * span + 0.027)],
          ornate ? 0.085 : 0.101,
        )
        if (ornate)
          piece('box', 0x203449, px, end + 0.055, z + s * b * span, step, 0.025, 0.038, rx)
      }
      const edge = z + s * span
      piece('pole', 0x223848, px, 3.022 + eave, edge, 0.223, 0.184, 0.223, Math.PI / 2)
      piece(
        'pole',
        ornate ? 0xc48c42 : 0x91a498,
        px,
        3.022 + eave,
        edge + s * 0.099,
        0.144,
        0.029,
        0.144,
        Math.PI / 2,
      )
      if (ornate) {
        piece('bud', gilt, px, 3.022 + eave, edge + s * 0.12, 0.077, 0.077, 0.043)
        piece('box', beamRed, px, 2.852 + eave, edge - s * 0.17, 0.105, 0.126, 0.51)
        piece('box', gilt, px, 2.852 + eave, edge + s * 0.089, 0.075, 0.061, 0.031)
      }
    }
    piece('box', 0x1d343f, px, 4.492 + flavor.pitch - 1.41 + eave, z, step + 0.02, 0.281, 0.319)
    piece(
      'box',
      ornate ? 0xd69a50 : 0x718492,
      px,
      4.62 + flavor.pitch - 1.41 + eave,
      z,
      step + 0.02,
      0.064,
      0.33,
    )
    if (ornate)
      piece(
        'pole',
        0x375063,
        px,
        4.737 + flavor.pitch - 1.41 + eave,
        z,
        0.177,
        step + 0.012,
        0.177,
        0,
        0,
        Math.PI / 2,
      )
  }
  for (const side of [-1, 1]) {
    const edge = x + side * width * 0.5
    for (const s of [-1, 1]) {
      const e = z + s * span
      for (let k = 0; k < rows; k++) {
        const a = k / rows,
          b = (k + 1) / rows
        beam(
          0x22343d,
          [edge, curve(a) + flavor.rise - 0.04, z + s * a * span],
          [edge, curve(b) + flavor.rise - 0.04, z + s * b * span],
          0.166,
        )
        const y = curve((a + b) / 2) + rise(w / 2 / width) - 0.13
        if ((a + b) * span * 0.5 <= d / 2)
          piece(
            'box',
            bark,
            x + side * (w * 0.5 - 0.036),
            (2.93 + y) / 2,
            z + s * (a + b) * span * 0.5,
            0.116,
            y - 2.93,
            span / rows + 0.015,
          )
      }
      piece('box', bark, x, 2.858, e - s * 0.41, w + 0.17, 0.153, 0.47)
      if (ornate) {
        beam(
          gilt,
          [edge, 3.55 + flavor.rise - 0.59, e],
          [edge + side * 0.16, 3.93 + flavor.rise - 0.59, e + s * 0.126],
          0.103,
        )
        piece(
          'bud',
          gilt,
          edge + side * 0.165,
          3.976 + flavor.rise - 0.59,
          e + s * 0.144,
          0.149,
          0.193,
          0.149,
        )
      }
    }
    piece('orb', gilt, edge, 3.192 + flavor.rise + flavor.pitch, z, 0.232, 0.351, 0.232)
    if (ornate) {
      for (let i = 0; i < 8; i++) {
        const a = i * 0.46
        piece(
          'pole',
          i % 3 ? 0x32536b : gilt,
          edge + side * (0.26 + 0.182 * Math.cos(a)),
          3.194 + flavor.rise + flavor.pitch + 0.205 * Math.sin(a),
          z,
          0.163,
          0.235,
          0.163,
          Math.PI / 2,
        )
      }
    }
  }
}
