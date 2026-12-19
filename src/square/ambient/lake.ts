import { wildlife } from '../../sim/wildlife'
import type { World } from '../../sim/model'
import type { Brush } from './brush'

const cream = 0xfff0cc,
  ochre = 0xf4a227,
  ink = 0x322737,
  snow = 0xfffdf4

function duck(
  b: Brush,
  x: number,
  y: number,
  z: number,
  size: number,
  angle: number,
  t: number,
  mother: boolean,
) {
  const { orb, ring } = b
  const front = Math.sin(angle),
    side = Math.cos(angle)
  const dip = Math.max(0, Math.cos(t * 1.46)) ** 10
  const h = z + size * (11.3 - 7 * dip + 0.5 * Math.sin(t * 2.5))
  const body = mother ? snow : 0xffdc68
  const head = mother ? 0xfff4d3 : 0xffdc68
  const hx = x + front * size * (5 + 3 * dip),
    hy = y + side * size * (5 + 3 * dip)
  for (let k = 0; k < 2; k++) {
    const phase = (t * 0.57 + k * 0.5) % 1
    const r = size * (12 + phase * 21)
    ring(
      0xdefee1,
      x - front * phase * size * 11,
      y - side * phase * size * 11,
      z + 0.45,
      r,
      r * 1.3,
      1,
      angle,
      -Math.PI / 2,
    )
  }
  orb(body, x, y, z + 4.6 * size, 12 * size, 10 * size, 18 * size, angle)
  orb(head, hx, hy, h, 9 * size, 9 * size, 9.8 * size, angle)
  orb(
    ochre,
    hx + front * size * 5,
    hy + side * size * 5,
    h - size * 1.5,
    4.95 * size,
    2.2 * size,
    5.2 * size,
    angle,
  )
  orb(
    cream,
    x - front * 9 * size,
    y - side * 9 * size,
    z + size * 7,
    6 * size,
    3.8 * size,
    6 * size,
    angle,
    0.56,
  )
  for (const s of [-1, 1]) {
    const dx = side * s * size,
      dy = -front * s * size
    orb(
      mother ? 0xecd2ad : 0xfdb635,
      x + dx * 4.75 - front * size,
      y + dy * 4.75 - side * size,
      z + size * 5.9,
      4 * size,
      5.6 * size,
      12 * size,
      angle,
      0.21,
    )
    orb(
      ink,
      hx + dx * 3.76 + front * size * 2.3,
      hy + dy * 3.76 + side * size * 2.3,
      h + 0.87 * size,
      1.54 * size,
      1.68 * size,
    )
  }
}

function cat(
  { orb, ear, box, haze }: Brush,
  x: number,
  y: number,
  z: number,
  r: number,
  t: number,
  awake: boolean,
) {
  const fur = 0xec933e,
    brown = 0xa7462b
  const breath = Math.sin(t * 1.85) * 0.32
  const flick = Math.sin(t * 1.36)
  function dot(
    c: number,
    u: number,
    v: number,
    h: number,
    w: number,
    d: number,
    depth = w,
    yaw = 0,
  ) {
    orb(c, x + u * r, y + v * r, z + h * r, w * r, d * r, depth * r, yaw)
  }
  haze(0x47393a, x, y, z + 0.35, 24 * r, 0.295, 11 * r)
  dot(fur, -1, -1, 5, 17, 9.8 + breath, 11)
  for (let i = 0; i < 3; i++) dot(brown, -6 + i * 3.37, -3, 8.82 + breath, 1.57, 1.52, 5.17, 0.27)
  dot(cream, 1, 3.3, 2.68, 10, 4.17, 5.49)
  // The tail curls forward, with the free end moving furthest.
  for (let k = 0; k < 11; k++) {
    const a = (k / 10) * Math.PI
    dot(
      k > 8 ? cream : k % 3 === 0 ? brown : fur,
      -5.21 - 5.76 * Math.sin(a),
      2.42 - 4.11 * Math.cos(a) + flick * (k / 10),
      3.1 + Math.cos(a),
      3,
      3.14,
      3.26,
    )
  }
  const h = awake ? 9.3 : 6.2
  dot(fur, 5.4, 2.32, h, 10, 9.67, 9.95)
  dot(cream, 5.4, 5.42, h - 1.07, 7.46, 5.6, 4.6)
  dot(0xeb7767, 5.4, 7.67, h - 0.56, 1.43, 1.21)
  for (const s of [-1, 1]) {
    const u = x + (5.4 + s * 3.1) * r
    ear(fur, u, y + 2.32 * r, z + (h + 4.4) * r, 4.9 * r, 5.58 * r, 4 * r, 0, 0, -s * 0.22)
    ear(0xf38c78, u, y + 3.06 * r, z + (h + 4.56) * r, 2.8 * r, 3.71 * r, 2.87 * r, 0, 0, -s * 0.22)
    box(
      ink,
      x + (5.4 + s * 2.03) * r,
      y + 6.81 * r,
      z + (h + 0.73) * r,
      1.79 * r,
      (awake ? 1.76 : 0.46) * r,
      1.13 * r,
      0,
      0,
      0.19 * s,
    )
    dot(cream, 6.58 + s * 2, 5.75, 2.01, 3.74, 3.56)
  }
}

export function lake(b: Brush, w: World, reduced: boolean, t: number) {
  const { cats, ducks, birds } = wildlife(w, reduced)
  for (const p of cats) cat(b, p.x, p.y, p.z, p.size, t, p.awake)
  for (const [i, p] of ducks.entries()) duck(b, p.x, p.y, p.z, p.size, p.angle, t + i * 3, p.mother)
  for (const { x: u, y: v, z: h, size: r, wing, ground: z, flying } of birds) {
    b.orb(0x714737, u, v, h, 9 * r, 6 * r, 6.16 * r)
    b.orb(0xb37245, u + 3.58 * r, v, h + 2.2 * r, 5.79 * r, 5.65 * r)
    b.orb(cream, u + 2.83 * r, v + 1.27 * r, h, 4.39 * r, 5.25 * r)
    b.orb(ink, u + 4.32 * r, v + 2.39 * r, h + 2.88 * r, 1.15 * r, 1.32 * r)
    b.box(ochre, u + 6.16 * r, v, h + 1.89 * r, 2.91 * r, 1.14 * r, 1.84 * r)
    for (const side of [-1, 1]) {
      const width = (flying ? 5 : 2.73) * r
      b.orb(
        0x644433,
        u - r,
        v + width * side * Math.cos(wing),
        h + width * Math.sin(wing),
        6.91 * r,
        2 * r,
        1.85 * width,
        0,
        -side * wing,
      )
    }
    b.haze(ink, u, v, z + 0.31, 8 * r, 0.12, 4 * r)
  }
}

export function line({ box, orb, ring }: Brush, t: number) {
  // A propped rod on the lake-facing side, beneath the near bench.
  for (const [x, y] of [
    [1132, 779],
    [1125, 775],
  ])
    box(0x964c2a, x, y, 7, 3, 14, 3)
  box(0xb06931, 1136, 789, 20, 2.08, 1.8, 53, 0.48, -0.52)
  box(0xffedc4, 1148, 809.2, 17, 0.58, 32, 0.58)
  orb(0xe84938, 1148, 809.2, 2 + Math.sin(3 * t), 4, 6)
  ring(
    cream,
    1148,
    809.2,
    0.38,
    10 + 3 * Math.cos(t * 3),
    10 + 3 * Math.cos(t * 3),
    1,
    0,
    -Math.PI / 2,
  )
}
