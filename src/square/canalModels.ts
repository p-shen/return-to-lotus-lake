import * as T from 'three'
import { shapes } from './art'
import type { Flavor } from './flavors'

// Coordinates follow the simulation. All pieces in a boat move together.
function parts() {
  const group = new T.Group()
  const mats = new Map<number, T.MeshLambertMaterial>()
  function part(geo: T.BufferGeometry) {
    return (c: number, x: number, y: number, z: number, w: number, h: number, d: number) => {
      if (!mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c }))
      const mesh = new T.Mesh(geo, mats.get(c))
      mesh.position.set(x, y, z)
      mesh.scale.set(w, h, d)
      group.add(mesh)
      return mesh
    }
  }
  return { group, box: part(shapes.box), orb: part(shapes.orb), pole: part(shapes.pole) }
}
const brass = 0xe7ab41,
  red = 0xc74432,
  cream = 0xffedcd

export function skiff(f: Flavor, market = false) {
  const { group, box, orb, pole } = parts()
  for (let i = -9; i <= 9; i++) {
    const x = i * 5,
      at = Math.abs(i) / 9,
      rim = 16 - 13 * at ** 3,
      lift = at ** 4 * 7
    box(i % 2 ? 0xc67a3e : 0xd88b48, x, 5 + lift, 0, 5.1, 8, rim * 2)
    for (const side of [-1, 1]) {
      box(f.wood, x, 8 + lift, rim * side, 5.3, 8, 2).rotation.y =
        side * Math.sign(i) * at ** 2 * 0.65
      box(f.roof, x, 12 + lift, rim * side, 5.3, 2, 2.5).rotation.y =
        side * Math.sign(i) * at ** 2 * 0.65
    }
  }
  for (const x of [-25, 0, 22]) box(0xf1ac5f, x, 11, 0, 5, 3, 30)
  for (const side of [-1, 1]) {
    pole(brass, side * 45, 19, 0, 3, 6, 3)
    box(f.wood, -23, 10, side * 16, 2, 2, 32).rotation.y = -side * 0.71
    box(f.roof, -34, 9, side * 29, 4, 1.5, 11).rotation.y = -side * 0.71
  }
  if (market) {
    for (const x of [-19, 10]) for (const z of [-12, 12]) pole(f.wood, x, 21, z, 1.6, 25, 1.6)
    for (let i = -4; i <= 4; i++) {
      const z = i * 4
      box(i % 2 ? cream : f.cloth, -5, 37 - i * i * 0.35, z, 42, 2, 4.4).rotation.x = i * 0.16
    }
    for (const x of [19, 30]) {
      pole(0xab6632, x, 13, 0, 12, 7, 12)
      pole(brass, x, 16, 0, 12.4, 1, 12.4)
      for (let i = 0; i < 8; i++)
        orb(i % 2 ? red : 0xfad169, x + 3 * Math.sin(i * 2.4), 18, 3 * Math.cos(i * 2.4), 4, 4, 4)
    }
  }
  return group
}

export function gateway(f: Flavor, open: boolean) {
  const { group, box, pole, orb } = parts()
  for (const s of [-1, 1]) {
    const x = 24 * s
    box(f.wood, x, 27, 0, 7, 54, 9)
    box(f.stone, x, 5, 0, 11, 10, 13)
    box(brass, x, 13, 0, 8, 2, 10)
    pole(brass, x, 43, 8, 2, 21, 2)
    orb(red, x, 44, 8, 10, 12, 10)
    for (const y of [38, 50]) pole(brass, x, y, 8, 6, 2, 6)
    if (!open) {
      box(0x9b352b, s * 10, 26, 0, 19.5, 52, 6)
      for (let j = 0; j < 3; j++) box(red, s * (3 + j * 6), 26, 3, 5, 49, 1)
      orb(brass, s * 5, 24, 5, 4, 4, 3)
    }
  }
  box(f.wood, 0, 52, 0, 62, 7, 11)
  for (let i = -11; i <= 11; i++) {
    const x = i * 3,
      lift = 6 * (i / 11) ** 6
    for (const s of [-1, 1]) box(f.roof, x, 60 + lift, s * 6, 3.3, 3, 14).rotation.x = s * 0.41
    box(brass, x, 65 + lift, 0, 3.2, 1.5, 3)
  }
  return group
}
