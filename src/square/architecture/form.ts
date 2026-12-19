import * as T from 'three'
import type { Flavor } from '../flavors'
import { shapes } from '../art'

export const wood = 0x81422c,
  oak = 0xc7793d,
  dark = 0x502f2a,
  cream = 0xffe8bf,
  gold = 0xffb940,
  teal = 0x187d79,
  deep = 0x124855,
  red = 0xd53e39,
  pink = 0xed7372,
  indigo = 0x28568e,
  jade = 0x68a676
const tapered = new T.CylinderGeometry(0.5, 0.33, 1, 12)
const trim = new T.CylinderGeometry(0.5, 0.5, 1, 8)

export type Studio = ReturnType<typeof studio>

// The buildings are painted in local metres, with the doorway toward +Z.
// Bake transformed details into five instance buffers per building. Materials
// stay local to the building so a single facade can fade behind the player.
export function studio(flavor?: Flavor) {
  const model = new T.Group()
  const tiles =
    flavor && flavor.id !== 'lotus'
      ? [1, 0.93, 0.87, 1.08].map((f) => new T.Color(flavor.roof).multiplyScalar(f).getHex())
      : [0x187d79, 0x207e7b, 0x19736f, 0x1b827d]
  const ridge =
    flavor && flavor.id !== 'lotus'
      ? new T.Color(flavor.roof).lerp(new T.Color(cream), 0.09).getHex()
      : 0x32938a
  let seed = 4567
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const transform = new T.Matrix4()
  const tmp = new T.Object3D()
  const batches = new Map<T.BufferGeometry, { color: number; matrix: T.Matrix4 }[]>()
  function at(x: number, y: number, z: number, a: number, fn: () => void) {
    const saved = transform.clone()
    transform.multiply(new T.Matrix4().makeRotationY(a).setPosition(x, y, z))
    fn()
    transform.copy(saved)
  }
  function piece(geometry: T.BufferGeometry) {
    const batch: { color: number; matrix: T.Matrix4 }[] = []
    batches.set(geometry, batch)
    return (
      color: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d = w,
      rx = 0,
      ry = 0,
      rz = 0,
    ) => {
      tmp.position.set(x, y, z)
      tmp.rotation.set(rx, ry, rz, 'YXZ')
      tmp.scale.set(w, h, d)
      tmp.updateMatrix()
      batch.push({ color, matrix: tmp.matrix.clone().premultiply(transform) })
    }
  }
  const b = piece(shapes.box),
    o = piece(shapes.orb),
    l = piece(shapes.leaf),
    c = piece(trim),
    j = piece(tapered)
  function finish() {
    const mat = new T.MeshLambertMaterial()
    for (const [geo, items] of batches) {
      if (!items.length) continue
      const m = new T.InstancedMesh(geo, mat, items.length)
      const tint = new T.Color()
      items.forEach(({ color, matrix }, i) => {
        m.setMatrixAt(i, matrix)
        m.setColorAt(i, tint.setHex(color))
      })
      m.receiveShadow = m.castShadow = true
      model.add(m)
    }
    return model
  }
  function sign(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg = dark,
    fg = cream,
    vertical = false,
  ) {
    b(bg, x, y, z, w + 0.04, h + 0.04, 0.1)
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = vertical ? 98 : 384
    canvas.height = Math.round((canvas.width * h) / w)
    const ctx = canvas.getContext('2d')!,
      H = (640 * h) / w
    ctx.scale(canvas.width / 640, canvas.width / 640)
    ctx.fillStyle = '#' + bg.toString(16)
    ctx.fillRect(0, 0, 640, H)
    ctx.strokeStyle = '#ffca74'
    ctx.lineWidth = Math.min(14, H * 0.03)
    ctx.strokeRect(13, 13, 614, H - 26)
    ctx.fillStyle = '#' + fg.toString(16)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font =
      'bold ' +
      (vertical ? Math.min(460, (0.84 * H) / text.length) : Math.min(570 / text.length, 0.77 * H)) +
      'px "Songti SC","PingFang SC",serif'
    if (vertical) [...text].forEach((s, i) => ctx.fillText(s, 320, ((i + 0.57) * H) / text.length))
    else ctx.fillText(text, 320, H * 0.55)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 8
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }))
    m.position.set(x, y, z + 0.055)
    m.applyMatrix4(transform)
    model.add(m)
  }
  function lantern(x: number, y: number, z: number, color = red, size = 1) {
    const r = size
    c(dark, x, y + 0.44 * r, z, 0.035, 0.44 * r)
    o(color, x, y, z, 0.52 * r, 0.69 * r, 0.52 * r)
    for (const s of [-1, 1]) {
      c(gold, x, y + s * 0.29 * r, z, 0.32 * r, 0.08 * r)
      c(dark, x, y + s * 0.335 * r, z, 0.24 * r, 0.044 * r)
      c(pink, x, y + s * 0.18 * r, z, 0.458 * r, 0.018 * r)
    }
    c(gold, x, y - 0.45 * r, z, 0.055 * r, 0.25 * r)
    j(red, x, y - 0.55 * r, z, 0.105 * r, 0.2 * r, 0.11 * r, Math.PI)
  }
  function windowPane(x: number, y: number, z: number, w: number, h: number, col = 0xffbc60) {
    b(dark, x, y, z, w, 0.04 + h, 0.11)
    b(col, x, y, z + 0.06, w - 0.16, h - 0.14, 0.045)
    const n = Math.max(3, Math.round(w / 0.32))
    for (let i = 1; i < n; i++) b(wood, x - w / 2 + (w * i) / n, y, z + 0.108, 0.045, h, 0.05)
    for (const s of [-1, 1]) {
      b(wood, x, y + s * h * 0.31, z + 0.11, w, 0.07, 0.065)
      b(oak, x, y + s * h * 0.5, z + 0.1, w + 0.06, 0.08, 0.14)
    }
  }
  function roof(
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    rise: number,
    rot = 0,
  ) {
    at(x, y, z, rot, () => {
      const cols = Math.ceil(width / 0.28),
        step = width / cols,
        d = depth / 2
      for (let i = 0; i < cols; i++) {
        const u = (i + 0.5) / cols - 0.5,
          X = u * width,
          edge = 0.205 * (u * 2) ** 6
        const tile = tiles[(i * 7 + (i % 3)) % 4]
        for (const side of [-1, 1]) {
          for (let a = 0; a < 5; a++) {
            const t = a / 5,
              q = t + 0.2,
              h = rise * (1 - t) ** 1.55,
              v = rise * (1 - q) ** 1.55,
              ang = side * Math.atan2(h - v, d / 5),
              length = Math.hypot(d / 5, h - v)
            const Y = edge + (h + v) / 2,
              Z = side * d * (t + 0.1)
            b(tile, X, Y, Z, step + 0.02, 0.12, length + 0.025, ang)
            c(ridge, X, Y + 0.065, Z, 0.083, length + 0.035, 0.083, ang + Math.PI / 2)
          }
          b(wood, X, edge - 0.11, side * (d - 0.12), step + 0.022, 0.19, 0.24)
          c(deep, X, edge, side * d, 0.217, 0.13, 0.217, Math.PI / 2)
          c(0x7ec1a4, X, edge, side * (d + 0.071), 0.115, 0.025, 0.115, Math.PI / 2)
          b(gold, X, edge - 0.18, side * (d - 0.015), step + 0.02, 0.038, 0.05)
        }
        b(deep, X, rise + edge + 0.06, 0, step + 0.02, 0.2, 0.29)
        b(0x419489, X, rise + edge + 0.178, 0, step + 0.015, 0.062, 0.3)
      }
      for (let i = 0; i < 14; i++)
        b(
          wood,
          0,
          (rise * 0.82 * (i + 0.5)) / 14 - 0.14,
          0,
          width - 1,
          0.13,
          depth * 0.76 * (1 - (i + 0.5) / 14),
        )
      for (const s of [-1, 1]) {
        c(deep, (s * width) / 2, rise + 0.34, 0, 0.19, 0.35)
        o(gold, (s * width) / 2, rise + 0.52, 0, 0.16, 0.18)
      }
    })
  }
  function plant(x: number, y: number, z: number, size = 0.6, col = teal, flowers = true) {
    j(col, x, y + size * 0.35, z, size, size * 0.72)
    c(cream, x, y + 0.68 * size, z, size * 1.05, 0.083)
    c(dark, x, y + 0.73 * size, z, 0.93 * size, 0.052)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        d = size * (0.27 + 0.25 * rand()),
        X = x + Math.cos(a) * d,
        Z = z + Math.sin(a) * d,
        Y = y + size * (1 + 0.3 * rand())
      l(
        [0x518949, 0x89b649, 0x398568][i % 3],
        X,
        Y,
        Z,
        size * 0.43,
        0.9 * size,
        0.39 * size,
        0.7,
        -a + 1.57,
      )
      if (i % 2 === 0 && flowers) {
        o(i % 3 === 0 ? gold : pink, X, Y + size * 0.28, Z, size * 0.33, 0.27 * size)
        o(cream, X, Y + size * 0.4, Z, size * 0.14, size * 0.09)
      }
    }
  }

  return { b, o, l, c, j, rand, finish, at, sign, lantern, windowPane, roof, plant }
}
