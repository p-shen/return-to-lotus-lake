import { locals, localPlace } from './routines'
import { cookSpot, meetingSpot, residents } from './people'
import type { World } from './model'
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
export const allSites = [...places, ...townPlaces]
export const inTown = (p: Point) => p.x >= 960
// The gaps between the two tables stay walkable. Their legs have dedicated collision shapes.
const walls = [
  ...allSites.filter((p) => p.id !== 'terrace'),
  ...layout.layers.find((l) => l.name === 'collision')!.objects,
]
function distance(x: number, y: number, p: Point & { width: number; height: number }) {
  return Math.hypot(
    Math.max(0, p.x - x, x - p.x - p.width),
    Math.max(0, p.y - y, y - p.y - p.height),
  )
}
export function nearby({ x, y }: Point) {
  let best: (typeof allSites)[number] | undefined,
    limit = 64
  for (const p of allSites) {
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
export function free(x: number, y: number) {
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
  return nearby(point)?.id ?? (inTown(point) ? 'canal' : point.x > 475 ? 'lane' : 'courtyard')
}
export const stride = 5
export function move(p: Point, dx: number, dy: number) {
  const speed = stride / (Math.hypot(dx, dy) || 1)
  const x = free(p.x + dx * speed, p.y) ? p.x + dx * speed : p.x
  const y = free(x, p.y + dy * speed) ? p.y + dy * speed : p.y
  return { x, y }
}
export function moveAtMost(p: Point, end: Point) {
  const dx = end.x - p.x,
    dy = end.y - p.y
  return Math.hypot(dx, dy) <= stride && free(end.x, end.y) ? end : move(p, dx, dy)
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
  if (inTown(start) !== inTown(end) || !free(end.x, end.y)) return []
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
export function destination(w: World, x: number, y: number) {
  const person = personPoint(w, x, y)
  return person ? allSites.find((p) => p.id === person) : pointOfInterest(x, y)
}
