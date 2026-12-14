import { z } from 'zod'
import { night } from '../content'
import { calendar, type Season } from './calendar'
import type { World } from './model'
import { nearby } from './map'

export const cropNames = {
  grain: 'Grain',
  beans: 'Beans',
  herbs: 'Herbs',
  pears: 'Pears',
  leaves: 'Tea leaves',
  green: 'Green coffee',
  seeds: 'Lotus seeds',
  roots: 'Lotus roots',
  preserves: 'Pear preserves',
}
export type Crop = keyof typeof cropNames
export const rowCrops = ['grain', 'beans', 'herbs'] as const
export type RowCrop = (typeof rowCrops)[number]
export type Plot = 'row' | 'tree' | 'tea' | 'coffee'
const nat = z.int().nonnegative()
const nightCount = nat.max(2)
const plant = z.strictObject({ nights: nightCount, watered: z.boolean() })
const blank = () => ({ nights: 0, watered: false })
const basket = z.strictObject({
  grain: nat,
  beans: nat,
  herbs: nat,
  pears: nat,
  leaves: nat,
  green: nat,
  seeds: nat,
  roots: nat,
  preserves: nat,
})
export const landSchema = z.strictObject({
  row: plant.extend({ crop: z.enum(rowCrops) }).nullable(),
  tree: plant,
  tea: plant,
  coffee: plant,
  pond: nightCount.nullable(),
  gathered: nat,
  basket,
})
type Land = z.infer<typeof landSchema>
export function familyLand(): Land {
  return {
    row: null,
    tree: { ...blank(), nights: 2 },
    tea: { ...blank(), nights: 2 },
    coffee: blank(),
    pond: 2,
    gathered: 0,
    basket: {
      grain: 0,
      beans: 0,
      herbs: 0,
      pears: 0,
      leaves: 0,
      green: 0,
      seeds: 0,
      roots: 0,
      preserves: 0,
    },
  }
}

export const growing: Record<RowCrop | 'tea' | 'tree' | 'coffee', Season[]> = {
  grain: ['spring', 'summer', 'autumn'],
  beans: ['summer', 'spring'],
  herbs: ['spring', 'summer', 'autumn'],
  tree: ['summer', 'autumn'],
  tea: ['spring', 'summer'],
  coffee: ['summer', 'autumn', 'winter', 'spring'],
}
export const inSeason = (w: World, crop: keyof typeof growing) =>
  growing[crop].includes(calendar(w).season)
export function watered(w: World) {
  return calendar(w).rain || !!w.town?.improvements.includes('irrigation')
}
export function conditions(w: World, plot: Plot) {
  const plant = w.town?.land[plot]
  if (!plant) return 'Choose a crop from the seed jar.'
  if (plot === 'coffee' && !w.town?.improvements.includes('glasshouse'))
    return 'Needs a glasshouse.'
  if (plant.nights === 2) return 'Ready to harvest.'
  const key = plot === 'row' ? w.town!.land.row!.crop : plot
  if (!inSeason(w, key)) return 'Resting until the growing season.'
  if (watered(w) || plant.watered) return 'Watered for today.'
  return ''
}
export function nextMorning(w: World): World['town'] {
  if (!w.town) return null
  const land = { ...w.town.land }
  for (const plot of ['tree', 'tea', 'coffee', 'row'] as const) {
    const p = land[plot]
    if (!p) continue
    const active =
      inSeason(w, plot === 'row' ? land.row!.crop : plot) &&
      (plot !== 'coffee' || w.town.improvements.includes('glasshouse'))
    const increment = Number(active && (p.watered || watered(w)))
    const nights = Math.min(2, p.nights + increment)
    if (plot === 'row') land.row = { ...land.row!, nights, watered: false }
    else land[plot] = { nights, watered: false }
  }
  if (land.pond !== null) land.pond = Math.min(2, land.pond + 1)
  const craft = {
    ...w.town.craft,
    jobs: w.town.craft.jobs.map((j) => ({ ...j, ready: j.ready - w.tick })),
  }
  return { ...w.town, land, craft }
}
export function shoreline(w: World) {
  const { season } = calendar(w)
  const high = season === 'summer' || season === 'spring'
  const crop = season === 'autumn' ? 'pears' : 'herbs'
  return {
    start: high ? 'landing' : 'bank',
    crop,
    name: high ? 'Willow crossing' : 'Reed path',
    location: high ? 'Boat landing' : 'Lotus bank',
    text: {
      summer:
        'A short ferry ride brings you to a cool strip of shade. Wild herbs grow between the willow roots.',
      autumn:
        'The lake has drawn back. Follow the gravel out to a fruit tree bent over the path. A pear has fallen into the grass.',
      winter:
        'A low path leads around the reeds to a sheltered hollow. A few hardy sprigs still catch the light.',
      spring:
        'The ferry glides through new willow leaves. The path by the old mooring is fragrant again.',
    }[season],
  } as const
}
export function pondHarvest(w: World) {
  const { season } = calendar(w)
  return season === 'summer' ? 'seeds' : season === 'autumn' || season === 'winter' ? 'roots' : null
}
export type LandAction =
  | { type: 'plant'; crop: RowCrop }
  | { type: 'tend' | 'reap'; plot: Plot }
  | { type: 'dig'; part: 'seeds' | 'roots' }
  | { type: 'lotusPlant' }
  | { type: 'gather' }

export const harvests = {
  tea: ['leaves', 2],
  tree: ['pears', 2],
  coffee: ['green', 1],
} as const
export function farm(w: World, a: LandAction): World {
  // A permitted walk can end on the last tick. Let the player collect its find.
  if (!w.town || (w.tick >= night && a.type !== 'gather')) return w
  const town = w.town
  const land = { ...town.land, basket: { ...town.land.basket } }
  function result(message: string) {
    return { ...w, town: { ...town, land }, message }
  }
  function harvest(crop: Crop, qty: number) {
    land.basket[crop] += qty
    return result(cropNames[crop] + ' · ' + qty + ' added to the kitchen.')
  }
  if (a.type === 'gather') {
    if (w.panel !== 'shore' || land.gathered === w.day) return w
    land.gathered = w.day
    return harvest(shoreline(w).crop, 1)
  }
  if (a.type === 'lotusPlant' || a.type === 'dig') {
    if (w.panel !== 'bank') return w
    if (a.type === 'lotusPlant') {
      if (land.pond !== null || calendar(w).season !== 'spring') return w
      land.pond = 0
      return result('A new lotus starts in the shallows.')
    }
    if (land.pond !== 2 || pondHarvest(w) !== a.part) return w
    land.pond = null
    return harvest(a.part, a.part === 'seeds' ? 4 : 3)
  }
  if (w.panel !== 'allotment') return w
  if (a.type === 'plant') {
    if (land.row || !inSeason(w, a.crop)) return w
    land.row = { ...blank(), crop: a.crop }
    return result(cropNames[a.crop] + ' planted in the experimental row.')
  }
  const plot = a.plot
  const p = land[plot]
  if (!p) return w
  if (a.type === 'tend') {
    if (conditions(w, plot)) return w
    if (plot === 'row') land.row = { ...land.row!, watered: true }
    else land[plot] = { ...p, watered: true }
    return result('The soil darkens under the watering can.')
  }
  if (p.nights !== 2) return w
  if (plot === 'row') {
    const crop = land.row!.crop
    land.row = null
    return harvest(crop, 2)
  }
  land[plot] = blank()
  const [crop, qty] = harvests[plot]
  return harvest(crop, qty)
}
export function landValid(w: World) {
  if (!w.town) return true
  const { land, improvements } = w.town
  if (new Set(improvements).size !== improvements.length) return false
  if (land.gathered > w.day || (land.gathered > 0 && land.gathered < w.town.since)) return false
  if (
    !improvements.includes('glasshouse') &&
    (land.coffee.nights || land.coffee.watered || land.basket.green)
  )
    return false
  for (const p of [land.row, land.tree, land.tea, land.coffee]) {
    if (p?.nights === 2 && p.watered) return false
  }
  return w.panel !== 'shore' || nearby(w)?.id === shoreline(w).start
}
