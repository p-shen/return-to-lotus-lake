import type Phaser from 'phaser'
import { inTown, townPlaces } from '../sim/map'
import type { World } from '../sim/model'

// A street plan shares the Tiled destinations. The lane is playable immediately,
// even when a slow connection can't supply the illustration.
function streetPlan(scene: Phaser.Scene) {
  const paper = scene.add.graphics().setDepth(-4)
  paper.fillStyle(0xffefc8).fillRect(960, 0, 960, 540)
  paper.fillStyle(0x72ab9f).fillRect(960, 357, 960, 183)
  const labels = townPlaces.map(({ name, x, y, width, height }) => {
    paper.fillStyle(0xb6c98b).fillRoundedRect(x + 6, y + 5, width - 12, height - 10, 12)
    paper.lineStyle(2, 0x4d6548).strokeRoundedRect(x + 12, y + 11, width - 24, height - 22, 8)
    return scene.add
      .text(x + width / 2, y + height / 2, name, {
        fontFamily: 'Georgia, serif',
        fontSize: 21,
        color: '#26382b',
        resolution: 2,
      })
      .setOrigin(0.5)
      .setDepth(-3)
  })
  return () => {
    paper.destroy()
    for (const name of labels) name.destroy()
  }
}

export function scenery(scene: Phaser.Scene) {
  scene.add.image(480, 270, 'lake').setDisplaySize(960, 540).setDepth(-2)
  let visited = false
  return (w: World) => {
    const street = inTown(w)
    scene.cameras.main.centerOn(street ? 1440 : 480, 270)
    if (!street || visited) return
    visited = true
    const removePlan = streetPlan(scene)
    scene.load.maxRetries = 0
    scene.load.image('canal', '/art/canal.webp')
    scene.load.once('complete', () => {
      if (!scene.textures.exists('canal')) return
      scene.add.image(1440, 270, 'canal').setDisplaySize(960, 540).setDepth(-2)
      removePlan()
    })
    scene.load.start()
  }
}
