import * as T from 'three'
export function release(root: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>(),
    mats = new Set<T.Material>()
  root.traverse((item) => {
    if (item instanceof T.Mesh) {
      if (item instanceof T.InstancedMesh) item.dispose()
      geometries.add(item.geometry)
      mats.add(item.material)
    }
  })
  for (const m of mats) {
    if ('map' in m && m.map instanceof T.Texture) m.map.dispose()
    m.dispose()
  }
  for (const g of geometries) g.dispose()
  root.clear()
}
