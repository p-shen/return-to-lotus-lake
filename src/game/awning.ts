import type Phaser from 'phaser'
import type { World } from '../sim/model'
import { calendar } from '../sim/calendar'
import { installed } from '../sim/equipment'

// A retractable canvas covers the courtyard seats on rainy days.
export function awning(scene: Phaser.Scene) {
  const shade = scene.add.graphics().setDepth(2)
  const top = scene.add.graphics().setDepth(305)
  shade.fillStyle(0x403825, 0.24).fillEllipse(751, 352, 337, 88)
  for (const x of [597, 903]) {
    shade.lineStyle(5, 0x6a4229).lineBetween(x, 292, x, 376)
    shade.lineStyle(1.7, 0xe3b366).lineBetween(x - 1, 294, x - 1, 374)
    shade.fillStyle(0x573e24).fillEllipse(x, 376, 10, 5)
  }
  top.fillStyle(0x69361e).fillRoundedRect(598, 269, 303, 32, 6)
  for (let i = 0; i < 16; i++) {
    const a = 608 + i * 17.75
    const x = 583 + i * 21
    const color = i % 2 === 0 ? 0xae5732 : 0xffdd9c
    top
      .fillStyle(color)
      .fillTriangle(a, 270, x, 299, x + 21, 299)
      .fillTriangle(a, 270, a + 18, 270, x + 21, 299)
      .fillEllipse(x + 10.5, 298, 21, 17)
    top.lineStyle(1.1, 0x59301e, 0.46).lineBetween(a, 271, x, 298)
    top.lineStyle(1.9, 0xf9cf75, 0.38).lineBetween(a + 1, 271, x + 1, 297)
  }
  top.fillStyle(0x603719, 0.32).fillRect(583, 297, 336, 3)
  top.lineStyle(2, 0xffe4a5).lineBetween(609, 271, 891, 271)
  return (w: World) => {
    const on = calendar(w).rain && installed(w, 'canopy')
    shade.setVisible(on)
    top.setVisible(on)
  }
}
