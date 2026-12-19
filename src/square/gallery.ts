import * as T from 'three'
import { kinds, styles, type Detail, type ModelSample, type Style } from './models'
import { houses, trees } from './plan'

type Shot = { image: string; count: number }
export type Gallery = Record<Style, Record<keyof Detail, Shot>>

// Photograph the very same mesh groups used on the street. The comparison
// uses a fixed orthographic camera so the silhouette never auto-fits a tier.
export function photograph(
  gl: T.WebGLRenderer,
  select: (d: Detail) => Record<keyof Detail, ModelSample>,
) {
  const result = {} as Gallery
  const stage = new T.Scene()
  const sky = new T.HemisphereLight(0xfff7ea, 0xffdbbf, 1.86)
  const sun = new T.DirectionalLight(0xffefd1, 2.26)
  sun.position.set(-13, 25, 11)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.00025
  sun.shadow.normalBias = 0.018
  const ground = new T.Mesh(new T.PlaneGeometry(50, 50), new T.MeshLambertMaterial())
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  const pivot = new T.Group()
  stage.add(pivot, ground, sun, sky)
  const camera = new T.OrthographicCamera(-0.68, 0.68, 0.5, -0.5, 0.1, 80)
  const tilt = (49 * Math.PI) / 180,
    turn = 0.425
  gl.setSize(680, 500, false)
  try {
    for (const style of styles) {
      const samples = select({ tree: style, house: style })
      result[style] = {} as Record<keyof Detail, Shot>
      for (const kind of kinds) {
        const tree = kind === 'tree'
        const { model, count } = samples[kind]
        const parent = model.parent!
        const { x, z } = tree ? trees[0] : houses[1]
        pivot.position.set(-x, 0, -z)
        const focus = tree ? 2.95 : 1.79
        ground.material.color.setHex(tree ? 0xe2edcf : 0xf6dfc1)
        camera.zoom = 1 / (tree ? 6.55 : 8.36)
        camera.position.set(
          16 * Math.sin(turn) * Math.cos(tilt),
          focus + 16 * Math.sin(tilt),
          16 * Math.cos(turn) * Math.cos(tilt),
        )
        camera.lookAt(0, focus, 0)
        camera.updateProjectionMatrix()
        pivot.add(model)
        try {
          gl.shadowMap.needsUpdate = true
          gl.render(stage, camera)
          result[style][kind] = { image: gl.domElement.toDataURL('image/webp', 0.96), count }
        } finally {
          parent.add(model)
        }
      }
    }
    return result
  } finally {
    ground.geometry.dispose()
    ground.material.dispose()
    sun.shadow.dispose()
  }
}
