import type { Address } from '../../sim/streets'

// Centres in the 1536 × 1024 town, shared by the live meshes and flat sprites.
export const growthSpots = {
  books: { site: 'binderHome', x: 1235, y: 470 },
  music: { site: 'hill', x: 1474, y: 294 },
  market: { site: 'camphor', x: 591, y: 542 },
  tea: { site: 'teaIsle', x: 1479, y: 909 },
} as const satisfies Record<string, { site: Address; x: number; y: number }>
export type GrowthKey = keyof typeof growthSpots

// Room plans use metres on the XZ plane. The entry is at (0, depth / 2).
// The world's Y coordinate increases toward the player, just like local Z.
export type Fixture = { x: number; z: number; w: number; d: number; label: string }
export type RoomPlan = {
  width: number
  depth: number
  cutaway: boolean
  host: { x: number; z: number }
  obstacles: Fixture[]
}

export const buildings = [
  'counter',
  'supplier',
  'joinery',
  'noodleHouse',
  'roastery',
  'bamboo',
  'school',
  'tailor',
  'kiln',
  'brewer',
  'pavilion',
  'hill',
  'bindery',
  'loom',
  'nets',
  'cottage',
  'landing',
  'teaIsle',
  'binderHome',
  'boatHome',
] as const satisfies readonly Address[]

export const isBuilding = (id: Address) => buildings.some((key) => key === id)

export function roomPlan(site: Address): RoomPlan {
  const obstacles: Fixture[] = []
  function put(label: string, x: number, z: number, w: number, d: number) {
    obstacles.push({ x, z, w, d, label })
  }
  function ready(x: number, z: number, width = 12, depth = 8.8) {
    put('Host', x, z, 0.48, 0.48)
    return { width, depth, cutaway: width < 10, host: { x, z }, obstacles }
  }
  switch (site) {
    case 'tailor':
      put('Drying rack', 0, -1.82, 5.8, 0.69)
      put('Sewing machine', 0.32, -0.26, 2.32, 1)
      put('Fabric bolts', -2.53, 0.72, 0.95, 3.04)
      put('Indigo dress', 2.38, -0.34, 0.66, 0.66)
      put('Coral dress', 2.38, 1.5, 0.66, 0.66)
      return ready(-0.23, -1.07, 6.5, 5.4)
    case 'joinery':
      put('Tool rack', 0, -1.42, 7.57, 1.17)
      put('Workbench', -1.19, 0.624, 3.89, 1)
      put('Cedar boards', 3.29, 0.22, 1.31, 2.68)
      put('Finished stools', 2.14, 0.55, 1.16, 1.24)
      return ready(-0.65, -0.36, 8.35, 5.4)
    case 'noodleHouse':
      put('Stockpots', -1.506, -3.6, 8, 1.02)
      put('Serving counter', -1.916, -0.83, 7.38, 0.9)
      for (let k = 0; k < 4; k++) put('Counter stool', -4.723 + k * 1.374, 0.159, 0.53, 0.53)
      for (const [x, z] of diningTables) {
        put('Round table', x, z, 1.92, 1.92)
        for (const s of [-1, 1]) put('Dining stool', x + s * 1.267, z, 0.53, 0.53)
      }
      break
    case 'brewer':
      put('Fermentation vats', 0, -3.048, 10.87, 1.967)
      put('Sealed jars', -4.026, 0.796, 2.53, 3.97)
      put('Tasting counter', 2.5, 0.415, 4.33, 1.33)
      put('Tasting stools', 2.11, 1.758, 2.35, 0.53)
      put('Pears', 4.376, 1.932, 1.35, 1.85)
      break
    case 'school':
      put('Chalkboard', 0, -3.89, 6.96, 0.36)
      put('Teacher’s desk', 0.1, -1.89, 2.74, 0.89)
      for (const x of [-3.2, 3.2])
        for (const z of [-0.23, 1.96]) put('Student desks', x, z, 3.41, 1.58)
      break
    case 'binderHome':
    case 'boatHome':
    case 'cottage':
    case 'nets':
      put(
        site === 'nets'
          ? 'Net frame'
          : site === 'binderHome'
            ? 'Reading nook'
            : site === 'boatHome'
              ? 'Boat model'
              : 'Kitchen',
        -3.06,
        -3.48,
        5.14,
        1.31,
      )
      put('Bed', 3.8, -2.67, 3.26, 2.45)
      put('Tea table', 2.71, 1.52, 3.23, 1.75)
      put(
        site === 'nets'
          ? 'Creels'
          : site === 'binderHome'
            ? 'Unbound pages'
            : site === 'boatHome'
              ? 'Rope coils'
              : 'Fruit baskets',
        -4,
        1.73,
        2.09,
        1.16,
      )
      break
    case 'landing':
      put('Hull', -2.8, -0.95, 2.82, 5.89)
      put('Work bench', 2.21, -0.92, 3.58, 1.02)
      put('Boat timber', 4.71, 0.59, 1.25, 5.08)
      break
    case 'teaIsle':
    case 'counter':
      put(site === 'teaIsle' ? 'Tea cabinets' : 'Steamers', 0, -3.8, 10.62, 0.84)
      put('Service', -0.46, -1.74, 7.95, 1)
      for (const s of [-1, 1]) put('Window seats', s * 3.19, 1.39, 3.43, 1.72)
      break
    default:
      put(siteLabels[site]?.[0] ?? 'Cabinet', 0, -2.197, 6.15, 0.551)
      put(siteLabels[site]?.[1] ?? 'Counter', -0.46, -0.181, 3.37, 1.075)
      put(siteLabels[site]?.[2] ?? 'Shelves', 2.57, 0.525, 1.15, 2.95)
      put(siteLabels[site]?.[3] ?? 'Supplies', -2.567, 1.498, 1.547, 0.856)
      return ready(-0.327, -1.318, 7.5, 5.4)
  }
  for (const s of [-1, 1]) put('Flowers', s * 5.05, 3.46, 0.85, 0.85)
  if (site === 'noodleHouse') return ready(-1.45, -2.03)
  if (site === 'brewer') return ready(2.116, -0.928)
  if (site === 'school') return ready(0.1, -2.99)
  if (site === 'nets' || site === 'cottage' || site === 'binderHome' || site === 'boatHome')
    return ready(-1.662, -1.72)
  if (site === 'landing') return ready(1.35, -2.16)
  return ready(-0.126, -2.784)
}

export const diningTables = [
  [-2.709, 2.331],
  [3.05, 2.326],
  [3.889, -1.471],
] as const
const siteLabels: Partial<Record<Address, string[]>> = {
  supplier: ['Clay jars', 'Grain scale', 'Provisions', 'Pear basket'],
  bamboo: ['Paper kites', 'Bamboo strips', 'Coloured paper', 'Kite reels'],
  loom: ['Drying cloth', 'Loom', 'Indigo vats', 'Cotton rolls'],
  kiln: ['Glaze shelf', 'Potter’s wheel', 'Kiln', 'Glazed pots'],
  hill: ['Sheet music', 'Zither', 'Drums', 'Flutes'],
  bindery: ['Bound volumes', 'Book press', 'Manuscripts', 'Stacks of books'],
  roastery: ['Coffee tins', 'Coffee mill', 'Roaster', 'Bean sacks'],
  pavilion: ['Wooden chimes', 'Bell stand', 'Bronze bells', 'Wind chimes'],
}
