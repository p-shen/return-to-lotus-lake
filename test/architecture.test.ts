import { test, expect } from 'vitest'
import * as T from 'three'
import { seasons } from '../src/sim/calendar'
import { streetFree, west } from '../src/sim/streets'
import { townBuildings } from '../src/sim/terrain'
import { growthSpots, paintGrowth } from '../src/square/neighborhood'
import { buildings, roomPlan } from '../src/square/architecture/plan'
import { furnish, storefront } from '../src/square/architecture'
import { flavorFor } from '../src/square/flavors'
import { release } from '../src/square/release'

test.each(seasons)('%s upgrades attach only to their own solid fixture', (season) => {
  expect(paintGrowth({}, season).children).toHaveLength(0)
  for (const [key, { site, x, y }] of Object.entries(growthSpots)) {
    const group = paintGrowth({ [key]: true }, season)
    expect(group.children).toHaveLength(1)
    const [model] = group.children
    expect(model.userData.site).toBe(site)
    expect(model.position.toArray()).toEqual([x, 0, y])
    expect(streetFree(west + x, y), key).toBe(false)
    const bounds = new T.Box3().setFromObject(model)
    expect(bounds.isEmpty()).toBe(false)
    expect(bounds.max.x - bounds.min.x).toBeLessThan(94)
    release(group)
  }
})

// Exercise the actual transforms, including translated and rotated furniture.
// Textured labels only appear in a browser. Their wooden backs are in the mesh.
function details(model: T.Group) {
  const parts: T.Box3[] = []
  for (const m of model.children) {
    if (!(m instanceof T.InstancedMesh)) continue
    m.geometry.computeBoundingBox()
    const matrix = new T.Matrix4()
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, matrix)
      parts.push(m.geometry.boundingBox!.clone().applyMatrix4(matrix))
    }
  }
  return parts
}
test('every address with a shop has a clear entrance and its own model', () => {
  expect(new Set(townBuildings.map((a) => a[0]))).toEqual(new Set(buildings))
  const silhouettes = new Set<string>()
  for (const [site, , , , , , label] of townBuildings) {
    const model = storefront(site, label, flavorFor('lotus'))
    const parts = details(model)
    const { width, depth } = model.userData
    const envelope = new T.Box3().setFromObject(model)
    expect(envelope.max.y, site).toBeGreaterThan(3)
    expect(envelope.max.y, site).toBeLessThan(7.2)
    expect(envelope.max.x, site).toBeLessThan(width * 0.64)
    expect(envelope.min.x, site).toBeGreaterThan(-width * 0.64)
    expect(envelope.max.z, site).toBeLessThan(depth * 0.73)
    const doorway = new T.Box3(
      new T.Vector3(-0.41, 0.32, depth / 2 - 0.16),
      new T.Vector3(0.41, 1.72, depth / 2 + 0.33),
    )
    expect(
      parts.some((p) => p.intersectsBox(doorway)),
      site,
    ).toBe(false)
    silhouettes.add(JSON.stringify(parts.map((p) => p.max.toArray())))
    release(model)
  }
  expect(silhouettes.size).toBe(buildings.length)
})

test.each(buildings)(
  '%s furniture aligns with the room, leaves the doorway and host position free',
  (site) => {
    const room = furnish(site)
    const plan = roomPlan(site)
    const parts = details(room).filter((p) => p.max.y > 0.12)
    const wall = new T.Box3().setFromObject(room)
    expect(wall.max.z, site).toBeGreaterThan(plan.depth / 2 - 0.1)
    expect(wall.max.x, site).toBeGreaterThan(plan.width / 2 - 0.1)
    expect(wall.min.x, site).toBeLessThan(-plan.width / 2 + 0.1)
    expect(wall.min.z, site).toBeLessThan(-plan.depth / 2 + 0.1)
    for (const f of plan.obstacles) {
      if (f.label === 'Host') continue
      const box = new T.Box3().setFromCenterAndSize(
        new T.Vector3(f.x, 1, f.z),
        new T.Vector3(f.w, 1.95, f.d),
      )
      expect(
        parts.some((p) => box.intersectsBox(p)),
        f.label,
      ).toBe(true)
    }
    for (const spot of [plan.host, { x: 0, z: plan.depth / 2 - 0.65 }]) {
      const body = new T.Box3().setFromCenterAndSize(
        new T.Vector3(spot.x, 0.87, spot.z),
        new T.Vector3(0.42, 1.49, 0.42),
      )
      expect(parts.filter((p) => body.intersectsBox(p))).toEqual([])
    }
    release(room)
  },
)
