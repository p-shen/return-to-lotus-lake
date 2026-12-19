import { expect, test } from 'vitest'
import * as T from 'three'
import { minute } from '../src/content'
import { wildlife } from '../src/sim/wildlife'
import { plaza, streetPoint } from '../src/sim/streets'
import { ambient } from '../src/square/ambient'
import { release } from '../src/square/release'
import { summer } from './next'
import { play, reload } from './play'

function town() {
  return { ...play(summer(), { type: 'townWalk' }), ...plaza }
}
function models() {
  const scene = new T.Scene()
  const tree = new T.Group()
  const ground = new T.Group()
  ground.userData.landscape = true
  tree.userData.tree = true
  ground.add(tree)
  scene.add(ground)
  const life = ambient(scene)
  return {
    scene,
    tree,
    life,
    mesh: (name: string) => scene.getObjectByName(name) as T.InstancedMesh,
  }
}

test('animation uses the saved tick and stays still during dialogue and reduced motion', () => {
  const first = town(),
    second = { ...first, tick: first.tick + 1 }
  const { scene, tree, life, mesh } = models()
  expect(life.update(first, false)).toBe(true)
  const masks = mesh('creatures').instanceMatrix.array.slice()
  expect(life.update({ ...first, panel: 'home' }, false)).toBe(false)
  expect(life.update(second, false)).toBe(true)
  expect(tree.rotation.z).not.toBe(0)
  expect(mesh('creatures').instanceMatrix.array.slice()).not.toEqual(masks)
  life.update(reload(first), false)
  expect(mesh('creatures').instanceMatrix.array.slice()).toEqual(masks)
  life.update(first, true)
  expect(tree.rotation.z).toBe(0)
  expect(life.update(second, true)).toBe(false)
  expect(wildlife(first, true)).toEqual(wildlife(second, true))
  release(scene)
})

test('feeding brings ducks beside the promenade until the next morning, with a visible fishing line', () => {
  const w = town(),
    { scene, life, mesh } = models()
  const before = wildlife(w, false).ducks
  life.update(w, false)
  const count = mesh('ripples').count
  const visit = { day: w.day, count: 1, choice: 0 as const }
  const fed = reload({ ...w, town: { ...w.town!, pastimes: { ducks: visit, fishing: visit } } })
  const after = wildlife(fed, false).ducks
  const near = after.filter((duck) => Math.hypot(duck.x - 1134, duck.y - 760) < 116)
  expect(near).toHaveLength(4)
  expect(after).not.toEqual(before)
  life.update(fed, false)
  expect(mesh('ripples').count).toBe(count + 1)
  const next = { ...fed, day: w.day + 1 }
  life.update(next, false)
  expect(wildlife(next, false).ducks).toEqual(before)
  expect(mesh('ripples').count).toBe(count)
  release(scene)
})

test('shop doors, lanterns and seasonal weather share the business clock with bounded rendering work', () => {
  const w = town()
  const { scene, life, mesh } = models()
  life.update({ ...w, tick: 360 * minute }, false)
  const noon = mesh('timber').count
  life.update({ ...w, tick: 800 * minute }, false)
  expect(mesh('timber').count).toBeGreaterThan(noon)
  expect(mesh('lamplight').count).toBeGreaterThan(0)
  life.update({ ...w, day: w.day + 2 }, false)
  expect(mesh('rain').count).toBeGreaterThan(600)
  expect(wildlife({ ...w, day: w.day + 2 }, false).birds).toHaveLength(0)
  life.update({ ...w, day: w.day + 18 }, false)
  expect(mesh('snow').count).toBeGreaterThan(600)
  for (const pos of [
    plaza,
    { x: 400, y: 330 },
    { x: 1290, y: 270 },
    { x: 2160, y: 320 },
    streetPoint(63, 86),
  ]) {
    for (let day = w.day; day < w.day + 32; day++) {
      for (const time of [0, 540, 760, 850]) {
        life.update({ ...w, ...pos, day, tick: time * minute }, false)
        scene.traverse((m) => {
          if (m instanceof T.InstancedMesh && m.count > m.instanceMatrix.count)
            throw Error('Overflow in ' + m.name)
        })
      }
    }
  }
  release(scene)
})
