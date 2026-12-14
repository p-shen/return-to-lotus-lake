import type Phaser from 'phaser'
import type { World } from '../sim/model'
import { meetingSpot, residents } from '../sim/people'

// The source has a small gap at y=520 between two runs of four figures.
export function neighbors(scene: Phaser.Scene) {
  let asked = false
  let latest: World
  let render: ((w: World) => void) | undefined
  function create() {
    const atlas = scene.textures.get('neighbors')
    for (let i = 0; i < 8; i++) {
      atlas.add(i, 0, (i % 4) * 384, i < 4 ? 0 : 520, 384, i < 4 ? 520 : 504)
    }
    const people = residents.map((who, i) => {
      const shadow = scene.add.ellipse(0, 0, 38, 8, 0x41251d, 0.28)
      const sprite = scene.add.image(0, 0, 'neighbors', i).setOrigin(0.5, 1).setScale(0.155)
      const actor = scene.add.container(0, 0, [shadow, sprite])
      return (w: World) => {
        const { x, y } = meetingSpot(w, who)
        actor.setVisible(!!w.town).setPosition(x, y).setDepth(y)
        sprite.setFlipX(x > 1440)
      }
    })
    render = (w) => people.forEach((show) => show(w))
    render(latest)
  }
  return (w: World) => {
    latest = w
    if (render) render(w)
    if (!asked && w.town) {
      asked = true
      if (scene.textures.exists('neighbors')) return create()
      scene.load.once('filecomplete-image-neighbors', create)
      scene.load.image('neighbors', '/art/neighbors.webp')
      scene.load.start()
    }
  }
}
