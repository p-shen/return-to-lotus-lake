import type Phaser from 'phaser'
import type { World } from '../sim/model'

export function plants(scene: Phaser.Scene) {
  const garden = scene.add.graphics().setDepth(282)
  let prior: World['beds'] | undefined
  return ({ beds }: World) => {
    if (beds === prior) return
    prior = beds
    garden.clear()
    beds.forEach((bed, index) => {
      if (bed === 'empty') return
      if (bed === 'watered')
        garden
          .fillStyle(0x402412, 0.36)
          .fillRoundedRect(720 + index * 9, 188 + index * 50, 145, 24, 5)
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 10; i++) {
          const x = 723 + index * 11 + i * 15 + row * 4
          const y = 195 + index * 50 + row * 13 + Math.sin(i * 44) * 1.8
          garden.fillStyle(0x361b0c, 0.4).fillEllipse(x + 1, y, 12, 5)
          if (bed === 'planted') {
            garden.fillStyle(0xfde7aa, 0.8).fillEllipse(x, y, 3, 2)
            continue
          }
          const h = bed === 'mature' ? 18 + Math.sin(i * 15) * 4 : 6
          for (const k of [-1, 1, 0]) {
            const top = y - h + Math.abs(k) * 4
            garden
              .fillStyle(k === -1 ? 0x366742 : k === 1 ? 0x63932d : 0xb2c73c)
              .fillTriangle(x - 2, y, x + 1, y, x + k * h * 0.48, top)
            garden.lineStyle(0.9, 0x335720).lineBetween(x - 1, y, x + k * h * 0.48, top)
          }
          garden.lineStyle(1.8, 0xe6ec9e).lineBetween(x, y, x, y - 4)
        }
      }
    })
  }
}
