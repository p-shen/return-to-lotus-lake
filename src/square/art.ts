import type { Address } from '../sim/streets'
import { materials, boughs, trimRoof, type Flavor } from './flavors'
import * as T from 'three'
import {
  blade,
  canopy,
  cottage,
  joinery,
  porcelain,
  triangles,
  type Detail,
  type Shape,
  type Style,
  type ModelSample,
} from './models'
import { houses, trees, stall, chess, plots } from './plan'

// Batch the miniature's painted wood, tiles, paving and leaves by shape.
// Each overhang keeps its own material so only the obstructing part fades.
export const shapes = {
  crown: new T.DodecahedronGeometry(0.52, 1),
  bud: new T.IcosahedronGeometry(0.5, 0),
  blade: blade(),
  twig: new T.CylinderGeometry(0.41, 0.5, 1, 6),
  box: new T.BoxGeometry(),
  orb: new T.SphereGeometry(0.5, 10, 7),
  leaf: new T.DodecahedronGeometry(0.52, 0),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 12),
}
type Batch = { matrix: T.Matrix4; color: number }
const up = new T.Vector3(0, 1, 0)
const timber = 0x934c2a,
  dark = 0x63372b,
  gold = 0xf6bb4d,
  tile = 0x32465b,
  red = 0xe74225
export function workshop(scene: T.Scene | T.Group, flavor: Flavor) {
  const palette = materials(flavor)
  let seed = 602
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pick = (options: number[]) => options[Math.floor(random() * options.length)]
  const layers: {
    bounds: T.Box3
    mat: T.MeshLambertMaterial
    group: T.Object3D
    opacity: number
  }[] = []
  let target: T.Object3D = scene
  const brush = { piece, beam, random }
  // Keep shared ground, people and collision data outside the model variants.
  // Capture each seed before the original so switching never changes the square.
  type Variant = { group: T.Group; sample: ModelSample }
  function collection(kind: keyof Detail) {
    const models = new Map<Style, Variant>()
    const recipes: { state: number; build: (style: Style) => void }[] = []
    function add(build: (style: Style) => void) {
      recipes.push({ state: seed, build })
      buildOne('Original', recipes.length - 1)
    }
    function buildOne(style: Style, i: number) {
      const entry = recipes[i]
      seed = entry.state
      const model = new T.Group()
      target = model
      entry.build(style)
      target = scene
      if (!models.has(style)) {
        const group = new T.Group()
        group.visible = style === 'Original'
        scene.add(group)
        models.set(style, { group, sample: { model, count: 0 } })
      }
      const variant = models.get(style)!
      variant.group.add(model)
      if (i === (kind === 'tree' ? 0 : 1)) variant.sample = { model, count: triangles(model) }
    }
    function select(detail: Detail) {
      const style = detail[kind]
      if (!models.has(style)) recipes.forEach((_, i) => buildOne(style, i))
      for (const [name, { group }] of models) group.visible = name === style
      return models.get(style)!.sample
    }
    return { add, select }
  }
  const groves = collection('tree'),
    shops = collection('house')
  const pending = new Map<Shape, Batch[]>()
  const transform = new T.Object3D()
  function piece(
    type: Shape,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.set(rx, ry, rz)
    transform.updateMatrix()
    if (!pending.has(type)) pending.set(type, [])
    pending.get(type)!.push({ matrix: transform.matrix.clone(), color: palette.get(c) ?? c })
  }
  function flush(bounds?: T.Box3, shadow = true, opacity = 0.14) {
    const mat = new T.MeshLambertMaterial()
    if (bounds) {
      mat.userData.fade = opacity
      layers.push({ bounds, mat, group: target, opacity })
    }
    for (const [shape, list] of pending) {
      const mesh = new T.InstancedMesh(shapes[shape], mat, list.length)
      list.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, new T.Color(color))
      })
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      target.add(mesh)
    }
    pending.clear()
    return mat
  }
  function beam(c: number, a: number[], b: number[], r: number, shape: Shape = 'pole') {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      delta = q.clone().sub(p)
    const e = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(up, delta.clone().normalize()),
    )
    piece(
      shape,
      c,
      (p.x + q.x) / 2,
      (p.y + q.y) / 2,
      (p.z + q.z) / 2,
      r,
      delta.length(),
      r,
      e.x,
      e.y,
      e.z,
    )
  }
  function lantern(x: number, y: number, z: number) {
    piece('pole', dark, x, y, z, 0.24, 0.53, 0.24)
    piece('orb', red, x, y, z, 0.46, 0.49, 0.46)
    for (const a of [-0.21, 0.21]) piece('pole', gold, x, y + a, z, 0.28, 0.065, 0.28)
    piece('pole', gold, x, y - 0.37, z, 0.05, 0.22, 0.05)
  }
  function bounds(x: number, z: number, w: number, d: number, base: number, h: number) {
    return new T.Box3(
      new T.Vector3(x - w / 2, base, z - d / 2),
      new T.Vector3(x + w / 2, h, z + d / 2),
    )
  }
  function tree(x: number, z: number, r: number, height: number, pink = false) {
    piece('pole', dark, x, height * 0.32, z, 2 * r, height * 0.64, 2 * r)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      beam(
        timber,
        [x, height * 0.32, z],
        [x + Math.sin(a) * height * 0.33, height * 0.74, z + Math.cos(a) * height * 0.33],
        r * 0.7,
      )
      beam(
        dark,
        [x, 0.72, z],
        [x + Math.sin(a) * r * 1.24, 0, z + Math.cos(a) * r * 1.24],
        r * 0.51,
      )
    }
    flush()
    const green = [0x4d893c, 0x649c39, 0x7db341, 0x92c749, 0xb1d75b]
    const rose = [0xb64a59, 0xe27280, 0xf58894, 0xffaaab, 0xffc2bb]
    for (let j = 0; j < 42; j++) {
      const a = j * 2.4,
        v = Math.sqrt(j / 42),
        u = height * 0.48 * v
      const xx = x + u * Math.cos(a),
        zz = z + u * Math.sin(a),
        yy = height * (1.18 - 0.44 * v * v) + random() * 0.28
      const b = height * (0.29 + 0.17 * random()),
        color = pink ? rose : green
      piece(
        'leaf',
        color[Math.floor((1 - v) * 2.9 + random() * 2)],
        xx,
        yy,
        zz,
        b * 1.25,
        b * 0.87,
        b,
        0.1,
        a,
        0.3,
      )
      for (let k = 0; k < 4; k++)
        piece(
          'leaf',
          pick(color.slice(2)),
          xx + (random() - 0.5) * b,
          yy + b * 0.34,
          zz + (random() - 0.5) * b * 0.71,
          b * 0.28,
          b * 0.19,
          b * 0.27,
          0,
          a,
        )
    }
    flush(bounds(x, z, height * 1.14, height * 1.14, height * 0.57, height * 1.42))
  }
  function makeTree(t: (typeof trees)[number], pink: boolean, style: Style) {
    if (style === 'Original') return tree(t.x, t.z, t.r, t.height, pink)
    canopy(brush, t, pink, style, flavor, () => flush())
    if (style !== 'Simple') boughs(brush, flavor, t.x, t.z, t.height)
    // More overlapping leaves would otherwise accumulate into an opaque screen.
    flush(
      bounds(t.x, t.z, t.height * 1.17, t.height * 1.17, t.height * 0.54, t.height * 1.46),
      true,
      style === 'Ornate' ? 0.025 : style === 'Layered' ? 0.065 : 0.14,
    )
  }
  function sign(label: string, x: number, y: number, z: number) {
    const canvas = document.createElement('canvas')
    canvas.width = 456
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#372c26'
    ctx.fillRect(0, 0, 456, 128)
    ctx.strokeStyle = '#efb457'
    ctx.lineWidth = 6
    ctx.strokeRect(6, 6, 444, 116)
    // Trade emblems remain readable when the lettering gets too small.
    ctx.fillStyle = '#ffda85'
    ctx.beginPath()
    ctx.arc(68, 64, 46, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = '#323953'
    ctx.strokeStyle = '#323953'
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    if (/茶|酒|酿|焙|咖/.test(label)) {
      ctx.fill(new Path2D('M39 57H87V74 Q64 114 39 74 Z'))
      ctx.stroke(new Path2D('M87 61 Q109 60 94 76 L85 78 M55 48 Q40 27 76 30 Q80 46 55 48'))
    } else if (/粉|面|麵/.test(label)) {
      ctx.fill(new Path2D('M33 65 H103 Q88 105 49 95 Z'))
      ctx.stroke(new Path2D('M60 59L96 31 M70 59L102 39 M41 59 Q53 35 64 50'))
    } else if (/木/.test(label)) {
      ctx.stroke(new Path2D('M34 86H102 M44 74V40H92V74 M34 40H102 M44 57H92'))
    } else if (/书|書|学/.test(label)) {
      ctx.fill(
        new Path2D('M30 41 Q47 36 64 47 V91 Q47 80 30 85Z M106 41 Q89 36 72 47 V91 Q89 80 106 85Z'),
      )
    } else if (/裁|织/.test(label)) {
      ctx.fill(new Path2D('M31 49 L57 34 Q67 54 79 34 L105 49 L96 67 L86 61 V91 H50 V61 L40 67Z'))
    } else if (/船|渔/.test(label)) {
      ctx.fill(new Path2D('M28 73 H108 L90 93 H46Z M62 32 V67 H35Z M70 25 L100 67 H70Z'))
    } else if (/粮/.test(label)) {
      ctx.stroke(new Path2D('M68 97V48 M68 80L42 66 M68 80L94 66 M68 63L46 45 M68 63L90 45'))
      ctx.fill(new Path2D('M68 55 Q50 40 68 26 Q86 40 68 55'))
    } else if (/早|点|點|包|餐/.test(label)) {
      ctx.fill(
        new Path2D('M33 75 Q35 55 61 52 L68 47 L76 52 Q99 56 102 75 Q94 95 67 92 Q36 94 33 75'),
      )
      ctx.stroke(new Path2D('M55 42L52 34 M68 38L68 28 M81 42L84 34'))
    } else {
      ctx.fill(
        new Path2D(
          'M68 94 Q67 56 34 51 Q35 91 68 94 M68 94 Q70 56 101 51 Q100 91 68 94 M68 69 Q49 51 68 27 Q87 50 68 69',
        ),
      )
    }
    ctx.font = 'bold 94px "Songti SC",serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff1bf'
    ctx.fillText(label, 282, 97, 304)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const plaque = new T.Mesh(new T.PlaneGeometry(2.28, 0.64), new T.MeshBasicMaterial({ map }))
    plaque.position.set(x, y, z)
    plaque.rotation.x = -0.62
    target.add(plaque)
    return plaque.material
  }
  function makeHouse(house: (typeof houses)[number], style: Style, site?: Address) {
    const { x, z, w, d, trim, sign: label } = house
    const front = z + d / 2
    if (style === 'Simple') cottage(brush, house, false)
    else {
      piece('box', 0xfbe3b8, x, 1.51, z, w, 3.02, d)
      piece('box', 0x94705a, x, 0.13, z, w + 0.08, 0.26, d + 0.08)
      for (const side of [-1, 1]) {
        const mid = x + side * (w * 0.25 + 0.33)
        piece('box', dark, mid, 1.35, front, w * 0.32, 1.73, 0.13)
        piece('box', 0xffbc5c, mid, 1.45, front + 0.07, w * 0.29, 1.39, 0.04)
        for (let i = -3; i <= 3; i++)
          piece('box', timber, mid + i * w * 0.045, 1.45, front + 0.111, 0.055, 1.48, 0.05)
        for (const y of [0.78, 1.15, 1.83, 2.14])
          piece('box', timber, mid, y, front + 0.125, w * 0.3, 0.065, 0.05)
        for (const dz of [-d / 2, d / 2])
          piece('box', dark, x + side * (w / 2 - 0.075), 1.5, z + dz, 0.19, 3, 0.2)
        piece('box', timber, x + side * 0.67, 1.4, front, 0.17, 2.8, 0.19)
        piece('box', dark, x + side * 0.295, 1.16, front + 0.05, 0.58, 2.32, 0.084)
        piece('orb', gold, x + side * 0.115, 1, front + 0.117, 0.117, 0.117, 0.068)
        for (let i = 0; i < 5; i++) {
          const zz = z + (i - 2) * d * 0.224
          piece('box', timber, x + side * w * 0.5, 1.5, zz, 0.08, 3, 0.12)
        }
        for (const y of [0.55, 2.17]) piece('box', timber, x + side * w * 0.5, y, z, 0.08, 0.15, d)
        for (let j = 0; j < 5; j++) {
          const u = x + side * (0.32 + ((w / 2 - 0.46) * (j + 0.5)) / 5)
          piece('box', trim, u, 2.17, front + 0.18, (w / 2 - 0.46) / 5 - 0.024, 0.47, 0.06)
          piece('box', 0xffdb91, u, 1.99, front + 0.22, (w / 2 - 0.46) / 5 - 0.024, 0.038, 0.035)
        }
        lantern(x + side * (w / 2 - 0.33), 2.17, front + 0.47)
      }
      piece('box', timber, x, 2.61, front, w, 0.42, 0.2)
      if (style === 'Ornate' && (flavor.id === 'indigo' || flavor.id === 'lotus')) {
        for (const side of [-1, 1]) {
          const px = x + side * (w / 2 - 0.46)
          piece(
            'orb',
            flavor.id === 'lotus' ? 0xfaf3db : flavor.cloth,
            px,
            0.317,
            front + 0.41,
            0.56,
            0.67,
            0.56,
          )
          piece(
            'pole',
            flavor.id === 'lotus' ? flavor.roof : 0xffedd7,
            px,
            0.46,
            front + 0.41,
            0.558,
            0.072,
            0.558,
          )
          piece('pole', flavor.roof, px, 0.63, front + 0.41, 0.41, 0.09, 0.41)
          for (let i = 0; i < 9; i++)
            piece(
              'blade',
              flavor.leaves[(i % 4) + 1],
              px,
              0.85,
              front + 0.41,
              0.25,
              0.65,
              0.83,
              1.11,
              i * 0.7,
              0.4,
            )
        }
      }
      if (style !== 'Original') joinery(brush, house, style === 'Ornate')
    }
    if (site && flavor.id === 'lotus' && style === 'Ornate') {
      // Establish trades at the door and preserve a continuous green ridge.
      const tradeColors: Partial<Record<Address, number>> = {
        counter: flavor.cloth,
        roastery: 0x93452f,
        noodleHouse: 0xb43337,
        joinery: 0x367779,
        tailor: 0x405e9e,
        loom: 0x405e9e,
        brewer: 0xbf812c,
        bindery: 0x395774,
        school: 0x49856a,
        landing: 0x33618c,
      }
      const accent = tradeColors[site] ?? 0x237973
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const u = x + side * (1.12 + j * 0.36)
          piece('box', accent, u, 2.45, front + 0.85, 0.346, 0.58, 0.04)
          piece('box', 0xffedc7, u, 2.241, front + 0.874, 0.346, 0.032, 0.018)
          piece('box', 0xffedc7, u, 2.476, front + 0.874, 0.107, 0.107, 0.018, 0, 0, Math.PI / 4)
        }
      }
    }
    const lettering = sign(label, x, 2.71, front + 1.05)
    flush(bounds(x, z, w, d, 0, 3))
    // Rising ridge and curved eaves. The wall line is well inside the roof.
    const roof = w + 0.97
    if (style === 'Simple') cottage(brush, house, true)
    else if (style !== 'Original') porcelain(brush, house, style === 'Ornate', flavor)
    else {
      const cols = Math.ceil(roof / 0.23)
      for (let i = 0; i < cols; i++) {
        const u = (i + 0.5) / cols - 0.5,
          xx = x + u * roof
        const rise = 0.42 * (u * 2) ** 6
        const c = pick([tile, 0x425567, 0x405467, 0x455d6b])
        for (const side of [-1, 1]) {
          for (let k = 0; k < 3; k++) {
            const dz = (d / 2 + 0.79) / 3,
              y = [4.4, 3.67, 3.21, 3.03]
            const top = y[k] + rise,
              bottom = y[k + 1] + rise
            const angle = side * Math.atan2(top - bottom, dz)
            piece(
              'box',
              c,
              xx,
              (top + bottom) / 2,
              z + side * (k + 0.5) * dz,
              roof / cols + 0.006,
              0.145,
              Math.hypot(top - bottom, dz) + 0.05,
              angle,
            )
            beam(
              0x587080,
              [xx, top + 0.072, z + side * k * dz],
              [xx, bottom + 0.072, z + side * (k + 1) * dz],
              0.088,
            )
          }
          piece('orb', tile, xx, 3.04 + rise, z + side * (d / 2 + 0.8), 0.216, 0.215, 0.215)
        }
        piece('box', tile, xx, 4.49 + rise, z, roof / cols + 0.01, 0.31, 0.27)
      }
      for (const side of [-1, 1]) {
        piece('orb', gold, x + side * roof * 0.49, 4.98, z, 0.21, 0.34, 0.21)
        piece('box', dark, x, 2.9, z + side * (d / 2 + 0.34), w + 0.31, 0.17, 0.57)
      }
    }
    if (style === 'Ornate') trimRoof(brush, flavor, house)
    // A few trade-specific silhouettes let a returning player navigate by roofline.
    if (site && flavor.id === 'indigo') {
      const ridge = 3.25 + flavor.pitch
      if (site === 'roastery' || site === 'brewer' || site === 'kiln') {
        for (let i = 0; i < (site === 'kiln' ? 2 : 1); i++) {
          const px = x + 1.49 + i * 0.49
          piece('box', 0xbc7252, px, ridge - 0.07, z, 0.43, 1.85, 0.48)
          for (const dy of [0.32, 0.69]) piece('box', 0x693b2a, px, ridge + dy, z, 0.49, 0.12, 0.53)
          piece('box', 0x3d3640, px, ridge + 0.861, z, 0.34, 0.023, 0.38)
        }
      }
      if (site === 'counter' || site === 'noodleHouse') {
        const edge = front + 0.94
        for (const side of [-1, 1]) {
          for (let j = 0; j < 4; j++) {
            const px = x + side * (1.23 + j * 0.37)
            piece(
              'box',
              site === 'counter' ? 0xb13c2e : 0x267975,
              px,
              2.39,
              edge,
              0.354,
              0.73,
              0.048,
            )
            piece('box', 0xffddb5, px, 2.12, edge + 0.03, 0.351, 0.044, 0.02)
            piece('pole', 0xffedcc, px, 2.45, edge + 0.03, 0.151, 0.024, 0.151, Math.PI / 2)
          }
        }
      }
      if (site === 'joinery' || site === 'school') {
        for (const side of [-1, 1]) {
          const px = x + side * 1.72
          piece('box', flavor.wood, px, ridge - 0.29, z + 0.89, 1.45, 0.91, 1.26)
          for (let j = -2; j <= 2; j++)
            piece('box', 0xffcc76, px + j * 0.25, ridge - 0.25, z + 1.531, 0.19, 0.51, 0.046)
          piece('box', flavor.roof, px, ridge + 0.18, z + 0.93, 1.73, 0.15, 1.72, 0.21)
          for (let j = -4; j <= 4; j++)
            piece('box', 0x6176a2, px + j * 0.18, ridge + 0.27, z + 0.93, 0.05, 0.073, 1.72, 0.21)
        }
      }
    }
    const roofMaterial = flush(bounds(x, z, roof, d + 1.6, 2.7, 6.6))
    lettering.onBeforeRender = () => {
      lettering.opacity = roofMaterial.opacity
    }
    lettering.transparent = true
  }
  function square() {
    // Sandstone setts with brick edging and a thin ochre grout line.
    function island(x: number, z: number, w: number, d: number) {
      piece('box', 0xb49370, x, -0.48, z, w, 0.93, d)
      const rows = Math.round(d / 0.5)
      for (let j = 0; j < rows; j++) {
        const count = Math.round(w / 0.85)
        for (let i = 0; i < count + (j % 2); i++) {
          const a = Math.max(0, i - 0.5 * (j % 2)),
            b = Math.min(count, i + 1 - 0.5 * (j % 2))
          const col = pick([0xf2d4a3, 0xeed09d, 0xefcd99, 0xe9c592, 0xf7dbaa, 0xe5c295])
          piece(
            'box',
            col,
            x - w / 2 + ((a + b) * w) / count / 2,
            -0.045,
            z - d / 2 + ((j + 0.5) * d) / rows,
            ((b - a) * w) / count - 0.015,
            0.09,
            d / rows - 0.014,
          )
        }
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < d; i++)
          piece(
            'box',
            0xe6cda3,
            x + s * (w / 2 - 0.12),
            0.039,
            z - d / 2 + i + 0.5,
            0.32,
            0.14,
            0.98,
          )
        for (let i = 0; i < w; i++) {
          const xx = x - w / 2 + i + 0.5
          if (Math.abs(xx) < 1.6 && (z < 0 ? s > 0 : s < 0)) continue
          piece('box', 0xe6cda3, xx, 0.039, z + s * (d / 2 - 0.12), 0.98, 0.14, 0.32)
        }
      }
    }
    island(0, -1.5, 24, 17)
    island(0, 15.5, 14, 7)
    // A stone lotus set into the paving, with a broken ring of blue tiles.
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24
      piece(
        'box',
        i % 4 === 0 ? 0x668c83 : 0xc2885c,
        Math.sin(a) * 1.85,
        0.003,
        1.55 + Math.cos(a) * 1.85,
        0.219,
        0.009,
        0.09,
        0,
        a,
      )
      if (i % 4 !== 0) continue
      piece(
        'orb',
        i % 8 === 0 ? 0xe8ae75 : 0xffe3b1,
        Math.sin(a) * 1.18,
        0.006,
        1.55 + Math.cos(a) * 1.18,
        0.446,
        0.009,
        1.02,
        0,
        a,
      )
      piece(
        'orb',
        0xbd8056,
        Math.sin(a) * 1.47,
        0.012,
        1.55 + Math.cos(a) * 1.47,
        0.098,
        0.013,
        0.103,
      )
    }
    for (const tree of trees) {
      for (let i = 0; i < 55; i++) {
        const a = random() * 6.28,
          len = tree.r + random() ** 2 * 2.8
        const px = tree.x + len * Math.sin(a),
          pz = tree.z + len * Math.cos(a)
        if ((pz > 6.68 && pz < 12.3) || pz < -9.7 || Math.abs(px) > 11.8) continue
        piece(
          'orb',
          tree.x === 8.95 || tree.x === 4.5 ? 0xf88d8d : pick([0xd99c43, 0xb2b74e, 0x939339]),
          px,
          0.016,
          pz,
          0.075,
          0.024,
          0.145,
          0,
          i,
        )
      }
    }
    for (let i = 0; i < 22; i++) {
      const z = 6.82 + i * 0.25
      piece('box', pick([0xb96332, 0xd88a43, 0xd18247]), 0, -0.045, z, 3.44, 0.14, 0.237)
      for (const s of [-1, 1]) {
        if (i % 3 === 0) {
          piece('box', dark, 1.62 * s, 0.1, z, 0.155, 1.42, 0.155)
          piece('orb', gold, 1.62 * s, 0.84, z, 0.2, 0.18, 0.2)
        }
      }
    }
    for (const x of [-1.62, 1.62]) {
      for (const z of [6.82, 12.07]) {
        piece('pole', dark, x, 1.27, z, 0.14, 2.48, 0.14)
        piece('box', timber, x + Math.sign(x) * 0.24, 2.39, z, 0.82, 0.105, 0.12)
        lantern(x + Math.sign(x) * 0.46, 2.05, z)
      }
    }
    for (const x of [-1.62, 1.62])
      for (const y of [0.24, 0.64]) piece('box', 0xa43c23, x, y, 9.45, 0.115, 0.12, 5.57)
    flush(undefined, false)
    const lake = new T.Mesh(
      new T.PlaneGeometry(150, 150),
      new T.MeshLambertMaterial({ color: flavor.lake }),
    )
    lake.rotation.x = -Math.PI / 2
    lake.position.y = -0.52
    lake.receiveShadow = true
    scene.add(lake)
    for (let i = 0; i < 1180; i++) {
      const x = random() * 54 - 27,
        z = random() * 51 - 20
      if (
        (Math.abs(x) < 12.3 && z < 7.4 && z > -10.35) ||
        (z > 11.7 && z < 19.36 && Math.abs(x) < 7.3)
      )
        continue
      if (i % 4 !== 0) {
        piece(
          'orb',
          pick([0x8eded0, 0x5cbcb3, 0x49b1b2]),
          x,
          -0.51,
          z,
          0.16 + random() * 0.66,
          0.02,
          0.045,
        )
        continue
      }
      const size = 0.26 + random() * 0.61
      piece('pole', pick([0x579742, 0x90ba41, 0x51995d]), x, -0.495, z, size, 0.036, size)
      if (random() > 0.67) {
        for (let a = 0; a < 6; a++)
          piece(
            'orb',
            a % 2 ? 0xff9db4 : 0xffcbcf,
            x + 0.084 * Math.sin(a * 1.047),
            -0.393,
            z + 0.084 * Math.cos(a * 1.047),
            0.135,
            0.235,
            0.135,
            0.65,
            a * 1.047,
          )
        piece('orb', gold, x, -0.33, z, 0.129, 0.17, 0.129)
      }
    }
    flush(undefined, false)
    for (const [i, t] of trees.entries())
      groves.add((style) => makeTree(t, i === 2 || i === 4, style))
    for (const b of plots) {
      piece('box', 0xa96d4a, b.x, 0.17, b.z, b.w, 0.34, b.d)
      piece('box', 0xfdd48e, b.x, 0.36, b.z, b.w + 0.06, 0.1, b.d + 0.06)
      for (let i = 0; i < b.w * b.d * 7; i++) {
        const x = b.x + (random() - 0.5) * b.w,
          z = b.z + (random() - 0.5) * b.d
        piece('leaf', pick([0x538f40, 0x81af37, 0x659827]), x, 0.54, z, 0.61, 0.45, 0.59)
        piece('orb', pick([0xff9c97, 0xf05a61, 0xffefba, 0xffbc24]), x, 0.77, z, 0.18, 0.17, 0.19)
      }
    }
    piece('pole', timber, chess.x, 0.28, chess.z, 0.34, 0.56, 0.34)
    piece('box', 0x89472b, chess.x, 0.55, chess.z, 0.8, 0.15, 0.8)
    piece('box', 0xefbd6a, chess.x, 0.64, chess.z, 0.68, 0.045, 0.68)
    for (let i = -3; i <= 3; i++) {
      piece('box', 0xa46239, chess.x + i * 0.094, 0.669, chess.z, 0.009, 0.008, 0.57)
      piece('box', 0xa46239, chess.x, 0.669, chess.z + i * 0.094, 0.57, 0.008, 0.009)
      piece(
        'pole',
        i % 2 ? red : tile,
        chess.x + i * 0.094,
        0.7,
        chess.z + 0.094 * (((i * i) % 5) - 2),
        0.079,
        0.06,
        0.079,
      )
    }
    flush()

    for (const house of houses) shops.add((style) => makeHouse(house, style))
    const { x, z, w, d } = stall
    piece('box', timber, x, 0.43, z, w, 0.86, d)
    for (let j = 0; j < 12; j++)
      piece('box', 0xd58843, x + (j - 5.5) * 0.244, 0.43, z + d / 2, 0.205, 0.76, 0.07)
    for (const s of [-1, 1]) piece('pole', dark, x + s * 1.4, 1.22, z - 0.36, 0.119, 2.44, 0.119)
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * 0.94
      piece('box', 0xe3a457, u, 0.9, z, 0.91, 0.18, 1)
      for (let j = 0; j < 16; j++)
        piece(
          'orb',
          [0xf99713, 0x99bb32, 0x99374d][i],
          u + ((j % 4) - 1.5) * 0.2,
          1.04 + random() * 0.08,
          z + (Math.floor(j / 4) - 1.5) * 0.21,
          0.23,
          0.236,
          0.23,
        )
    }
    flush()
    for (let i = 0; i < 10; i++) {
      const u = x + (i - 4.5) * 0.352,
        c = i % 2 ? 0xffe6aa : 0xef6842
      piece('box', c, u, 2.4, z, 0.352, 0.085, 2.05, 0.17)
      piece('orb', c, u, 2.18, z + 1, 0.352, 0.36, 0.09)
    }
    flush(bounds(x, z, 3.55, 2.12, 2, 2.7))
    // Far banks, bamboo and mountains beyond the playable islands.
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? 1 : -1
      for (let i = -24; i <= 24; i++) {
        const u = s * ((j < 2 ? 20 : 25) + random() * 3)
        const x = j < 2 ? u : i * 1.5,
          z = j < 2 ? i * 1.5 : u + 5
        piece('leaf', pick([0x628c49, 0x517f47, 0x8caa50]), x, 0, z, 6, 4 + random() * 6, 6)
        piece('leaf', 0x507571, x * 1.39, -1, z * 1.39, 10, 10 + random() * 12, 11)
      }
    }
    flush(undefined, false)
    const ray = new T.Ray()
    const position = new T.Vector3()
    return {
      select(detail: Detail) {
        return { tree: groves.select(detail), house: shops.select(detail) }
      },
      fade(camera: T.Camera, hero: T.Vector3, showcase = false) {
        position.copy(hero).y = 1.14
        ray.origin.copy(position)
        ray.direction.subVectors(camera.position, position).normalize()
        for (const { bounds, mat, group, opacity } of layers) {
          if (!showcase && group !== scene && !group.parent?.visible) continue
          const fade = !showcase && ray.intersectsBox(bounds)
          if (mat.transparent === fade) continue
          mat.transparent = fade
          mat.opacity = fade ? opacity : 1
          mat.depthWrite = !fade
          mat.needsUpdate = true
        }
      },
    }
  }
  function asset(build: () => void) {
    const model = new T.Group()
    target = model
    build()
    target = scene
    return model
  }
  return {
    square,
    shop: (sign: string, site: Address) =>
      asset(() => makeHouse({ ...houses[1], x: 0, z: 0, sign }, 'Ornate', site)),
    tree: (pink: boolean) => asset(() => makeTree({ ...trees[0], x: 0, z: 0 }, pink, 'Layered')),
  }
}
export function scenery(scene: T.Group, flavor: Flavor) {
  return workshop(scene, flavor).square()
}
