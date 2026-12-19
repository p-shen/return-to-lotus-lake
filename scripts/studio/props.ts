import * as T from 'three'
import { stage, f } from './stage'
export const cream = 0xfff3d2,
  jade = f.roof,
  coral = f.cloth,
  gold = 0xf7bb4f,
  clay = 0x9d492b,
  ink = 0x472937,
  wood = 0x95502d,
  honey = 0xd9893e
export function craft(parent: T.Object3D = stage) {
  function item(geo: T.BufferGeometry, c: number, x: number, y: number, z: number) {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, roughness: 0.68 }))
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    return item(new T.BoxGeometry(w, h, d), c, x, y, z)
  }
  function ball(c: number, x: number, y: number, z: number, w: number, h = w, d = w) {
    const m = item(new T.SphereGeometry(0.5, 20, 14), c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function cyl(
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    base = r,
    sides = 36,
  ) {
    return item(new T.CylinderGeometry(r, base, h, sides), c, x, y, z)
  }
  function ring(c: number, x: number, y: number, z: number, r: number, t: number) {
    const m = item(new T.TorusGeometry(r, t, 10, 40), c, x, y, z)
    m.rotation.x = Math.PI / 2
    return m
  }
  function rod(c: number, a: number[], b: number[], radius: number) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      v = q.clone().sub(p)
    const m = cyl(c, 0, 0, 0, radius, v.length(), radius, 10)
    m.position.copy(p.lerp(q, 0.5))
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    return m
  }
  function group(x = 0, y = 0, z = 0, s = 1) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.scale.setScalar(s)
    parent.add(g)
    return g
  }
  return { box, ball, cyl, ring, rod, group, item }
}

export function dish(index: number, x = 0, y = 0, z = 0, scale = 1) {
  const plate = craft().group(x, y, z, scale)
  const { ball, cyl, ring, box, rod, item } = craft(plate)
  const green = 0x488933,
    wheat = 0xe89232
  function bowl(c: number, r: number, h: number, liquid: number, rim = cream) {
    cyl(c, 0, 0.045, 0, r * 0.59, 0.09)
    cyl(c, 0, h * 0.5, 0, r, h, r * 0.59)
    ring(rim, 0, h, 0, r, 0.034)
    ring(c === cream ? jade : gold, 0, h * 0.84, 0, r * 0.944, 0.012)
    cyl(liquid, 0, h + 0.006, 0, r - 0.025, 0.022)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      ball(rim, Math.sin(a) * r * 0.825, h * 0.56, Math.cos(a) * r * 0.825, 0.075, 0.106, 0.075)
    }
  }
  if (index === 0) {
    cyl(0xe69c48, 0, 0.36, 0, 0.93, 0.67)
    for (let j = 0; j < 4; j++) ring(j === 2 ? wood : honey, 0, 0.09 + j * 0.21, 0, 0.926, 0.045)
    for (let i = -4; i <= 4; i++)
      box(
        i % 2 ? 0xffce72 : 0xf4b64d,
        i * 0.182,
        0.705,
        0,
        0.177,
        0.05,
        Math.sqrt(0.76 - (i * 0.182) ** 2) * 2,
      )
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++)
        if (i * i + j * j <= 19 && (i + j) % 2 === 0)
          box(0xe59d43, i * 0.182, 0.735, j * 0.182, 0.18, 0.015, 0.181)
    ring(honey, 0, 0.744, 0, 0.864, 0.073)
    ring(wood, 0, 0.77, 0, 0.177, 0.047).rotation.x = 0
  } else if (index === 1) {
    ball(wheat, 0, 0.37, 0, 1.89, 0.95, 1.53)
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.158
      ball(
        i % 2 ? 0xf6bc5d : 0xffca72,
        Math.sin(a) * 1.1,
        0.69 - i * i * 0.012,
        0,
        0.46,
        0.31,
        0.97 - i * i * 0.017,
      ).rotation.z = -a
    }
    for (let i = 0; i < 26; i++)
      box(
        i % 2 ? green : 0x83ae37,
        Math.cos(i * 11) * 0.65,
        0.844 - 0.16 * Math.cos(i * 11) ** 2 + 0.018 * Math.sin(i),
        Math.sin(i * 2.4) * 0.33,
        0.093,
        0.064,
        0.066,
      ).rotation.y = i
  } else if (index === 2) {
    for (const s of [-1, 1])
      for (const j of [-1, 1]) {
        const px = s * 0.299 + j * 0.111
        ball(j < 0 ? 0xc75a1f : 0xef972f, px, 0.25, 0, 0.37, 0.42, 2.3)
        for (let i = -6; i <= 6; i++)
          ball(
            i % 3 ? 0xf3a232 : 0xfbba4c,
            px + 0.03 * Math.sin(i * 2),
            0.31,
            i * 0.162,
            0.32,
            0.29 + 0.062 * Math.cos(i),
            0.335,
          )
      }
    plate.rotation.y = -0.73
  } else if (index === 3) {
    bowl(cream, 0.91, 0.59, 0xe6b365, 0x23768a)
    for (let i = 0; i < 9; i++) {
      const m = item(
        new T.TorusGeometry(0.38, 0.043, 6, 36),
        0xfff1cb,
        0.31 * Math.cos(i * 1.31),
        0.623 + i * 0.009,
        0.27 * Math.sin(i * 1.31),
      )
      m.rotation.x = Math.PI / 2 + 0.054 * Math.cos(i)
      m.scale.x = 0.88
    }
    for (let j = 0; j < 6; j++) {
      const a = j * 1.27,
        u = 0.41 * Math.cos(a),
        v = 0.37 * Math.sin(a)
      box(j % 2 ? 0x944522 : 0x7a371e, u, 0.79, v, 0.31, 0.198, 0.245).rotation.y = a
      box(0xbf7840, u, 0.89, v, 0.277, 0.015, 0.052).rotation.y = a
    }
  } else if (index === 4) {
    cyl(honey, 0, 0.19, 0, 0.9, 0.37, 0.79)
    cyl(0xffcb56, 0, 0.37, 0, 0.81, 0.05)
    for (let i = 0; i < 24; i++)
      ball(
        wheat,
        0.859 * Math.cos((i * Math.PI) / 12),
        0.24,
        0.859 * Math.sin((i * Math.PI) / 12),
        0.171,
        0.38,
        0.17,
      )
    for (let j = -3; j <= 3; j++)
      ball(
        j % 2 ? 0xfad769 : 0xffeda0,
        0.37 * Math.sin(j * 0.64),
        0.49,
        0.37 * Math.cos(j * 0.64),
        0.29,
        0.177,
        0.774,
      ).rotation.y = j * 0.64
    ball(0x7c9e36, 0, 0.54, -0.24, 0.23, 0.122, 0.473).rotation.y = -0.66
  } else if (index === 5) {
    const half = new T.Shape()
    half.absarc(0, 0, 0.98, 0, Math.PI, false)
    half.closePath()
    const p = item(
      new T.ExtrudeGeometry(half, {
        depth: 0.39,
        bevelThickness: 0.081,
        bevelSize: 0.064,
        bevelSegments: 4,
      }),
      wheat,
      0,
      0.12,
      0.38,
    )
    p.rotation.x = -Math.PI / 2
    for (let i = 0; i <= 14; i++)
      ball(
        0xf5b855,
        Math.cos((i * Math.PI) / 14) * 0.955,
        0.51,
        0.38 - Math.sin((i * Math.PI) / 14) * 0.955,
        0.19,
        0.126,
        0.196,
      )
    for (let i = 0; i < 7; i++)
      ball(i % 2 ? 0x7d3030 : 0x92372a, 0.65 - i * 0.184, 0.339, 0.442, 0.19, 0.205, 0.15)
    plate.rotation.y = -0.35
  } else if (index === 6) {
    cyl(0xf2bb48, 0, 0.35, 0, 0.797, 0.65, 0.762)
    for (let i = 0; i < 15; i++)
      ball(
        0xffd36e,
        0.714 * Math.sin(i * 0.419),
        0.35,
        0.714 * Math.cos(i * 0.419),
        0.31,
        0.68,
        0.31,
      )
    cyl(0xffe389, 0, 0.676, 0, 0.754, 0.08)
    for (const i of [-1, 1])
      ball(cream, i * 0.172, 0.817, 0, 0.28, 0.274, 0.416).rotation.y = i * 0.52
  } else if (index === 7) {
    for (let i = 0; i < 3; i++) {
      const shape = new T.Shape()
      shape.absarc(0, 0, 0.71, 0, Math.PI * 2, false)
      for (let j = 0; j < 8; j++) {
        const h = new T.Path()
        h.absarc(
          0.428 * Math.cos((j * Math.PI) / 4),
          0.428 * Math.sin((j * Math.PI) / 4),
          0.123,
          0,
          Math.PI * 2,
          true,
        )
        shape.holes.push(h)
      }
      const m = item(
        new T.ExtrudeGeometry(shape, {
          depth: 0.08,
          bevelSize: 0.026,
          bevelThickness: 0.036,
          bevelSegments: 2,
        }),
        i === 2 ? 0xffce72 : honey,
        (i - 1) * 0.26,
        0.095 + i * 0.21,
        (1 - i) * 0.21,
      )
      m.rotation.x = -Math.PI / 2 + 0.094 * i
    }
  } else if (index === 12 || index === 13) {
    bowl(index === 12 ? honey : clay, 0.76, 0.344, wood, gold)
    if (index === 12) box(0xeabd7a, -0.683, 0.26, 0.48, 0.86, 0.156, 0.328).rotation.y = 0.599
    for (let j = 0; j < 26; j++) {
      const u = Math.sqrt(j) * 0.117,
        a = j * 2.4,
        px = u * Math.cos(a),
        pz = u * Math.sin(a),
        h = 0.725 - u * 0.44
      ball(index === 12 ? 0xb15a2e : 0x512922, px, h, pz, 0.265, 0.208, 0.35).rotation.y = a
      ball(index === 12 ? 0x74391f : 0x341a15, px, h + 0.098, pz, 0.024, 0.028, 0.27).rotation.y = a
    }
  } else if (index === 15) {
    for (let i = -2; i <= 2; i++) {
      const u = i * 0.163
      rod(cream, [u, 0.249, 0.997], [u * 0.81, 0.25, 0.14], 0.082)
      for (let j = -1; j <= 1; j++)
        rod(
          green + (j + 1) * 0x132305,
          [u * 0.81, 0.25, 0.21],
          [u * 1.34 + j * 0.138, 0.33 + (j + 1) * 0.05, -1.14 + 0.12 * Math.sin(i * 4 + j)],
          0.064,
        )
    }
    box(0xda9139, 0, 0.25, 0.188, 0.819, 0.328, 0.17)
    plate.rotation.y = -0.656
  } else {
    const handled = [9, 14].includes(index)
    const r = handled ? 0.606 : 0.736
    if (index >= 10) {
      cyl(cream, 0, 0.04, 0, 0.93, 0.075)
      ring(jade, 0, 0.091, 0, 0.86, 0.033)
    }
    bowl(
      ({ 8: jade, 9: 0x246c90, 10: cream, 11: 0x70b69a, 14: cream } as Record<number, number>)[
        index
      ],
      r,
      0.773,
      (
        { 8: 0xc26f16, 9: 0x361e16, 10: 0xfdd95b, 11: 0x88b441, 14: 0xaf6126 } as Record<
          number,
          number
        >
      )[index],
      index === 10 ? gold : cream,
    )
    if (handled) ring(index === 9 ? 0x256283 : cream, 0.657, 0.437, 0, 0.267, 0.077).rotation.x = 0
    if (index === 11 || index === 10)
      for (let i = -1; i <= 1; i++)
        ball(index === 11 ? 0x358040 : 0xe8a72d, i * 0.21, 0.81, 0, 0.18, 0.055, 0.37).rotation.y =
          i * 0.85
    if (index === 14)
      for (let i = 0; i < 3; i++)
        ball(0xffecbc, 0, 0.803, 0.18 - i * 0.16, 0.149 + i * 0.109, 0.014, 0.105)
  }
  return plate
}
