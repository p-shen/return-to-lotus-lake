import * as T from 'three'
import { workshop } from '../../src/square/art'
import { stage, photo, figure, f, sheet } from './stage'
import { craft, wood, ink, honey, cream, gold, coral, jade, dish } from './props'

const { box, ball, cyl, ring, rod } = craft()
function lantern(x: number, y: number, z: number, dusk: boolean) {
  cyl(ink, x, y + 1.5, z, 0.014, 3)
  const globe = ball(coral, x, y, z, 0.54, 0.62, 0.54)
  if (dusk) {
    globe.material.emissive.setHex(0xff6611)
    const light = new T.PointLight(0xff8628, 2.2, 3)
    light.position.set(x, y - 0.36, z)
    stage.add(light)
  }
  for (let i = -2; i <= 2; i++)
    ring(
      i % 2 ? gold : 0xff9849,
      x,
      y + i * 0.107,
      z,
      Math.sqrt(1 - (i * 0.351) ** 2) * 0.268,
      0.009,
    )
  for (const side of [-1, 1]) cyl(wood, x, y + side * 0.29, z, 0.134, 0.06)
  cyl(gold, x, y - 0.424, z, 0.028, 0.23, 0.046)
}
function garden(dusk: boolean, winter = false) {
  const art = workshop(stage, f)
  stage.background = new T.Color(dusk ? 0x2b4056 : 0xade4dd)
  box(dusk ? 0x184158 : 0x4cafa2, 0, -0.49, -6, 40, 0.19, 20)
  for (let j = -1; j <= 1; j++) {
    const house = art.shop(j === 0 ? '茶 舍' : '早 點', 'counter')
    house.position.set(j * 6.45, -0.7, -11 + (j % 2))
    stage.add(house)
  }
  for (let i = 0; i < 155; i++) {
    const x = Math.sin(i * 3.52) * 8,
      z = -2 - (i % 41) * 0.177
    box(
      dusk ? (i % 3 ? 0x476781 : 0xfdbc56) : i % 5 ? 0x98dad3 : cream,
      x,
      -0.38,
      z,
      0.19 + 0.2 * Math.cos(i),
      0.015,
      0.048,
    )
  }
  for (let i = 0; i < 37; i++) {
    const x = Math.sin(i * 4.18) * 6,
      z = -2.6 - (i % 7) * 0.387
    cyl(winter ? 0xa2bdbc : i % 2 ? 0x87ae39 : 0x588539, x, -0.34, z, 0.18 + (i % 5) * 0.038, 0.05)
    if (i % 3 === 0 && !winter) {
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4
        ball(
          j % 2 ? 0xff8599 : 0xffc8c2,
          x + 0.103 * Math.sin(a),
          -0.207,
          z + 0.103 * Math.cos(a),
          0.155,
          0.235,
          0.11,
        ).rotation.z = -0.72 * Math.sin(a)
      }
      ball(gold, x, -0.108, z, 0.116)
    }
  }
  for (let i = -11; i <= 11; i++) {
    box(i % 2 ? 0xe9a35f : 0xe49a57, i * 0.598, -0.071, 2.47, 0.59, 0.14, 9)
  }
  for (let x = -6; x <= 6; x += 1.5) {
    box(wood, x, 0.421, -1.94, 0.134, 0.876, 0.14)
    ball(gold, x, 0.92, -1.94, 0.165)
  }
  for (const y of [0.31, 0.747]) box(wood, 0, y, -1.94, 15, 0.079, 0.12)
}
function windowFrame(dusk: boolean) {
  for (const x of [-4.7, -0.32, 4.16]) {
    for (let i = -5; i <= 5; i++) {
      const p = x + i * 0.374
      if (Math.abs(i) === 5) box(jade, p, 1.98, -1.58, 0.66, 4.9, 0.19)
      box(wood, p, 3, -1.336, 0.036, 1.088, 0.07)
    }
    box(wood, x, 2.539, -1.347, 4.48, 0.088, 0.18)
    box(wood, x, 2.997, -1.347, 4.48, 0.055, 0.18)
    box(ink, x, 0.49, -1.474, 4.48, 0.996, 0.19)
    for (let i = -4; i <= 4; i++) box(wood, x + i * 0.478, 0.5, -1.36, 0.453, 0.946, 0.063)
    for (const y of [1, 3.49]) box(honey, x, y, -1.374, 4.48, 0.126, 0.305)
    lantern(x + 1.365, 2.37, -1.04, dusk)
  }
}
function leaves(flower: boolean, autumn: boolean) {
  for (let i = 0; i < 83; i++) {
    const x = 2.75 * Math.sin(i * 6.9786)
    const h = 2.52 - 0.139 * x * x + 0.154 * Math.cos(i)
    ball(
      autumn ? (i % 2 ? 0xfb9927 : 0xc44b22) : i % 2 ? 0x77a53e : 0x388552,
      x,
      h,
      -1.93 + 0.55 * Math.cos(i * 3.956),
      0.264,
      0.71,
      0.266,
    ).rotation.z = 1.34 * Math.sin(i)
    if (flower && i % 3 === 0) {
      for (let j = 0; j < 5; j++)
        ball(
          i % 2 ? 0xffaaaa : 0xff93aa,
          x + 0.126 * Math.cos(j * 1.257),
          h - 0.101 + 0.126 * Math.sin(j * 1.257),
          -1.286,
          0.156,
          0.165,
          0.123,
        )
      ball(gold, x, h - 0.101, -1.22, 0.119)
    }
  }
}
function table(w: number, y = 0.675) {
  for (let i = 0; i < 7; i++)
    box(i % 2 ? 0xad5630 : 0xbd6739, 0, y - 0.071, i * 0.267 - 0.12, w, 0.14, 0.26)
  box(gold, 0, y - 0.076, 1.635, w, 0.031, 0.021)
  for (const s of [-1, 1])
    for (const z of [0, 1.36]) box(wood, s * (w / 2 - 0.24), 0.29, z, 0.15, 0.58, 0.15)
}
function pot() {
  cyl(wood, 0, 0.756, 0.634, 0.393, 0.134)
  ball(0xdd7633, 0, 0.959, 0.634, 1.05, 0.496, 1.05)
  ring(gold, 0, 1.037, 0.634, 0.535, 0.036)
  ball(gold, 0, 1.067, 0.634, 0.968, 0.313, 0.968)
  cyl(ink, 0, 1.24, 0.634, 0.097, 0.081)
  for (const s of [-1, 1]) ring(ink, s * 0.501, 1, 0.633, 0.122, 0.026).rotation.x = 0
  for (let j = 0; j < 2; j++) {
    const points = Array.from(
      { length: 16 },
      (_, i) => new T.Vector3(j * 0.32 - 0.16 + 0.05 * Math.sin(i * 0.4), 1.17 + i * 0.037, 0.7),
    )
    stage.add(
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 24, 0.014, 6),
        new T.MeshBasicMaterial({ color: cream, opacity: 0.51, transparent: true }),
      ),
    )
  }
}
function pair(a: string, b: string, gap = 0.88,holdingBowl=false) {
  figure(a, -gap, 0.095, -0.55, 0.48, 1, true, -0.32,holdingBowl)
  figure(b, gap, 0.095, -0.55, -0.48, 1, true, 0.3,holdingBowl)
}
function family(id: string) {
  const home = id === 'home',
    lotus = id === 'lotus'
  garden(!lotus)
  if (home) {
    windowFrame(true)
    table(2.81)
    dish(8, 0.374, 0.69, 0.63, 0.335)
    dish(0, 0.932, 0.69, 0.95, 0.41)
    for (const x of [-4.52, 2.01]) {
      cyl(jade, x, 0.35, -0.982, 0.381, 0.7, 0.295)
      ring(cream, x, 0.689, -0.982, 0.398, 0.048)
      for (let j = -3; j <= 3; j++)
        ball(
          j % 2 ? 0x759731 : 0x2f7546,
          x + j * 0.129,
          1.04,
          -0.967 + 0.142 * Math.sin(j * 4),
          0.299,
          0.899,
          0.293,
        ).rotation.z = -j * 0.328
    }
    return photo(1600, 900, 8.11, {
      x: -1.06,
      z: 1.01,
      y: 1.194,
      tilt: 19,
      shadows: true,
      dusk: true,
    })
  }
  if (lotus) {
    leaves(true, false)
    pair('Grandma', 'Player', 0.726,true)
    box(wood, 0, 0.267, -0.599, 3.55, 0.237, 0.61)
    for (const s of [-1, 1]) box(wood, s * 1.35, 0.126, -0.599, 0.19, 0.282, 0.42)
    // A tray spanning the two laps supports the shared seed bowl.
    box(wood, 0, 0.576, 0.107, 1.575, 0.133, 0.728)
    box(honey, 0, 0.642, 0.443, 1.61, 0.073, 0.066)
    for (const side of [-1, 1]) {
      box(wood, side * 0.292, 0.27, 0.114, 0.087, 0.58, 0.47)
    }
    cyl(jade, 0, 0.783, 0.073, 0.389, 0.264, 0.229)
    ring(gold, 0, 0.912, 0.073, 0.38, 0.024)
    for (let j = 0; j < 43; j++) {
      const r = 0.046 * Math.sqrt(j)
      ball(
        j % 4 ? 0xd0db65 : 0xffe8ad,
        Math.sin(j * 2.4) * r,
        1.001 - r * 0.235,
        0.073 + Math.cos(j * 2.4) * r,
        0.115,
      )
    }
    for (let i = 0; i < 2; i++)
      rod(wood, [i ? 1.296 : -1.296, 0.45, -0.695], [i ? 1.296 : -1.296, 1.09, -0.695], 0.054)
    return photo(1600, 900, 5.42, { y: 0.926, z: 0, tilt: 14, shadows: true })
  }
  pair('Grandma', 'Player')
  for (const s of [-1, 1]) {
    figure(s < 0 ? 'Uncle He' : 'Assistant', s * 2, 0.021, -0.34, -s * 0.892, 0.94, true)
    figure(s < 0 ? 'Teacher' : 'Supplier', s * 2.62, 0, 0.568, -s * 1.42, 1, true)
    cyl(wood, s * 2.62, 0.14, 0.568, 0.314, 0.28)
    cyl(honey, s * 2.62, 0.258, 0.568, 0.339, 0.083)
    lantern(s * 1.769, 2.026, -1.41, true)
    dish(10, s * 0.794, 0.687, 0.262, 0.294)
    dish(s < 0 ? 0 : 3, s * 1.551, 0.687, 0.69, 0.488)
    dish(11, s * 1.025, 0.687, 1.22, 0.322)
  }
  table(4.32)
  pot()
  return photo(1600, 900, 6.52, { y: 0.786, z: 0.019, tilt: 13, dusk: true, shadows: true })
}
function gathering(i: number, dusk: boolean) {
  garden(dusk, i === 2)
  table(i === 1 ? 6 : 4.6)
  if (i === 2) windowFrame(dusk)
  else leaves(i === 3, i === 1)
  if (i === 0 || i === 1) {
    for (const s of [-1, 1])
      figure(s === 1 ? 'Regular' : 'Teacher', s * 1.93, 0, -0.53, -s * 0.88, 1, true)
  }
  if (i === 0) {
    pair('Grandma', 'Player')
    for (const x of [-1.56, 0, 1.56]) lantern(x, x === 0 ? 1.753 : 2.146, -0.429, dusk)
    dish(0, 0, 0.682, 0.625, 0.462)
  } else if (i === 1) {
    pair('Supplier', 'Player')
    for (let n = -2; n <= 2; n++) {
      const x = n * 0.211
      ball(gold, x, 0.826, 0.634, 0.293, 0.377, 0.296)
      rod(wood, [x, 1, 0.634], [x + 0.038, 1.112, 0.634], 0.016)
    }
  } else if (i === 2) {
    pair('Grandma', 'Teacher', 0.762)
    pot()
  } else {
    pair('Player', 'Assistant')
    ball(wood, 0, 0.941, 0.621, 0.571, 0.504, 0.573)
    cyl(honey, 0, 1.168, 0.621, 0.222, 0.062)
    ball(wood, 0, 1.229, 0.621, 0.113)
    ring(wood, 0.308, 0.941, 0.625, 0.155, 0.038).rotation.x = 0
    rod(wood, [-0.198, 0.94, 0.618], [-0.475, 1.101, 0.618], 0.072)
  }
  for (const s of [-1, 1]) dish(i === 3 ? 8 : 10, s * 0.902, 0.683, 0.594, 0.356)
  return photo(768, 768, i === 1 ? 4.23 : 3.55, {
    y: 1.04,
    z: 0,
    dusk,
    tilt: i === 1 ? 27 : 15,
    shadows: true,
    turn: [0, -0.431, 0.196, -0.146][i],
  })
}
export const scenes = ['seasons', 'seasons-alternate', 'lotus', 'supper', 'home']
export function memory(id: string) {
  if (!id.startsWith('seasons')) return family(id)
  const page = sheet(1536, 1536)
  for (let i = 0; i < 4; i++)
    page
      .getContext('2d')!
      .drawImage(
        gathering(i, (i % 2 === 0) === (id === 'seasons')),
        (i % 2) * 768,
        Math.floor(i / 2) * 768,
      )
  return page
}
