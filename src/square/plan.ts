// The trial uses metres on the ground. Roof spread and foliage never enter
// the footprint list. The meshes and navigation share these same dimensions.
export type Spot = { x: number; z: number }
export const start = { x: 0, z: 1.55 }
export const houses = [
  { x: -6.7, z: -6.15, w: 6, d: 3.9, sign: '早 點', trim: 0xe78836 },
  { x: 2.65, z: -6.15, w: 5.7, d: 3.9, sign: '茶 舍', trim: 0x298b81 },
  { x: 9, z: -6.15, w: 3.7, d: 3.9, sign: '米 粉', trim: 0xb64434 },
  { x: -3.25, z: 16.9, w: 5, d: 3, sign: '小 館', trim: 0xb04933 },
]
export const trees = [
  { x: -3.55, z: -0.1, r: 0.52, height: 4.35 },
  { x: -9.5, z: 3.85, r: 0.31, height: 3.25 },
  { x: 8.95, z: 4.62, r: 0.34, height: 3.5 },
  { x: -1.95, z: -8.4, r: 0.23, height: 3.1 },
  { x: 4.5, z: 15.5, r: 0.32, height: 3.45 },
  { x: 9.8, z: -1.7, r: 0.33, height: 3.05 },
]
export const stall = { x: 5.9, z: 0.05, w: 3, d: 1.24 }
export const chess = { x: -1.89, z: 0.19, r: 0.44 }
export const plots = [
  { x: -10.85, z: -0.15, w: 1.25, d: 5.6 },
  { x: -6.8, z: 6.38, w: 4.9, d: 0.94 },
  { x: 6.55, z: 6.38, w: 4.5, d: 0.94 },
  { x: 10.87, z: 1.65, w: 1.15, d: 4.15 },
  { x: -6.6, z: -9.55, w: 7.5, d: 0.66 },
  { x: 5.8, z: -9.55, w: 9, d: 0.66 },
]
export const locals = [
  {
    x: -1.78,
    z: -0.62,
    meet: { x: -0.73, z: -0.22 },
    name: 'Chess player',
    coat: 0x577885,
    line: '“Sit here. He’s been thinking since I went to buy breakfast.”',
    choice: 'Take the red pieces',
    result:
      'Before you let go of the horse, the old man takes it with his cannon. “I’ve had time to think,” he says.',
  },
  {
    x: -6.15,
    z: -3.63,
    meet: { x: -6.22, z: -2.6 },
    name: 'Grandma',
    coat: 0xbc5650,
    line: '“You know how to tell which way the wind blows here?”',
    choice: 'Watch the steam',
    result: '“Look at the queue, love. They always stand where the steam will warm their hands.”',
  },
  {
    x: 4.8,
    z: 1.22,
    meet: { x: 4.12, z: 1.87 },
    name: 'Fruit seller',
    coat: 0xd77136,
    line: '“Try one from the small basket. My niece sorts them.”',
    choice: 'Taste a plum',
    result:
      'The skin makes your eyes water. The seller laughs. “She keeps the sweet ones for herself.”',
  },
  {
    x: 2.55,
    z: 14.48,
    meet: { x: 1.69, z: 14.1 },
    name: 'Tea host',
    coat: 0x995e87,
    line: '“I still make too much.” She moves the little pot closer.',
    choice: 'Stay for tea',
    result: 'She pours the last cup half into yours and half into hers. Neither of you gets up.',
  },
]
const radius = 0.285
const boxes = [...houses, stall, ...plots]
const circles = [...trees, chess, ...locals.map(({ x, z }) => ({ x, z, r: 0.255 }))]
export function clear({ x, z }: Spot, talking = false) {
  const land =
    (Math.abs(x) <= 11.52 && z >= -9.6 && z <= 6.53) ||
    (Math.abs(x) <= 1.31 && z >= 6.53 && z <= 12.53) ||
    (Math.abs(x) <= 6.53 && z >= 12.53 && z <= 18.58)
  if (!land) return false
  for (const b of boxes) {
    const u = Math.max(0, Math.abs(x - b.x) - b.w / 2),
      v = Math.max(0, Math.abs(z - b.z) - b.d / 2)
    if (u * u + v * v < radius * radius) return false
  }
  return circles.every(
    (c) => (talking && c === chess) || (c.x - x) ** 2 + (c.z - z) ** 2 >= (c.r + radius) ** 2,
  )
}

export function slide(p: Spot, dx: number, dz: number) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.06)
  for (let i = 0; i < n; i++) {
    const x = p.x + dx / n,
      z = p.z + dz / n
    if (clear({ x, z: p.z })) p.x = x
    if (clear({ x: p.x, z })) p.z = z
  }
}
export function direct(p: Spot, q: Spot, talking = false) {
  const n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 0.045)
  for (let i = 1; i <= n; i++)
    if (!clear({ x: p.x + ((q.x - p.x) * i) / n, z: p.z + ((q.z - p.z) * i) / n }, talking))
      return false
  return true
}

// Flood the small square on demand, then discard waypoints with clear sight.
export function route(p: Spot, q: Spot): Spot[] {
  if (!clear(q)) return []
  if (direct(p, q)) return [q]
  const todo = [p],
    parent = [-1],
    seen = new Set<number>()
  for (let i = 0; i < todo.length; i++) {
    const a = todo[i]
    if (Math.hypot(a.x - q.x, a.z - q.z) < 0.45 && direct(a, q)) {
      const path = [q]
      let k = i
      while (k > 0) {
        while (parent[k] >= 0 && direct(todo[parent[k]], path[0])) k = parent[k]
        if (k > 0) path.unshift(todo[k])
      }
      return path
    }
    for (const [u, v] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = Math.round(a.x * 4) + u,
        z = Math.round(a.z * 4) + v,
        key = x + 128 * z
      if (seen.has(key)) continue
      const b = { x: x / 4, z: z / 4 }
      if (!clear(b) || !direct(a, b)) continue
      seen.add(key)
      parent.push(i)
      todo.push(b)
    }
  }
  return []
}
