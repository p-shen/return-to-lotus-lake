import { foldingTick } from '../../src/sim/lakeside'
import { lakeCrops, lakeName } from '../../src/square/lakeArt'
import { minute } from '../../src/content'
import { release } from '../../src/square/release'
import { wardrobeSheets } from '../../src/square/characters/assets'
import { findDesign } from '../../src/square/characters/designs'
import * as T from 'three'
import { scenes, memory } from './scenes'
import { designs } from '../../src/square/characters/designs'
import { lineup } from '../../src/square/characters/lineup'
const studies = designs.flatMap((d) => ['characters/' + d.id, 'characters/' + d.id + '-town'])
function study(id: string) {
  const town = id.endsWith('-town')
  lineup(
    stage,
    designs.find((d) => id === 'characters/' + d.id + (town ? '-town' : ''))!,
    town,
  )
  return town
    ? photo(900, 484, 8.6, { tilt: 49, shadows: true, y: 1.06, z: -0.71 })
    : photo(1200, 684, 5.28, { tilt: 10, shadows: true, y: 1.145 })
}
import { dish } from './props'
function menu() {
  const out = sheet(1536, 1536)
  for (let i = 0; i < 16; i++) {
    dish(i)
    out
      .getContext('2d')!
      .drawImage(
        photo(384, 384, 2.55, { y: 0.38, tilt: 42, turn: 0.19 }),
        (i % 4) * 384,
        Math.floor(i / 4) * 384,
      )
  }
  return out
}
import { dress, stage, photo, sheet, f, figure } from './stage'
import { townspeople, neighbors, shopkeepers, villagers, diners } from '../../src/square/wardrobe'
import { landscape } from '../../src/square/landscape'
import { skiff, gateway } from '../../src/square/canalModels'
import type { World } from '../../src/sim/model'
import preview from '../../src/tales/preview.json'
import { seasons } from '../../src/sim/calendar'
import { west } from '../../src/sim/streets'

const portraits: Record<string, string[]> = {
  townspeople,
  neighbors,
  shopkeepers,
  villagers,
  dining: diners,
}
function cast(id: string) {
  const walk = id === 'walk',
    faces = walk ? Array<string>(12).fill('Player') : portraits[id]
  const cols = id === 'villagers' ? 5 : 4
  const w = walk ? 336 : id === 'villagers' ? 307 : 384
  const result = sheet(cols * w, walk ? 1152 : (512 * faces.length) / cols)
  const ctx = result.getContext('2d')!
  for (const [i, name] of faces.entries()) {
    const row = Math.floor(i / cols)
    const angle = walk ? [Math.PI / 2, 0, Math.PI][row] : id === 'dining' ? 0.63 : 0.17
    const h = walk ? 384 : 512
    const m = figure(
      name,
      0,
      0,
      0,
      angle,
      1,
      id === 'dining' && i <= 4,
      walk ? [0.68, 0, -0.68, 0][i % 4] : 0,
    )
    // Runtime shadows and depth masks are positioned at the walker’s feet.
    m.children[1].visible = false
    const picture = photo(w, h, (2.28 * w) / h, { tilt: walk ? 22 : 10, y: 1.053 })
    ctx.drawImage(picture, (i % cols) * w, row * h)
  }
  return result
}
const maps = ['courtyard', 'canal', 'lotus-town']
  .flatMap((name) => seasons.map((s) => name + (s === 'summer' ? '' : '-' + s)))
  .concat('market')
export function world(id: string) {
  const season = seasons.findIndex((s) => id.endsWith(s))
  const x = id.startsWith('lotus-town')
    ? west + 755
    : id.startsWith('canal')
      ? 1400
      : id === 'market'
        ? 2400
        : 400
  return {
    ...preview,
    x,
    day: preview.town.since + 8 * Math.max(0, season),
    beds: ['empty', 'empty'],
  } as unknown as World
}
function map(id: string) {
  const town = id.startsWith('lotus-town')
  const width = town ? 1536 : 960,
    height = town ? 1024 : 540
  const w = world(id)
  const { group } = landscape(f, w, true)
  stage.add(group)
  // Match map coordinates exactly at shoe level. Only elevation projects north.
  const tilt = town ? 62 : 59
  return photo(width * (town ? 1 : 2), height * (town ? 1 : 2), width, {
    x: width / 2,
    z: height / 2,
    tilt,
    depth: height * Math.sin((tilt * Math.PI) / 180),
    shadows: true,
  })
}
function prop(id: string) {
  if (id === 'moon-gate') {
    stage.add(gateway(f, true))
    return photo(510, 540, 86, { tilt: 26, y: 31 })
  }
  const merchant = id === 'market-boat'
  stage.add(skiff(f, merchant))
  return photo(1024, merchant ? 370 : 512, 110, { tilt: merchant ? 15 : 30, y: merchant ? 19 : 13 })
}
import { furnish } from '../../src/square/architecture'
import { paintGrowth } from '../../src/square/neighborhood'
import { growthSpots, type GrowthKey } from '../../src/square/architecture/plan'
import { buildings, roomPlan } from '../../src/square/architecture/plan'
const visits = ['tailor', 'brewer', 'screen', 'gallery', 'ferry']
function visit(id: string) {
  if (id === 'gallery') {
    stage.add(furnish('noodleHouse'))
    figure('Lan', -1.45, 0, -2.03, 0.15, 0.73)
    figure('Grandma', -3.98, 0.04, 2.33, 1.35, 0.73, true)
    figure('Player', -1.442, 0.04, 2.33, -1.35, 0.75, true)
    figure('Regular', -0.61, 0.04, 0.16, Math.PI, 0.72, true)
    return photo(960, 350, 6.5, {
      tilt: 29,
      shadows: true,
      x: -2.55,
      z: 2.22,
      y: 0.87,
      turn: -0.18,
    })
  }
  const { group } = landscape(f, world('lotus-town'))
  // Hide scenery between the subject and the low portrait camera.
  const cutoff: Record<string, number> = {
    tailor: 400,
    brewer: 261,
    screen: 166,
    gallery: 878,
    ferry: 820,
  }
  for (const m of group.children)
    if (m.type === 'Group' && m.position.z > cutoff[id]) m.visible = false
  stage.add(group)
  stage.background = new T.Color(0x85b077)
  const settings = { tilt: 26, shadows: true }
  if (id === 'ferry') {
    const boat = skiff(f)
    boat.position.set(413, 0, 729)
    stage.add(boat)
    figure('Ferry pilot', 385, 12, 729, 1, 16)
    figure('Player', 435, 12, 728, -1, 16, true)
    return photo(960, 350, 191, { ...settings, x: 414, z: 729, y: 18, turn: -0.19 })
  }
  if (id === 'screen') {
    figure('Projectionist', 878, 0, 104, -0.74, 19)
    for (let i = -1; i <= 1; i++)
      figure(['Child', 'Pupil', 'Teen'][i + 1], 794 + i * 33, 7, 149, Math.PI, 17, true)
    return photo(960, 350, 282, { ...settings, x: 797, z: 121, y: 41, tilt: 20, turn: 0.12 })
  }
  if (id === 'brewer') {
    figure('Brewer', 1170, 0, 222, 0.71, 21)
    figure('Player', 1216, 0, 234, -0.9, 21)
    return photo(960, 350, 246, { ...settings, x: 1192, z: 211, y: 34, turn: -0.19 })
  }
  figure('Tailor', 353, 0, 368, 0.75, 20)
  figure('Player', 398, 0, 369, -0.75, 20)
  return photo(960, 350, 248, { ...settings, x: 367, z: 354, y: 34, turn: 0.21 })
}
const overlays = (Object.keys(growthSpots) as GrowthKey[]).flatMap((key) =>
  seasons.map((season) => ({ id: 'growth-' + key + '-' + season, key, season })),
)
const shore = lakeCrops.flatMap((crop) =>
  (crop.site === 'pods' ? ['unload', 'split', 'shells'] : ['out', 'fold']).map((pose) => ({
    id: lakeName(crop, pose),
    crop,
    pose,
  })),
)
export const names = [
  ...shore.map((o) => o.id),
  ...overlays.map((o) => o.id),
  ...buildings.map((id) => 'room-' + id),
  ...scenes,
  ...visits,
  ...studies,
  ...wardrobeSheets,
  'menu',
  ...maps,
  ...Object.keys(portraits),
  'walk',
  'moon-gate',
  'market-boat',
  'passenger-skiff',
]
export function render(name: string) {
  const [, collection, subject] = name.split('/')
  dress(subject ? (collection === 'shared' ? designs[0] : findDesign(collection)) : undefined)
  const id = subject ?? name
  const detail = shore.find((o) => o.id === id)
  if (detail) {
    const { crop, pose } = detail
    const { x, y, width, height, site, market } = crop
    const w = world(market ? 'market' : 'lotus-town')
    w.tick = minute * (pose === 'shells' ? 360 : pose === 'split' ? 180 : 15)
    const { life, group } = landscape(f, w)
    if (pose === 'fold' && site !== 'pods') {
      w.tick = foldingTick(w, site) + 4 * minute
      life.update(w, true)
    }
    const layer = life.layers.get(site)!
    stage.attach(layer)
    release(group)
    const tilt = market ? 59 : 62
    return photo(width * 3, height * 3, width, {
      x: x + width / 2,
      z: y + height / 2,
      tilt,
      depth: height * Math.sin((tilt * Math.PI) / 180),
    }).toDataURL('image/webp', 0.98)
  }
  const overlay = overlays.find((o) => o.id === id)
  if (overlay) {
    const { key, season } = overlay
    const { x, y } = growthSpots[key]
    stage.add(paintGrowth({ [key]: true }, season))
    return photo(220, 200, 110, {
      tilt: 62,
      x,
      z: y - 19,
      depth: 100 * Math.sin((62 * Math.PI) / 180),
      shadows: true,
    }).toDataURL('image/webp', 0.95)
  }
  const site = buildings.find((key) => 'room-' + key === id)
  if (site) {
    const plan = roomPlan(site)
    stage.add(furnish(site))
    return photo(1536, 1024, plan.width * 1.3, { tilt: 49, y: 0.85, shadows: true }).toDataURL(
      'image/webp',
      0.95,
    )
  }
  const c = scenes.includes(id)
    ? memory(id)
    : visits.includes(id)
      ? visit(id)
      : studies.includes(id)
        ? study(id)
        : id === 'menu'
          ? menu()
          : maps.includes(id)
            ? map(id)
            : id === 'walk' || portraits[id]
              ? cast(id)
              : prop(id)
  return c.toDataURL('image/webp', 0.93)
}
