import { lakeside } from './lakeside'
import { calendar } from '../sim/calendar'
import * as T from 'three'
import { workshop, shapes } from './art'
import type { Flavor } from './flavors'
import type { Kit, Part } from './kit'
import type { Address } from '../sim/streets'
import { outdoors } from '../sim/streets'
import type { World } from '../sim/model'
import { closeDistrict } from './close'
import { districtTown } from './district'
import { trees } from './plan'
import { furnish, storefront } from './architecture'
import { roomPlan } from './architecture/plan'
import { release } from './release'

export type Target = { bounds: T.Box3; site: Address; hidden?: boolean }
export function landscape(f: Flavor, w: World, backdrop = false) {
  const group = new T.Group()
  group.userData.landscape = true
  const life = lakeside(w, backdrop)
  const { season, festival } = calendar(w)
  // Change the canopy palette, leaving the fired tile and cloth dyes alone.
  const foliage =
    season === 'autumn'
      ? [0x6e4528, 0x9c552b, 0xc36a28, 0xde8833, 0xf4ae32, 0xffce6f]
      : season === 'winter'
        ? [0x23544c, 0x357264, 0x65847b, 0xaec9c3, 0xdceae8, 0xfff8eb]
        : null
  const art = workshop(group, foliage ? { ...f, leaves: foliage } : f)
  const buildings = new Map<Address, T.Group>()
  const hits: Target[] = []
  const fades: { bounds: T.Box3; materials: Set<T.Material>; hit?: Target }[] = []
  const props = new Map<T.BufferGeometry, { matrix: T.Matrix4; color: number }[]>()
  const pivot = new T.Object3D()
  function part(geo: T.BufferGeometry): Part {
    const batch: { matrix: T.Matrix4; color: number }[] = []
    props.set(geo, batch)
    return (color, x, y, z, width, h, d, site, yaw = 0) => {
      pivot.position.set(x, z, y)
      pivot.rotation.y = yaw
      pivot.scale.set(width, h, d)
      pivot.updateMatrix()
      batch.push({ matrix: pivot.matrix.clone(), color })
      if (site && width * d >= 60)
        hits.push({
          site,
          bounds: new T.Box3(
            new T.Vector3(-0.5, -0.5, -0.5),
            new T.Vector3(0.5, 0.5, 0.5),
          ).applyMatrix4(pivot.matrix),
        })
    }
  }
  function place(
    model: T.Group,
    x: number,
    y: number,
    width: number,
    height: number,
    d: number,
    site?: Address,
    tree = false,
    yaw = 0,
  ) {
    if (tree) {
      model.userData.tree = true
      model.scale.setScalar(height / (trees[0].height * 1.34))
    } else {
      model.scale.set(width / model.userData.width, height / 4.9, d / model.userData.depth)
      if (site) {
        buildings.set(site, model)
        life.balcony(site, model)
      }
    }
    model.position.set(x, 0, y)
    model.rotation.y = yaw
    group.add(model)
    const materials = new Set<T.Material>()
    model.traverse((m) => {
      if (m instanceof T.Mesh && (!tree || m.material.userData.fade)) materials.add(m.material)
    })
    const roofHeight =
      site === 'noodleHouse' || site === 'binderHome' || site === 'roastery' || site === 'joinery'
        ? new T.Box3().setFromObject(model).max.y
        : site === 'brewer' || site === 'teaIsle' || site === 'hill' || site === 'school'
          ? height * 1.32
          : height
    const point = new T.Vector3(x, tree ? height * 0.68 : roofHeight * 0.5, y)
    const bounds = new T.Box3().setFromCenterAndSize(
      point,
      new T.Vector3(width * 1.13, tree ? height * 0.81 : roofHeight, d * 1.28),
    )
    const hit = site ? { bounds, site } : undefined
    fades.push({ bounds, materials, hit })
    if (hit) hits.push(hit)
  }
  const kit: Kit = {
    backdrop,
    f,
    group,
    box: part(shapes.box),
    pole: part(shapes.pole),
    orb: part(shapes.orb),
    tree: (x, y, h, pink = false, site) =>
      place(art.tree(pink && season !== 'winter'), x, y, h * 0.78, h, h * 0.78, site, true),
    house: (site, x, y, width, d, h, sign, yaw) =>
      place(
        storefront(site, sign, f, !outdoors(w), season, festival),
        x,
        y,
        width,
        h,
        d,
        site,
        false,
        yaw,
      ),
    floor: (canvas, width, depth) => {
      const map = new T.CanvasTexture(canvas)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      const floor = new T.Mesh(
        new T.PlaneGeometry(width, depth),
        new T.MeshLambertMaterial({ map }),
      )
      floor.rotation.x = -Math.PI / 2
      floor.position.set(width / 2, 0, depth / 2)
      floor.receiveShadow = true
      group.add(floor)
    },
  }
  if (outdoors(w)) {
    districtTown(kit, w)
    life.shore(group)
  } else closeDistrict(kit, w)
  const mat = new T.MeshLambertMaterial()
  for (const [geo, batch] of props) {
    const mesh = new T.InstancedMesh(geo, mat, batch.length)
    batch.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new T.Color(color))
    })
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  life.update(w, true)
  group.updateMatrixWorld()
  const boat = life.layers.get('pods')
  if (boat) hits.push(Object.assign(life.target, { bounds: new T.Box3().setFromObject(boat) }))
  if (!backdrop)
    for (const m of group.children) {
      if (m.userData.site)
        hits.push({ bounds: new T.Box3().setFromObject(m), site: m.userData.site })
    }
  group.traverse((m) => {
    m.matrixAutoUpdate = false
  })
  return {
    group,
    hits,
    life,
    buildings,
    placeRoom(site: Address) {
      const shop = buildings.get(site)
      if (!shop || !roomPlan(site).cutaway) return
      const room = furnish(site)
      room.position.copy(shop.position)
      room.position.y = shop.scale.y * 0.242
      room.rotation.copy(shop.rotation)
      room.scale.copy(shop.scale)
      group.add(room)
      room.updateMatrixWorld(true)
      shop.visible = false
      return {
        group: room,
        restore() {
          shop.visible = true
          group.remove(room)
          release(room)
        },
      }
    },
    fade(ray: T.Ray) {
      for (const { bounds, materials, hit } of fades) {
        const hidden = ray.intersectsBox(bounds)
        if (hit) hit.hidden = hidden
        for (const m of materials) {
          if (m.transparent === hidden && m.depthWrite !== hidden) continue
          m.transparent = hidden
          m.depthWrite = !hidden
          m.opacity = hidden ? 0.045 : 1
          m.needsUpdate = true
        }
      }
    },
  }
}
