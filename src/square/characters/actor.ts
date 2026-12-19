import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Design, DesignId } from './designs'
import { portrait } from './paint'
import { costume } from './residents'

const ivory = 0xfff5df,
  denim = 0x355886,
  indigo = 0x243352,
  teal = 0x127b73,
  coral = 0xd85852,
  brick = 0xa03b35,
  yellow = 0xffb532,
  sage = 0x789775,
  black = 0x232437,
  khaki = 0xc89a65,
  denimLight = 0x84abcd,
  pink = 0xff9695
// Three individual outfits in each collection. Top, trousers, outer layer, shoes.
type Outfit = [number, number, number, number]
const fabrics: Record<DesignId, [Outfit, Outfit, Outfit]> = {
  counter: [
    [ivory, indigo, brick, brick],
    [ivory, denim, teal, ivory],
    [yellow, black, 0xf3ddb6, yellow],
  ],
  denim: [
    [ivory, 0x383447, brick, khaki],
    [ivory, 0xb68e58, denim, ivory],
    [0xffaf48, denimLight, denimLight, coral],
  ],
  track: [
    [0xc19ad3, 0x554074, ivory, ivory],
    [teal, indigo, ivory, ivory],
    [coral, 0x363554, yellow, ivory],
  ],
  street: [
    [0xe4b898, black, brick, ivory],
    [0x226c64, 0x9a966a, yellow, ivory],
    [0xff906b, denim, teal, ivory],
  ],
  linen: [
    [0xebac87, 0x764446, ivory, khaki],
    [ivory, 0x465557, 0x87b4a3, khaki],
    [ivory, sage, sage, ivory],
  ],
  roast: [
    [0x633538, indigo, 0xc48750, black],
    [black, 0x3c4651, 0xbc7845, ivory],
    [0xeae1d4, black, black, black],
  ],
  island: [
    [0x338a91, indigo, ivory, 0x763e30],
    [ivory, 0x4b8d7a, denim, 0xa55729],
    [yellow, yellow, ivory, ivory],
  ],
  campus: [
    [0x943545, 0x53485b, ivory, brick],
    [ivory, denim, 0x135851, ivory],
    [0xffcb6a, indigo, brick, ivory],
  ],
  rain: [
    [0x99557b, black, pink, 0x3b2c36],
    [0x196d75, 0x404953, 0x8ad5ba, khaki],
    [yellow, 0x565e78, ivory, coral],
  ],
  winter: [
    [ivory, 0x3c3043, brick, khaki],
    [indigo, 0x324354, 0x31667b, black],
    [coral, 0x493840, 0xfee1b8, khaki],
  ],
}
// Share the low-detail primitives within a crowd so stationary people can
// be instanced. The studio uses denser shapes for close portraits.
export function makeKit(compact = false) {
  const head = new T.SphereGeometry(0.5, compact ? 18 : 40, compact ? 14 : 26, -Math.PI / 2)
  const points = head.attributes.position
  for (let i = 0; i < points.count; i++) {
    const bend = (n: number) => (Math.sign(n) * Math.pow(Math.abs(n * 2), 0.888)) / 2
    points.setXYZ(i, bend(points.getX(i)), bend(points.getY(i)), bend(points.getZ(i)))
  }
  head.computeVertexNormals()
  const faces = new Map<string, T.Texture>()
  return {
    compact,
    head,
    ball: new T.SphereGeometry(0.5, compact ? 10 : 24, compact ? 8 : 16),
    soft: new RoundedBoxGeometry(1, 1, 1, compact ? 1 : 3, 0.19),
    rounded: new RoundedBoxGeometry(1, 1, 1, compact ? 1 : 3, 0.36),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, compact ? 12 : 32),
    flare: new T.CylinderGeometry(0.32, 0.5, 1, compact ? 14 : 32),
    brim: new T.CylinderGeometry(0.381, 0.5, 1, compact ? 14 : 32),
    texture(gran: boolean, helper: boolean, glasses: boolean) {
      const key = [gran, helper, glasses].join()
      if (!faces.has(key)) faces.set(key, portrait(gran, helper, glasses, compact))
      return faces.get(key)!
    },
  }
}
export function createActor(
  parent: T.Object3D,
  design: Design,
  name: string,
  {
    kit = makeKit(),
    seated = false,
    coat,
  }: { kit?: ReturnType<typeof makeKit>; seated?: boolean; coat?: number } = {},
) {
  const { ball, soft, rounded, tube, flare, head, compact } = kit
  const { id, gran, hero, accent, seed } = costume(name, design.id, coat)
  const helper = !gran && !hero
  const base = fabrics[id][gran ? 0 : hero ? 1 : 2]
  const pants = base[1],
    shoe = base[3]
  const dyeJacket = ['counter', 'denim', 'roast', 'linen', 'campus'].includes(id)
  const top = !dyeJacket && accent !== undefined ? accent : base[0]
  const outer = dyeJacket && accent !== undefined ? accent : base[2]
  const cafe = id === 'counter',
    jeans = id === 'denim',
    sport = id === 'track',
    street = id === 'street',
    linen = id === 'linen',
    bar = id === 'roast',
    lake = id === 'island',
    school = id === 'campus',
    rain = id === 'rain',
    cold = id === 'winter'
  const hair =
      accent === undefined
        ? gran
          ? 0x887d7c
          : hero
            ? 0x2f2531
            : 0x62302a
        : gran
          ? [0xb6a69a, 0x62575a, 0x948682][seed % 3]
          : [0x401f21, 0x211c2a, 0x733921, 0x4d3336][seed % 4],
    highlight = gran ? 0xbbb0a4 : hero ? 0x513941 : 0x8c4c32,
    skin = gran ? 0xfbc8a3 : 0xffb384
  const jacket = (jeans && !helper) || (linen && hero) || (school && hero)
  const short = cafe || lake || bar || (jeans && helper) || (linen && !gran) || (street && helper)
  const hoodie = street && hero
  const skirt = helper && (school || linen || lake)
  const cap = (hero && (jeans || sport)) || (helper && (cafe || street))
  const bucket = lake && (hero || gran)
  const knit = (cold && !gran) || (bar && hero)
  const metal = 0xf0b761
  const mats = new Map<number, T.MeshLambertMaterial>()
  function group(base: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    base.add(g)
    return g
  }
  function piece(
    base: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    geo: T.BufferGeometry = ball,
    tilt = 0,
  ) {
    if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({ color }))
    const m = new T.Mesh(geo, mats.get(color))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.rotation.z = tilt
    m.castShadow = m.receiveShadow = !compact
    base.add(m)
    return m
  }
  const feet = group(parent),
    body = group(feet),
    face = group(body, 0, 1.77, 0)
  const shade = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({
      color: 0x502636,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  )
  shade.scale.set(0.448, 0.276, 1)
  shade.rotation.x = -Math.PI / 2
  shade.position.y = 0.009
  feet.add(shade)
  face.scale.setScalar(gran ? 0.721 : 0.672)
  const glasses = gran || ['Bookbinder', 'Musician', 'Qiao', 'Tea host'].includes(name)
  const mask = new T.Mesh(
    head,
    new T.MeshLambertMaterial({ map: kit.texture(gran, helper, glasses) }),
  )
  mask.scale.set(gran ? 1.024 : 1, 1, 0.918)
  mask.position.z = 0.041
  mask.castShadow = true
  face.add(mask)
  const tuft = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
    c = hair,
  ) => piece(face, c, x, y, z, w, h, d, ball, angle)
  tuft(0, 0.095, -0.105, 1.067, 1.044, 0.989)
  for (const s of [-1, 1]) {
    piece(face, skin, s * 0.488, -0.057, 0.036, 0.16, 0.213, 0.159)
    tuft(s * 0.438, 0.143, 0.136, 0.147, 0.395, 0.246)
    if (!hero) piece(face, gran ? ivory : metal, s * 0.511, -0.144, 0.099, 0.065)
  }
  if (gran) {
    if (!bucket)
      for (const s of [-1, 1]) {
        tuft(s * 0.235, 0.334, 0.281, 0.679, 0.351, 0.336, -s * 0.526)
        tuft(s * 0.251, 0.423, 0.41, 0.383, 0.066, 0.051, -s * 0.521, highlight)
      }
    if (name === 'Grandma' || name === 'Teacher') tuft(0, 0.122, -0.51, 0.618, 0.566, 0.534)
    if (!bucket && name === 'Grandma') {
      for (const s of [-1, 1])
        piece(face, brick, 0.403, 0.297 + s * 0.045, 0.353, 0.246, 0.038, 0.039, soft, -0.39)
    }
  } else {
    if (!cap && !knit && !bucket)
      for (let j = -3; j <= 3; j++) {
        const x = j * 0.135
        tuft(
          x,
          0.325 + 0.053 * Math.cos(2 * j),
          0.397 - x * x,
          0.249,
          0.331,
          0.235,
          j > 1 ? -0.522 : 0.7,
          j === -1 || j === 3 ? highlight : hair,
        )
        tuft(x * 0.793, 0.492, 0.065, 0.291, 0.307, 0.436, -0.288)
      }
    if (!cap && !knit && !bucket) tuft(0, 0.4, 0.273, 0.965, 0.433, 0.388)
    if (helper && accent !== undefined && seed % 2 === 0) {
      tuft(0, 0.04, -0.195, 1.07, 1.07, 0.855)
      for (const side of [-1, 1]) tuft(0.471 * side, -0.142, -0.067, 0.171, 0.637, 0.386)
    } else if (helper) {
      tuft(0.245, 0.259, -0.488, 0.549, 0.511, 0.452)
      tuft(0.389, -0.152, -0.475, 0.419, 0.88, 0.38, 0.23)
      piece(face, coral, 0.311, 0.113, -0.498, 0.458, 0.095, 0.446, tube)
    } else if (!cap && !bucket && !knit) {
      tuft(-0.119, 0.559, 0.165, 0.445, 0.276, 0.306, 0.38)
      tuft(-0.15, 0.634, 0.115, 0.382, 0.171, 0.197, 0.317)
    }
  }
  if (cap || bucket) {
    const color =
      accent ??
      (bucket ? (gran ? ivory : khaki) : hero ? teal : helper && street ? 0xff715d : brick)
    if (bucket) {
      piece(face, color, 0, 0.467, -0.048, 1.126, 0.442, 1.129, tube)
      piece(face, color, 0, 0.252, 0, 1.52, 0.16, 1.45, kit.brim)
    } else {
      tuft(0, 0.443, -0.042, 1.186, 0.596, 1.15, 0, color)
      tuft(0, 0.297, 0.452, 1.022, 0.091, 0.759, 0, color).rotation.x = 0.106
      tuft(0, 0.743, 0, 0.104, 0.067, 0.104, 0, color)
    }
    piece(face, ivory, 0, 0.438, 0.526, 0.199, 0.143, bucket ? 0.139 : 0.041, soft)
    piece(face, teal, 0, 0.439, bucket ? 0.602 : 0.55, 0.105, 0.052, 0.01, soft, 0.276)
  }
  if (knit) {
    const color = accent ?? (bar ? 0xb45831 : hero ? 0xee9940 : 0xcf504e)
    tuft(0, 0.433, -0.067, 1.19, 0.694, 1.21, 0, color)
    piece(face, color, 0, 0.353, -0.019, 1.207, 0.235, 1.195, tube)
    if (!compact)
      for (let j = 0; j < 42; j++) {
        const a = (j * Math.PI) / 21
        piece(
          face,
          color,
          0.593 * Math.sin(a),
          0.352,
          0.592 * Math.cos(a) - 0.019,
          0.044,
          0.218,
          0.046,
          rounded,
        )
      }
    piece(face, ivory, 0.213, 0.354, 0.569, 0.151, 0.1, 0.044, soft).rotation.y = 0.35
    if (helper) tuft(0, 0.8, -0.089, 0.24, 0.238, 0.241, 0, ivory)
  }
  const width = gran ? 0.59 : hero ? 0.548 : 0.498
  const torso = group(body, 0, 0.765, 0)
  function patch(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d = 0.025,
    angle = 0,
  ) {
    return piece(torso, c, x, y, z, w, h, d, soft, angle)
  }
  function buttons(x: number, start: number, end: number, z: number, c: number) {
    for (let y = start; y <= end; y += 0.107) piece(torso, c, x, y, z, 0.032, 0.032, 0.019)
  }
  function logo(x: number, y: number, z: number, c: number) {
    for (const s of [-1, 0, 1])
      piece(torso, c, x + s * 0.032, y, z, 0.042, 0.077, 0.014, ball, -s * 0.725)
    piece(torso, metal, x, y - 0.028, z + 0.009, 0.034)
  }
  function pocket(x: number, y: number, z: number, w: number, c: number) {
    patch(c, x, y, z, w, 0.128, 0.036)
    patch(ivory, x, y + 0.048, z + 0.021, w * 0.904, 0.007, 0.008)
    piece(torso, metal, x + 0.042, y + 0.021, z + 0.024, 0.017)
  }
  piece(torso, skin, 0, 0.684, 0, 0.218, 0.232, 0.218, tube)
  piece(torso, top, 0, 0.318, 0, width, 0.737, 0.384, rounded)
  piece(torso, top, 0, 0.095, 0, width * 0.992, 0.216, 0.389, soft)
  piece(torso, top, 0, 0.647, 0, 0.349, 0.084, 0.323, tube)
  piece(torso, skin, 0, 0.687, 0, 0.265, 0.049, 0.265, tube)
  if (hoodie || rain || cold) {
    piece(torso, cold ? outer : top, 0, 0.566, -0.184, width * 1.184, 0.396, 0.443, rounded)
    for (const s of [-1, 1])
      patch(cold ? outer : top, s * 0.153, 0.615, 0.01, 0.166, 0.157, 0.465, -s * 0.435)
  }
  if (cold) {
    for (let j = 0; j < 4; j++)
      piece(torso, outer, 0, 0.032 + j * 0.161, 0, width + 0.127, 0.215, 0.514, rounded)
    patch(black, 0, 0.283, 0.257, 0.024, 0.672)
    piece(
      torso,
      hero ? 0xe88b28 : gran ? 0xf5ba82 : coral,
      0,
      0.644,
      0,
      0.615,
      0.197,
      0.526,
      rounded,
    )
  } else if (jacket) {
    for (const s of [-1, 1]) {
      const x = s * width * 0.317
      patch(outer, x, 0.286, 0.021, width * 0.466, 0.737, 0.419, -s * 0.066)
      patch(outer, x * 0.814, 0.549, 0.235, 0.13, 0.165, 0.052, -s * 0.563)
      if (jeans || school) pocket(x, gran ? 0.127 : 0.373, 0.234, 0.161, outer)
    }
    buttons(0.074, 0.056, 0.531, 0.241, jeans ? metal : ivory)
    patch(outer, 0, 0.271, -0.108, width + 0.04, 0.733, 0.244)
    if (school) {
      patch(ivory, 0.169, 0.362, 0.266, 0.034, 0.112)
      patch(ivory, 0.194, 0.316, 0.266, 0.086, 0.032)
      patch(outer, 0, 0.021, 0, width + 0.037, 0.139, 0.466)
      patch(ivory, 0, 0.024, 0, width + 0.039, 0.031, 0.47)
    }
  } else if (sport || rain) {
    patch(top, 0, 0.291, 0, width + 0.042, 0.717, 0.413)
    if (sport) {
      for (const s of [-1, 1]) patch(outer, s * 0.14, 0.375, 0.214, 0.314, 0.081, 0.025, s * 0.41)
      patch(outer, 0, 0.018, 0, width + 0.047, 0.061, 0.435)
    } else for (const s of [-1, 1]) pocket(s * 0.15, 0.125, 0.209, 0.186, top)
    patch(black, 0, 0.286, 0.224, 0.023, 0.693)
    patch(outer, 0.008, 0.523, 0.245, 0.035, 0.084)
    logo(0.143, 0.508, 0.219, outer)
  } else if (hoodie) {
    patch(top, 0, 0.259, 0, 0.617, 0.663, 0.421)
    patch(top, 0, -0.028, 0, 0.579, 0.077, 0.415)
    patch(top, 0, 0.116, 0.222, 0.327, 0.161, 0.048)
    for (const s of [-1, 1]) {
      patch(ivory, s * 0.069, 0.488, 0.228, 0.015, 0.242, 0.017, s * 0.136)
      patch(ivory, s * 0.089, 0.367, 0.239, 0.022, 0.046, 0.019)
    }
    logo(0, 0.267, 0.239, ivory)
  } else if (gran && !lake) {
    if (cafe || school)
      for (let j = 0; j < 6; j++)
        patch(school ? ivory : brick, 0, 0.11 + j * 0.084, 0, width + 0.004, 0.022, 0.395)
    else buttons(0, 0.13, 0.61, 0.211, ivory)
  } else if ((lake && hero) || (school && helper)) {
    for (let j = 0; j < 5; j++) patch(outer, 0, 0.104 + j * 0.095, 0, width + 0.004, 0.035, 0.396)
  }
  if (cafe || (jeans && helper) || (linen && helper)) {
    patch(outer, 0, 0.227, 0.195, width * 0.634, 0.48, 0.059)
    for (const s of [-1, 1]) {
      patch(outer, s * 0.145, 0.519, 0.162, 0.061, 0.329, 0.078, -s * 0.134)
      patch(outer, s * 0.148, 0.502, -0.177, 0.062, 0.32, 0.037, s * 0.206)
      piece(torso, metal, s * 0.145, 0.427, 0.235, 0.038)
    }
    logo(0.057, 0.316, 0.237, outer === ivory ? teal : ivory)
    if (cafe) {
      patch(outer, 0, -0.024, 0, width + 0.025, 0.449, 0.432)
      pocket(0, -0.045, 0.223, 0.294, outer)
      patch(khaki, 0.086, -0.097, 0.249, 0.064, 0.03)
    } else pocket(0, 0.176, 0.232, 0.177, outer)
  }
  if (bar) {
    logo(0.122, 0.402, 0.202, gran ? ivory : 0xe79546)
    patch(outer, 0, -0.068, 0, width + 0.038, 0.376, 0.463)
    pocket(-0.074, -0.089, 0.239, 0.212, outer)
    patch(ivory, 0.158, -0.135, 0.241, 0.102, 0.379, 0.051, -0.08)
    patch(coral, 0.146, -0.288, 0.27, 0.093, 0.019, 0.018)
  }
  if (skirt && seated) {
    piece(torso, pants, 0, -0.077, 0.174, 0.662, 0.319, 0.589, rounded)
  } else if (skirt) {
    const length = school ? 0.354 : 0.623
    piece(torso, pants, 0, 0.115 - length / 2, 0, 0.717, length, 0.531, flare)
    if (school) piece(torso, ivory, 0, -0.18, 0, 0.693, 0.028, 0.518, tube)
  }
  if (lake && !hero) {
    for (let j = 0; j < 13; j++) {
      const x = ((j % 4) - 1.5) * 0.112
      if (j % 3) logo(x, 0.091 + Math.floor(j / 4) * 0.141, 0.207, ivory)
    }
  }
  if (street && helper) {
    piece(torso, ivory, 0, 0.406, 0.2, 0.213, 0.197, 0.022)
    logo(0, 0.404, 0.217, teal)
  }
  if ((street && !hero) || (lake && hero && name !== 'Parent') || (linen && gran)) {
    const c = street ? black : gran ? brick : 0xb56a34
    patch(c, 0, 0.302, 0.237, 0.059, 0.792, 0.037, -0.628)
    patch(c, 0, 0.302, -0.202, 0.059, 0.792, 0.034, -0.628)
    patch(c, 0.223, 0.589, 0.012, 0.078, 0.077, 0.49, -0.68)
    patch(c, -0.172, 0.146, 0.258, 0.354, 0.224, 0.139, -0.165)
    patch(metal, -0.161, 0.188, 0.334, 0.281, 0.017, 0.018, -0.165)
    patch(ivory, -0.105, 0.106, 0.337, 0.065, 0.033)
  }
  if (name === 'Parent') {
    const sling = group(torso, 0.016, 0.29, 0.302)
    piece(sling, 0xf2b665, 0, -0.049, 0, 0.534, 0.377, 0.351, rounded, -0.18)
    piece(sling, 0xffc896, 0, 0.147, 0.034, 0.332, 0.325, 0.306)
    piece(sling, coral, 0, 0.231, 0, 0.397, 0.251, 0.369)
    for (const s of [-1, 1]) piece(sling, black, s * 0.069, 0.12, 0.181, 0.025, 0.032, 0.022)
  }
  if (name === 'Child' || name === 'Pupil' || name === 'Teen') {
    const scale = name === 'Child' ? 0.65 : name === 'Pupil' ? 0.78 : 0.9
    body.scale.setScalar(scale)
    face.scale.multiplyScalar(1 + (1 - scale) * 0.57)
    face.position.y += 0.12 * (1 - scale)
  }
  if (compact) {
    face.rotation.x = -0.32
    mask.castShadow = false
  }
  const limbs: T.Group[] = []
  for (const s of [-1, 1]) {
    const leg = group(body, s * width * 0.244, 0.811)
    const arm = group(body, s * width * 0.538, 1.302)
    limbs.push(leg, arm)
    const shorts = !gran && ((street && hero) || (lake && hero))
    const wide = linen || jeans || cafe || shorts
    const boot = rain || cold
    const pantWidth = width * (wide ? 0.485 : 0.434)
    const length = shorts ? 0.415 : skirt ? 0 : boot ? 0.465 : gran ? 0.615 : 0.636
    // For seated poses, bend at both hip and knee. Shoe and cuff
    // coordinates stay relative to the straight leg before bending.
    const lower = seated ? group(group(leg, 0, -0.366, 0), 0, 0.366, 0) : leg
    if (seated) {
      lower.parent!.rotation.x = 1.22
      piece(
        leg,
        length ? pants : skin,
        0,
        -0.183,
        0,
        length ? pantWidth : 0.165,
        0.453,
        length ? 0.29 : 0.172,
        rounded,
      )
      piece(lower, skin, 0, -0.517, 0, 0.165, 0.372, 0.172, tube)
    } else piece(leg, skin, 0, -0.381, 0, 0.165, 0.647, 0.172, tube)
    const knee = seated ? 0.365 : 0
    if (length) {
      piece(lower, pants, 0, -(length + knee) / 2, 0, pantWidth, length - knee + 0.08, 0.29, soft)
      if (sport)
        piece(
          lower,
          outer,
          s * pantWidth * 0.469,
          -(0.603 + knee) / 2,
          0.014,
          0.026,
          0.603 - knee,
          0.056,
          soft,
        )
      if (jeans || cafe)
        piece(
          lower,
          helper ? ivory : denimLight,
          0,
          -length + 0.018,
          0,
          pantWidth + 0.022,
          0.088,
          0.306,
          soft,
        )
      if (shorts && street) piece(leg, 0x85845e, 0, -0.238, 0.125, 0.201, 0.158, 0.071, soft)
    }
    if ((shorts || skirt) && !lake) piece(lower, ivory, 0, -0.557, 0.009, 0.181, 0.229, 0.185, tube)
    if (boot) piece(lower, shoe, 0, -0.533, 0, 0.268, 0.336, 0.31, soft)
    piece(lower, shoe, 0, -0.699, 0.059, 0.242, 0.175, 0.383, rounded)
    piece(lower, boot ? black : ivory, 0, -0.779, 0.061, 0.255, 0.067, 0.398, soft)
    if (lake) {
      piece(lower, skin, 0, -0.653, 0.111, 0.205, 0.127, 0.238)
      piece(lower, shoe, 0, -0.647, 0.12, 0.212, 0.069, 0.083, soft)
    } else
      for (let j = 0; j < 2; j++)
        piece(
          lower,
          shoe === ivory ? outer : ivory,
          0,
          -0.609 - j * 0.011,
          0.138 + j * 0.058,
          0.116,
          0.019,
          0.025,
          soft,
        )
    const sleeve = short ? 0.241 : 0.505
    const sleeveColor = cold || (jacket && !(school && hero)) ? outer : top
    const sw = cold ? 0.244 : hoodie ? 0.223 : 0.196
    piece(arm, skin, 0, -0.301, 0.011, 0.136, 0.505, 0.147, rounded)
    if (cold)
      for (let j = 0; j < 3; j++)
        piece(arm, outer, 0, -0.044 - j * 0.156, 0, 0.261, 0.22, 0.274, rounded)
    else piece(arm, sleeveColor, 0, -sleeve / 2 + 0.034, 0, sw, sleeve + 0.108, 0.225, rounded)
    piece(
      arm,
      jeans && !gran ? denimLight : school && hero ? outer : sleeveColor,
      0,
      -sleeve + 0.011,
      0,
      sw + 0.007,
      0.082,
      0.232,
      soft,
    )
    if (sport || rain || school)
      piece(arm, school ? ivory : outer, 0, -0.188, 0, sw + 0.008, 0.057, 0.231, soft)
    if (gran && (cafe || school))
      for (let i = 1; i < 4; i++)
        piece(arm, cafe ? brick : ivory, 0, -0.064 * i, 0, 0.201, 0.022, 0.227, soft)
    if (short && s === -1 && hero) piece(arm, black, 0, -0.45, 0.016, 0.163, 0.066, 0.178, soft)
    piece(arm, skin, 0, -0.554, 0.035, 0.15, 0.182, 0.167)
    piece(arm, skin, -s * 0.062, -0.535, 0.085, 0.068, 0.092, 0.068)
    arm.rotation.z = s * (cold ? 0.245 : 0.163)
  }
  function animate(yaw: number, stride: number, lift: number) {
    feet.rotation.y = yaw
    body.position.y = lift - (seated ? 0.335 : 0)
    face.rotation.y = stride * 0.105
    body.rotation.z = stride * 0.036
    limbs.forEach(
      (m, i) =>
        (m.rotation.x = seated
          ? i % 2
            ? -0.87
            : -1.43
          : stride * (i === 0 || i === 3 ? 1 : -1) - (i % 2 ? 0.16 : 0)),
    )
  }
  animate(0, 0, 0)
  return { feet, face, animate, leftArm: limbs[1], rightArm: limbs[3] }
}
