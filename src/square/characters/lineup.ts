import * as T from 'three'
import type { Design } from './designs'
import { createActor } from './actor'
import { workshop } from '../art'
import { flavorFor } from '../flavors'
export function lineup(stage: T.Scene, design: Design, town = false) {
  const cast = ['Grandma', 'Player', 'Assistant'].map((name, i) => {
    const actor = createActor(stage, design, name)
    actor.face.rotation.x = town ? -0.32 : -0.038
    actor.feet.position.set((i - 1) * 1.56, 0, i === 1 ? 0.22 : 0)
    actor.feet.scale.setScalar(i === 1 ? 1 : 0.935)
    return actor
  })
  function pose(yaw: number, time: number) {
    cast.forEach((actor, i) => {
      const stride = time ? Math.sin(time * 7 + i * 0.59) * 0.52 : 0
      actor.animate(yaw + [0.32, -0.112, -0.32][i], stride, 0.129 * Math.abs(stride))
    })
  }
  pose(0, 0)
  const surface = new T.Mesh(
    new T.PlaneGeometry(45, 45),
    new T.MeshLambertMaterial({ color: town ? 0xf7d5a2 : 0xfff4de }),
  )
  surface.rotation.x = -Math.PI / 2
  surface.receiveShadow = true
  surface.position.y = -0.004
  stage.add(surface)
  if (town) {
    const kit = workshop(stage, flavorFor('lotus'))
    const house = kit.shop('早 點', 'counter')
    house.position.set(0.27, 0, -5.5)
    stage.add(house)
    for (const side of [-1, 1]) {
      const tree = kit.tree(side === 1)
      tree.position.set(side * 4.42, 0, -2.38)
      stage.add(tree)
    }
  }
  return pose
}
