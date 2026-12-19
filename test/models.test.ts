import { expect, test } from 'vitest'
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { modelChoice, triangles } from '../src/square/models'
import { flavorFor, trimRoof } from '../src/square/flavors'
import { houses } from '../src/square/plan'

test('Lotus Porcelain keeps its green tile and shares Lantern Court’s bare roofline', () => {
  const lotus = flavorFor(null)
  const lantern = flavorFor('lantern')
  expect(lotus).toMatchObject({
    id: 'lotus',
    roof: 0x187d79,
    rise: lantern.rise,
    pitch: lantern.pitch,
  })
  const ornament = () => {
    throw new Error('Unexpected roof ornament')
  }
  trimRoof({ piece: ornament, beam: ornament, random: () => 0 }, lotus, houses[1])
})

test('the art picker counts all copies of indexed and unindexed geometry', () => {
  const model = new Group()
  const mat = new MeshBasicMaterial()
  model.add(
    new Mesh(new PlaneGeometry(), mat),
    new InstancedMesh(new BoxGeometry(), mat, 3),
    new Mesh(new BoxGeometry().toNonIndexed(), mat),
  )
  expect(triangles(model)).toBe(2 + 3 * 12 + 12)
})
test('the approved mix is the default and URL overrides still work', () => {
  function choice(query: string) {
    return modelChoice(new URLSearchParams(query))
  }
  expect(choice('view=3d&res=720')).toEqual({ tree: 'Layered', house: 'Ornate' })
  expect(choice('detail=original')).toEqual({ tree: 'Original', house: 'Original' })
  expect(choice('house=simple')).toEqual({ tree: 'Layered', house: 'Simple' })
  expect(choice('tree=ornate&detail=simple')).toEqual({ tree: 'Ornate', house: 'Simple' })
  expect(choice('detail=layered')).toEqual({ tree: 'Layered', house: 'Layered' })
  expect(choice('tree=ornate&house=invalid')).toEqual({ tree: 'Ornate', house: 'Ornate' })
})
