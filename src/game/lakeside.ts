import type Phaser from 'phaser'
import type { World } from '../sim/model'
import { atMarket } from '../sim/map'
import { outdoors, west } from '../sim/streets'
import { lakeArt, lakeCrops } from '../square/lakeArt'
import { visitSite } from './session'

export function lakeside(scene: Phaser.Scene) {
  const requested = new Set<string>()
  const layers = lakeCrops.map((crop) => {
    const { x, y, market, site } = crop
    const sprite = scene.add
      .image((market ? 1920 : west) + x, y, 'cast', 0)
      .setOrigin(0)
      .setDepth(5)
      .setVisible(false)
    if (site === 'pods')
      sprite.on(
        'pointerdown',
        (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
          event.stopPropagation()
          visitSite('northFerry')
        },
      )
    return { sprite, crop }
  })
  return (w: World) => {
    let load = false
    for (const { sprite, crop } of layers) {
      const id = (crop.market ? atMarket(w) : outdoors(w)) ? lakeArt(w, crop) : undefined
      if (id && scene.textures.exists(id)) {
        if (sprite.texture.key !== id) {
          sprite.setTexture(id).setDisplaySize(crop.width, crop.height)
          if (crop.site === 'pods')
            sprite.setInteractive({ pixelPerfect: true, useHandCursor: true })
        }
        sprite.setVisible(true)
      } else {
        sprite.setVisible(false)
        if (id && !requested.has(id)) {
          scene.load.image(id, '/art/' + id + '.webp')
          requested.add(id)
          load = true
        }
      }
    }
    if (load) scene.load.start()
  }
}
