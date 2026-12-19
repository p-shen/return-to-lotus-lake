import * as T from 'three'
import { makeKit, createActor } from './characters/actor'
import { outfit } from './characters/assets'

export function person(
  scene: T.Scene | T.Group,
  name: string,
  options: {
    working?: boolean
    kit?: ReturnType<typeof makeKit>
    seated?: boolean
    coat?: number
  } = {},
) {
  return createActor(scene, outfit(!!options.working), name, {
    ...options,
    kit: options.kit ?? makeKit(true),
  })
}

// Stationary residents hold their pose until their next appointment.
// Batch their clothes and faces so the long table costs a handful of draws.
export function batchLocals(group: T.Group) {
  const poses = new Map<
    T.BufferGeometry | T.Texture,
    T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>[]
  >()
  const shadows: T.Matrix4[] = []
  group.updateMatrixWorld()
  group.traverse((m) => {
    if (!(m instanceof T.Mesh)) return
    if (m.material instanceof T.MeshBasicMaterial) {
      shadows.push(m.matrixWorld.clone())
      m.geometry.dispose()
    } else {
      const key = m.material.map ?? m.geometry
      const list = poses.get(key) ?? []
      list.push(m)
      poses.set(key, list)
    }
    m.material.dispose()
  })
  group.clear()
  if (!poses.size) return
  const clothMat = new T.MeshLambertMaterial()
  for (const [key, list] of poses) {
    const mat = key instanceof T.Texture ? new T.MeshLambertMaterial({ map: key }) : clothMat
    const mesh = new T.InstancedMesh(list[0].geometry, mat, list.length)
    list.forEach((part, i) => {
      mesh.setMatrixAt(i, part.matrixWorld)
      mesh.setColorAt(i, part.material.color)
    })
    group.add(mesh)
  }
  const shade = new T.InstancedMesh(
    new T.CircleGeometry(1, 20),
    new T.MeshBasicMaterial({
      color: 0x3a1c1a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    shadows.length,
  )
  shadows.forEach((matrix, i) => shade.setMatrixAt(i, matrix))
  group.add(shade)
}
