import { z } from 'zod'
import { buildings, roomPlan, type Fixture } from '../square/architecture/plan'
import type { World } from './model'
import { nearby } from './map'
import { outdoors } from './streets'
import { shopOpen } from './townLife'

export const roomSchema = z.strictObject({ site: z.enum(buildings), x: z.number(), z: z.number() })
export type Room = z.infer<typeof roomSchema>
export type FloorPoint = Pick<Room, 'x' | 'z'>
const plans = new Map(buildings.map((site) => [site, roomPlan(site)]))
export const planFor = (r: Room) => plans.get(r.site)!
export const fixtureDistance = (p: FloorPoint, f: Fixture) =>
  Math.hypot(Math.max(0, Math.abs(f.x - p.x) - f.w / 2), Math.max(0, Math.abs(f.z - p.z) - f.d / 2))
export function indoorFree(r: Room, p: FloorPoint) {
  const room = planFor(r)
  return (
    Math.abs(p.x) < room.width / 2 - 0.31 &&
    Math.abs(p.z) < room.depth / 2 - 0.32 &&
    room.obstacles.every((f) => fixtureDistance(p, f) > 0.241)
  )
}
export function entrance(w: World) {
  if (!w.town || !outdoors(w) || w.town.courts.ride) return
  const at = nearby(w)?.id
  return buildings.find((site) => at === site)
}
export function enterRoom(w: World) {
  const site = entrance(w)
  if (!w.town || w.town.room || !site || (w.panel && w.panel !== site) || !shopOpen(w, site))
    return w
  const room = { site, x: 0, z: roomPlan(site).depth / 2 - 0.65 }
  return {
    ...w,
    panel: '' as const,
    town: { ...w.town, room },
    message: 'Walk inside or tap a detail to look closer.',
  }
}
export function leaveRoom(w: World) {
  if (!w.town?.room) return w
  const town = { ...w.town }
  delete town.room
  return { ...w, town, message: '' }
}
export function roomValid(w: World) {
  const r = w.town?.room
  return !r || (entrance(w) === r.site && indoorFree(r, r))
}
export function moveIndoors(
  r: Room,
  dx: number,
  dz: number,
  distance: number,
  to?: FloorPoint,
): Room {
  const x = to ? to.x - r.x : dx,
    z = to ? to.z - r.z : dz
  const length = Math.hypot(x, z)
  if (!length || distance <= 0) return r
  const ratio = Math.min(distance, 0.115, to ? length : Infinity) / length
  const p = { site: r.site, x: r.x + x * ratio, z: r.z + z * ratio }
  if (indoorFree(r, p)) return p
  if (!to) {
    if (x && indoorFree(r, { x: p.x, z: r.z })) return { ...p, z: r.z }
    if (z && indoorFree(r, { x: r.x, z: p.z })) return { ...p, x: r.x }
  }
  return r
}
function clear(room: Room, from: FloorPoint, to: FloorPoint) {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.045)
  for (let i = 1; i <= steps; i++)
    if (
      !indoorFree(room, {
        x: from.x + ((to.x - from.x) * i) / steps,
        z: from.z + ((to.z - from.z) * i) / steps,
      })
    )
      return false
  return true
}
// A small breadth-first search also finds the nearest accessible side of a counter.
export function indoorRoute(r: Room, goal: FloorPoint): FloorPoint[] {
  if (!Number.isFinite(goal.x) || !Number.isFinite(goal.z)) return []
  if (clear(r, r, goal)) return [goal]
  const queue: FloorPoint[] = [r],
    parents = [-1],
    visited = new Set<number>()
  let best = 0,
    dist = Infinity
  for (let k = 0; k < queue.length; k++) {
    const p = queue[k],
      d = Math.hypot(p.x - goal.x, p.z - goal.z)
    if (d < dist) {
      best = k
      dist = d
    }
    if (dist < 0.14) break
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const q = { x: p.x + 0.19 * dx, z: p.z + 0.19 * dz }
      const key = Math.round(q.x * 100) * 2048 + Math.round(q.z * 100)
      if (!visited.has(key) && indoorFree(r, q) && clear(r, p, q)) {
        visited.add(key)
        queue.push(q)
        parents.push(k)
      }
    }
  }
  const path: FloorPoint[] = []
  for (let k = best; k > 0;) {
    path.unshift(queue[k])
    let prev = parents[k]
    while (prev > 0 && clear(r, queue[parents[prev]], queue[k])) prev = parents[prev]
    k = prev
  }
  if (clear(r, queue[best], goal)) path.push(goal)
  return path
}
