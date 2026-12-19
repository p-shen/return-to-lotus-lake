import type Phaser from 'phaser'
import { district } from '../sim/map'
import type { World } from '../sim/model'
import { west } from '../sim/streets'
import { wildlife } from '../sim/wildlife'

const origin = { town: west, market: 1920, canal: 960, courtyard: 0 }

// Share each animal's path and reactions with the tilted camera. Keep one
// little drawing per animal so passers-by can step in front of a resting cat.
export function flatWildlife(scene: Phaser.Scene) {
  const actors: Phaser.GameObjects.Graphics[] = []
  let last: World | undefined,
    lastReduced = false
  return (w: World, reduced: boolean) => {
    if (w === last && reduced === lastReduced) return
    last = w
    lastReduced = reduced
    const here = district(w)
    const { cats, birds, ducks } = wildlife(w, reduced)
    let n = 0
    function animal(x: number, y: number, size: number, depth: number) {
      const actor = (actors[n] ??= scene.add.graphics())
      n++
      return actor
        .clear()
        .setVisible(true)
        .setPosition(origin[here] + x, y)
        .setScale(size)
        .setDepth(depth)
    }
    for (const { x, y, size, angle, mother } of ducks) {
      const g = animal(x, y, size, 2)
      const dx = Math.sin(angle),
        dy = Math.cos(angle)
      const feather = mother ? 0xfffbdb : 0xffd670
      g.lineStyle(1, 0xdaf3e7, 0.65).strokeEllipse(-dx * 4, -dy * 2, 20, 6)
      g.fillStyle(0x1f3c34, 0.38).fillEllipse(0, 1, 16, 7)
      g.fillStyle(feather).fillEllipse(0, -2, 14, 8)
      g.fillStyle(mother ? 0xe8dab2 : 0xdf8830).fillEllipse(-dx * 2, -2, 8, 4)
      g.fillStyle(mother ? 0x226952 : feather).fillCircle(dx * 5, -6 + dy * 3, 4)
      g.fillStyle(0xff8d33).fillEllipse(dx * 9, -5 + dy * 5, 5, 2.5)
      g.fillStyle(0x271f1e).fillCircle(dx * 6, -7 + dy * 3, 1)
    }
    for (const { x, y, z, size, awake } of cats) {
      const g = animal(x, y - z, size, y)
      const ginger = 0xd57939,
        cream = 0xffedc1
      g.fillStyle(0x4d2619, 0.32).fillEllipse(0, 0, 28, 7)
      g.fillStyle(ginger).fillEllipse(-3, -5, 20, 13)
      if (awake) g.lineStyle(3, ginger).lineBetween(-11, -4, -15, -15)
      else g.fillStyle(cream).fillEllipse(-4, -2, 14, 4)
      const h = awake ? -10 : -6
      g.fillStyle(ginger)
        .fillTriangle(1, h, 2, h - 10, 7, h - 5)
        .fillTriangle(8, h - 5, 14, h - 10, 14, h)
      g.fillEllipse(8, h, 15, 12)
      g.fillStyle(cream).fillEllipse(8, h + 3, 8, 5)
      g.fillStyle(0x442f27).fillCircle(8, h + 2, 1)
      for (const u of [5, 11]) {
        if (awake) g.fillCircle(u, h, 1.2)
        else g.lineStyle(1, 0x442f27).lineBetween(u - 1, h, u + 1, h)
      }
    }
    for (const { x, y, z, size, wing, ground, flying } of birds) {
      const g = animal(x, y - ground, size, flying ? (here === 'town' ? 1055 : 500) : y)
      g.fillStyle(0x3a1f16, 0.27).fillEllipse(0, 0, 9, 3)
      const h = (ground - z) / size
      g.fillStyle(0x5d3824)
        .fillEllipse(0, h, 9, 6)
        .fillCircle(3, h - 2, 3)
      g.fillStyle(0xfad090).fillEllipse(1, h + 1, 6, 3)
      g.fillStyle(0xfab848).fillTriangle(5, h - 3, 9, h - 2, 5, h - 1)
      g.fillStyle(0x301d19).fillCircle(4, h - 3, 1)
      if (flying)
        for (const side of [-1, 1])
          g.fillTriangle(0, h - 2, 9 * side, h - wing * 9, 3 * side, h + 1)
    }
    for (; n < actors.length; n++) actors[n].setVisible(false)
  }
}
