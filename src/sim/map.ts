import {
  outdoors,
  gateKeys,
  gateAt,
  doors,
  addresses,
  localStops,
  type LocalStop,
  doorstep,
  streetFree,
  streetRoute,
  straight,
  walkingSpeed,
  west,
  type Address,
} from './streets'
import { meal } from './courts'
import { calendar } from './calendar'
import { minute } from '../content'
import { locals, localPlace } from './routines'
import { cookSpot, meetingSpot, residents, whereabouts } from './people'
import type { World } from './model'
import market from '../maps/market.json'
import canal from '../maps/canal.json'
import layout from '../maps/courtyard.json'

export type Point = { x: number; y: number }
const labels = {
  counter: { name: 'Breakfast counter', text: 'The steamer is warm.' },
  garden: {
    name: 'Kitchen garden',
    text: 'The scallions have filled out. There’s room for another row along the edge.',
  },
  terrace: { name: 'Courtyard tables', text: 'Four stools for a pause between errands.' },
  bench: {
    name: 'Lakeside bench',
    text: 'A breeze turns the lotus leaves silver. From here you can hear the kettle in the courtyard.',
  },
  supplier: { name: 'Supplier', text: 'Sacks of flour and tins of tea wait in the shade.' },
}
const street = {
  bindery: { name: 'Bookbindery', text: 'A stack of indigo covers is drying beside the doorway.' },
  allotment: {
    name: 'Family allotment',
    text: 'Tea bushes grow beside a pear tree and a narrow strip of grain.',
  },
  landing: { name: 'Boat landing', text: 'A small wooden hull waits for the last few planks.' },
  bridge: {
    name: 'Stone bridge',
    text: 'This is where the neighbors meet when the lanterns come on.',
  },
  bank: { name: 'Lotus bank', text: 'Stone steps lead down to the water.' },
}

const stalls = {
  joinery: {
    name: 'Blue Shutter Joinery',
    text: 'Cloth snaps in the breeze. A ruler taps the bench in time.',
  },
  noodleHouse: {
    name: 'Two Stools Noodles',
    text: 'A red curtain, three pots of broth and a pair of stools by the stove.',
  },
  roastery: { name: 'Copper Drum', text: 'Coffee cools in shallow trays on the sill.' },
  quay: { name: 'Market steps', text: 'A rope has worn a groove in the stone.' },
}
export const marketHosts = [
  { id: 'joinery', x: 2054, y: 265, frame: 0, name: 'Uncle He' },
  { id: 'noodleHouse', x: 2360, y: 265, frame: 1, name: 'Lan' },
  { id: 'roastery', x: 2670, y: 265, frame: 2, name: 'Qiao' },
  { id: 'quay', x: 2190, y: 394, frame: 3, name: 'Bo' },
] as const
export const boatSite = (w: World) => (calendar(w).day % 2 ? 'landing' : 'quay')
export const boatEnd = 660 * minute
export function hostPoint(w: World, h: (typeof marketHosts)[number]) {
  if (h.id !== 'quay') return h
  if (w.tick >= boatEnd) return null
  return boatSite(w) === 'quay' ? h : { x: 1176, y: 400, id: 'landing' as const }
}
export const atMarket = (p: Point) => p.x >= 1920 && !outdoors(p)
export const district = (p: Point) =>
  outdoors(p) ? 'town' : atMarket(p) ? 'market' : inTown(p) ? 'canal' : 'courtyard'

function sites<K extends string>(
  map: typeof layout,
  labels: Record<K, { name: string; text: string }>,
  offset: number,
) {
  const objects = (layer: string) => map.layers.find((l) => l.name === layer)!.objects
  return objects('destinations').map((p) => {
    const id = p.name as K
    const { x, y } = objects('approaches').find((o) => o.name === id)!
    return { ...p, x: p.x + offset, id, ...labels[id], approach: { x: x + offset, y } }
  })
}
export const places = sites(layout, labels, 0)
export const townPlaces = sites(canal, street, 960)
export const marketPlaces = sites(market, stalls, 1920)
export const closeSites = [...places, ...townPlaces, ...marketPlaces]
const extra = {
  tailor: {
    name: 'Drying yard',
    text: 'The tailor waves you over. Fold a sheet together to open the Linen gate.',
  },
  brewer: {
    name: 'Brew house',
    text: 'Taste the brewer’s sweet rice drink and meet the keeper of the Pear gate.',
  },
  gallery: {
    name: 'The Long Table',
    text: 'Sit down for breakfast, lunch or supper. Different neighbors gather at each meal.',
  },
  screen: {
    name: 'Open-air cinema',
    text: 'Come to rehearsal by day or share a bench for the evening show after 18:00.',
  },
  northFerry: {
    name: 'North ferry',
    text: 'Ride south to the boatyard. Three minutes on the water, no fare.',
  },
  southFerry: {
    name: 'South ferry',
    text: 'Ride north to the breakfast courtyard. Three minutes on the water, no fare.',
  },
  camphor: {
    name: 'Old camphor',
    text: 'A stone seat circles the tree. There’s a place beside the chess players.',
  },
  pavilion: { name: 'Wind pavilion', text: 'Climb the hill to listen to the bells.' },
  loom: { name: 'Dye courtyard', text: 'The weaver is lifting wet cotton out of an indigo vat.' },
  kiln: { name: 'Potter’s house', text: 'Two rows of new cups are cooling under the eaves.' },
  teaIsle: { name: 'Tea island', text: 'Step out over the lotus pond to a little stone table.' },
  nets: { name: 'Net house', text: 'A net mender is sitting out by the front door.' },
  cottage: {
    name: 'Riverside cottage',
    text: 'A home with a kitchen window overlooking the boats.',
  },
  bamboo: {
    name: 'Kite maker',
    text: 'Split bamboo and small squares of paper cover the front step.',
  },
  hill: {
    name: 'Music room',
    text: 'The upstairs window opens just wide enough for the sound of strings.',
  },
  school: {
    name: 'Village school',
    text: 'A schoolchild has pinned a drawing of the lake to the gate.',
  },
}
const names = { ...labels, ...street, ...stalls, ...extra }
export const village = addresses.map((id) => {
  const [, , left, y, width, height] = doors[id]
  return { id, x: west + left, y, width, height, ...names[id], approach: doorstep(id) }
})
export const allSites = [...closeSites, ...village]
export function exteriorPosition(p: Point) {
  if (outdoors(p)) return p
  const site = nearby(p)
  if (site) return doorstep(site.id)
  return atMarket(p)
    ? doorstep('noodleHouse')
    : inTown(p)
      ? doorstep('bridge')
      : doorstep('counter')
}
// The outdoor cast and the atlas share one set of door assignments.
// Offsets keep a space in front of each host for the player.
export const neighborsAtHome: Record<
  LocalStop,
  [role: string, frame: number, dx: number, dy: number]
> = {
  camphor: ['Chess player', 0, -32, 5],
  pavilion: ['Bell keeper', 1, -23, 0],
  loom: ['Weaver', 2, 27, 1],
  kiln: ['Potter', 3, -29, -4],
  teaIsle: ['Tea host', 4, -34, -3],
  nets: ['Net mender', 5, 31, -4],
  cottage: ['Home cook', 6, 26, -6],
  bamboo: ['Kite maker', 7, -30, 2],
  hill: ['Musician', 8, 29, 0],
  school: ['Young artist', 9, -30, 1],
}
export function streetCast(w: World) {
  const faces: { id: Address; x: number; y: number; atlas: string; frame: number; name: string }[] =
    []
  function add(id: Address, name: string, atlas: string, frame: number, dx: number, dy: number) {
    const p = doorstep(id)
    const x = p.x + dx,
      y = p.y + dy
    // Seated diners belong to the table. Standing hosts need pavement,
    // including on days when several neighbors share the same address.
    const fits = (x: number, y: number) =>
      streetFree(x, y) && faces.every((a) => Math.abs(a.x - x) >= 21 || Math.abs(a.y - y) >= 38)
    if (id === 'gallery' || fits(x, y)) {
      faces.push({ id, x, y, name, atlas, frame })
      return
    }
    for (let r = 2; r <= 62; r += 2) {
      for (let d = -r; d <= r; d += 2) {
        for (const [u, v] of [
          [x + d, y + r],
          [x + d, y - r],
          [x + r, y + d],
          [x - r, y + d],
        ]) {
          if (fits(u, v)) {
            faces.push({ id, x: u, y: v, name, atlas, frame })
            return
          }
        }
      }
    }
    faces.push({ id, ...p, name, atlas, frame })
  }
  add('tailor', 'Tailor', 'shopkeepers', 4, 25, -5)
  add('brewer', 'Brewer', 'shopkeepers', 5, 26, -8)
  add('screen', 'Projectionist', 'shopkeepers', 6, 14, 21)
  const crowd = meal(w.tick)
  for (const [i, dx] of [-103, -71, -38, 3, 37, 70].entries()) {
    if ((crowd === 0 && i % 2) || (crowd === 1 && i === 2)) continue
    add(
      'gallery',
      i % 2 ? 'Rowers' : 'Neighbors',
      'dining',
      [1, 4, 2, 3, 1, 4][i],
      dx,
      -20 - Math.round(dx * 0.72),
    )
  }
  for (const id of localStops) {
    const [role, frame, dx, dy] = neighborsAtHome[id]
    add(id, role, 'villagers', frame, dx, dy)
  }
  for (const h of marketHosts) {
    const p = hostPoint(w, h)
    if (p)
      add(
        p.id,
        h.name,
        'shopkeepers',
        h.frame,
        h.frame === 3 ? (p.id === 'quay' ? -27 : 29) : -32,
        h.frame === 3 ? -5 : -4,
      )
  }
  for (const [i, who] of residents.entries()) {
    const id = whereabouts(w, who)
    add(id, i ? 'Boatwright' : 'Bookbinder', 'neighbors', i, id === 'allotment' ? -30 : -28, 0)
  }
  const cook = cookSpot(w)
  add(cook.location, 'Cook', 'neighbors', 2, 30, 0)
  for (const who of locals) {
    const spot = localPlace(w, who)
    if (!spot) continue
    const [name, index] = (
      {
        grandma: ['Grandma', 1],
        regular: ['Regular', 3],
        assistant: ['Assistant', 2],
        supplier: ['Supplier', 4],
      } as const
    )[who]
    add(
      spot.location,
      name,
      'cast',
      index,
      who === 'assistant'
        ? 34
        : who === 'regular'
          ? 1
          : who === 'grandma' && spot.location === 'bindery'
            ? 2
            : -26,
      who === 'grandma' ? 17 : who === 'supplier' ? 0 : 16,
    )
  }
  if (w.shift && !localPlace(w, 'assistant')) add('counter', 'Assistant', 'work-cast', 2, -32, 0)
  return faces
}
export const inTown = (p: Point) => p.x >= 960
// The gaps between the two tables stay walkable. Their legs have dedicated collision shapes.
const walls = [
  ...closeSites.filter((p) => p.id !== 'terrace'),
  ...layout.layers.find((l) => l.name === 'collision')!.objects,
]
function distance(x: number, y: number, p: Point & { width: number; height: number }) {
  return Math.hypot(
    Math.max(0, p.x - x, x - p.x - p.width),
    Math.max(0, p.y - y, y - p.y - p.height),
  )
}
export function nearby(point: Point) {
  const { x, y } = point
  let best: (typeof allSites)[number] | undefined,
    limit = 64
  if (x >= west) {
    limit = 31
    for (const site of village) {
      const d = Math.hypot(site.approach.x - x, site.approach.y - y)
      if (d < limit && straight(point, site.approach, gateKeys(point))) {
        limit = d
        best = site
      }
    }
    return best
  }
  const sitesHere = x >= 1920 ? marketPlaces : x >= 960 ? townPlaces : places
  for (const p of sitesHere) {
    const d = distance(x, y, p)
    if (d < limit) {
      best = p
      limit = d
    }
  }
  return best
}
export const pointOfInterest = (x: number, y: number) =>
  allSites.find((p) => distance(x, y, p) === 0)
export function free(x: number, y: number, keys = 0) {
  if (x >= west) return streetFree(x, y, keys)
  if (x >= 1920) return x >= 1950 && x <= 2840 && y >= 264 && y <= 380
  if (x >= 960)
    return (
      x >= 1028 &&
      x <= 1835 &&
      y >= 225 &&
      y <= 343 &&
      townPlaces.every((p) => distance(x, y, p) > 10)
    )
  return x >= 90 && x <= 914 && y >= 169 && y <= 456 && walls.every((p) => distance(x, y, p) > 10)
}
export function zone(point: Point) {
  return (
    nearby(point)?.id ??
    (outdoors(point)
      ? 'town'
      : atMarket(point)
        ? 'market'
        : inTown(point)
          ? 'canal'
          : point.x > 475
            ? 'lane'
            : 'courtyard')
  )
}
export const stride = 5
const stepSize = (p: Point) => (outdoors(p) ? walkingSpeed : stride)
export function move(p: Point, dx: number, dy: number, distance = stepSize(p)): Point {
  const speed = distance / (Math.hypot(dx, dy) || 1)
  const keys = gateKeys(p)
  const x = free(p.x + dx * speed, p.y, keys) ? p.x + dx * speed : p.x
  const y = free(x, p.y + dy * speed, keys) ? p.y + dy * speed : p.y
  return { x, y }
}
export function moveAtMost(p: Point, end: Point, distance = stepSize(p)): Point {
  const dx = end.x - p.x,
    dy = end.y - p.y
  const length = Math.hypot(dx, dy)
  if (length <= distance) return free(end.x, end.y, gateKeys(p)) ? end : p
  if (!outdoors(p)) return move(p, dx, dy, distance)
  const at = { x: p.x + (dx * distance) / length, y: p.y + (dy * distance) / length }
  return free(at.x, at.y, gateKeys(p)) ? at : p
}
function visible(p: Point, end: Point) {
  const dx = end.x - p.x,
    dy = end.y - p.y
  const samples = Math.ceil(Math.hypot(dx, dy) / 2)
  for (let i = 1; i <= samples; i++)
    if (!free(p.x + (dx * i) / samples, p.y + (dy * i) / samples)) return false
  return true
}

// Route a click on the tiny shared map. Each waypoint is still traversed on ordinary ticks.
export function route(start: Point, end: Point): Point[] {
  if (district(start) !== district(end) || !free(end.x, end.y, gateKeys(start))) return []
  if (outdoors(start)) return streetRoute(start, end)
  if (visible(start, end)) return [end]
  type Node = Point & { parent?: Node }
  const queue: Node[] = [{ x: start.x, y: start.y }]
  const seen = new Set<string>()
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i]
    if (visible(current, end)) {
      const path = [end]
      let n: Node = current
      while (n.parent) {
        while (n.parent?.parent && visible(n.parent.parent, n)) n.parent = n.parent.parent
        path.unshift({ x: n.x, y: n.y })
        n = n.parent!
      }
      return path
    }
    for (const [dx, dy] of [
      [16, 0],
      [0, 16],
      [-16, 0],
      [0, -16],
      [16, 16],
      [16, -16],
      [-16, 16],
      [-16, -16],
    ]) {
      const candidate = { x: current.x + dx, y: current.y + dy, parent: current }
      const key = Math.round(candidate.x) + ':' + Math.round(candidate.y)
      if (seen.has(key) || !free(candidate.x, candidate.y) || !visible(current, candidate)) continue
      seen.add(key)
      queue.push(candidate)
    }
  }
  return []
}

// Positions coincide with the foot origins used by the painted cast.
export function personPoint(w: World, x: number, y: number) {
  const hit = (px: number, py: number) => Math.abs(px - x) < 22 && y <= py + 5 && y >= py - 70
  if (w.town) {
    for (const h of marketHosts) {
      const p = hostPoint(w, h)
      if (p && hit(p.x, p.y)) return p.id
    }
    for (const who of locals) {
      const spot = localPlace(w, who)
      if (spot && hit(spot.x, spot.y)) return spot.location
    }
    const cook = cookSpot(w)
    if (hit(cook.x, cook.y)) return cook.location
  }
  if (w.town && inTown(w)) {
    for (const who of residents) {
      const { x, y, location } = meetingSpot(w, who)
      if (hit(x, y)) return location
    }
  }
  if (hit(187, 416)) return 'supplier'
  if (!w.town && (w.day > 1 || w.story.lotus) && hit(670, 194)) return 'bench'
  if (w.day === 1 && w.household.usual && !w.story.lotus && hit(594, 336)) return 'bench'
  if (!w.helper.hired && w.successful >= 2 && hit(458, 284)) return 'counter'
}
export function destination(
  w: World,
  x: number,
  y: number,
  people?: ReturnType<typeof streetCast>,
) {
  if (outdoors(w)) {
    const person = (people ?? streetCast(w)).find(
      (p) => Math.abs(x - p.x) < 13 && y >= p.y - 41 && y <= p.y + 3,
    )
    if (person) return village.find((p) => p.id === person.id)
    const gate = gateAt(x, y)
    if (gate) {
      if (gateKeys(w) & gate.bit) return
      return village.find((p) => p.id === gate.id)
    }
    // Painted rectangles overlap some alleys. A click on clear paving
    // should walk there, even next to the shop.
    if (streetFree(x, y, gateKeys(w))) return
    return village.find((p) => distance(x, y, p) === 0)
  }
  const person = personPoint(w, x, y)
  return person ? allSites.find((p) => p.id === person) : pointOfInterest(x, y)
}
