import type Phaser from 'phaser'
import type { World } from '../sim/model'
import { gates, gateKeys, west } from '../sim/streets'
import { sailTicks, supper, meal } from '../sim/courts'

// Edge tiles and the overhead arch are separate so a walker can pass under the roof.
export function courtyards(scene: Phaser.Scene) {
  const paving = scene.add.graphics().setPosition(west, 0).setDepth(-1)
  const arch: Phaser.GameObjects.Image[] = []
  const screen = scene.add
    .graphics()
    .setDepth(5)
    .setPosition(west + 793, 102)
  let previous = -1
  return (w: World, phase: number) => {
    const keys = gateKeys(w)
    if (!arch.length && scene.textures.exists('moon-gate')) {
      for (const g of gates)
        arch.push(
          scene.add
            .image(west + g.x, g.y + 6, 'moon-gate')
            .setOrigin(0.5, 1)
            .setDisplaySize(85, 90),
        )
    }
    for (const [i, g] of gates.entries()) {
      const below = w.y > g.y + 5
      arch[i]
        ?.setDepth(g.y + 5.5)
        .setAlpha(!below && Math.abs(w.x - west - g.x) < 32 && w.y > g.y - 69 ? 0.38 : 1)
    }
    if (previous !== keys) {
      previous = keys
      paving.clear()
      for (const { x, y, bit, top } of gates) {
        if (keys & bit) {
          const length = y - top
          paving.fillStyle(0x6c442c, 0.85).fillRect(x - 18, top, 36, length)
          for (let i = 0; i < length; i += 8) {
            const split = i % 16 === 0 ? 13 : 21
            for (const [dx, width] of [
              [0, split],
              [split, 34 - split],
            ]) {
              paving
                .fillStyle([0xe9b977, 0xf3c58b, 0xe5b481, 0xffdaa6][(i / 8 + dx) % 4])
                .fillRoundedRect(x - 17 + dx, top + i, width - 0.6, 7.6, 1.5)
              paving
                .lineStyle(0.7, 0xffedbd, 0.7)
                .lineBetween(x - 15 + dx, top + i + 1, x - 19 + dx + width, top + i + 1)
            }
            for (const side of [-1, 1]) {
              const px = x + side * 18
              paving.fillStyle(i % 24 ? 0x476122 : 0x64802e).fillEllipse(px, top + i, 9, 12)
              paving.fillStyle(0xbbc844).fillEllipse(px + side * 2, top + i, 5, 6)
              if (i % 32 === 0) paving.fillStyle(0xffb6a7).fillCircle(px - 2, top + i + 1, 2)
            }
          }
        } else {
          paving
            .fillStyle(0x7f271e)
            .fillCircle(x, y - 27, 22)
            .fillRect(x - 21, y - 26, 42, 22)
          for (let j = -15; j <= 15; j += 6)
            paving.fillStyle(0xb93924).fillRoundedRect(x + j, y - 42, 4, 38, 2)
          paving
            .fillStyle(0xeab758)
            .fillCircle(x - 5, y - 21, 2.7)
            .fillCircle(x + 5, y - 21, 2.7)
        }
      }
    }
    screen.clear()
    // A pair of chopsticks on a folded cloth marks the seat someone has kept.
    const seat = w.town!.courts.gallery
    if (seat && (seat.phase !== meal(w.tick) || seat.day !== w.day)) {
      const px = (seat.choice ? 1187 : 1065) - 793,
        py = (seat.choice ? 686 : 774) - 102
      screen.fillStyle(0x85351e).fillEllipse(px, py + 1, 21, 13)
      screen.fillStyle(0xffedbb).fillEllipse(px, py, 18, 10)
      screen
        .lineStyle(1.6, 0x78320e)
        .lineBetween(px - 7, py - 1, px + 5, py - 8)
        .lineBetween(px - 6, py + 1, px + 7, py - 6)
      screen.fillStyle(0xffda67, 0.7 + 0.25 * Math.sin(phase)).fillCircle(px, py - 18, 4)
    }
    if (w.tick >= supper) {
      const shimmer = 0.8 + Math.sin(phase * 2) * 0.04
      screen.fillStyle(0xffe8b6, shimmer).fillRect(-45, -20, 90, 42)
      screen.fillStyle(0xffba59).fillCircle(20, 0, 15)
      screen
        .fillStyle(0x675347)
        .fillTriangle(-45, 21, -21, -5, 4, 21)
        .fillTriangle(-10, 21, 3, 5, 31, 21)
      const patch = w.town!.courts.tailor
      if (patch?.choice === 0) screen.fillStyle(0x3a617e).fillTriangle(13, -12, 25, -15, 21, -4)
      if (patch?.choice === 1)
        screen.fillStyle(0xb33c27).fillEllipse(17, 0, 13, 7).fillTriangle(22, 0, 29, 4, 29, -4)
    }
  }
}

export function ferryBoat(scene: Phaser.Scene) {
  const water = scene.add.graphics().setDepth(6)
  const hull = scene.add.container(0, 0).setDepth(1045).setVisible(false)
  const fallback = scene.add.ellipse(0, 0, 86, 22, 0x9a5024)
  const guest = scene.add.image(0, 0, 'cast', 0).setOrigin(0.5, 1).setDisplaySize(34, 46)
  const rower = scene.add.image(-29, 3, 'cast', 7).setOrigin(0.5, 1).setDisplaySize(31, 41)
  hull.add([fallback, rower, guest])
  let skiff: Phaser.GameObjects.Image | undefined
  return (w: World, phase: number) => {
    const c = w.town!.courts,
      ride = c.ride
    if (!skiff && scene.textures.exists('passenger-skiff')) {
      skiff = scene.add.image(0, -3, 'passenger-skiff').setDisplaySize(104, 52)
      hull.addAt(skiff, 0)
      fallback.setVisible(false)
    }
    const part = ride ? (w.tick - ride.started) / sailTicks : 0
    const t = ride
      ? ride.from === 'northFerry'
        ? part
        : 1 - part
      : c.passage?.from === 'northFerry'
        ? 1
        : 0
    const x = west + 402 + Math.sin(t * Math.PI) * 36,
      y = 693 + t * 78 + Math.sin(phase) * 0.75
    hull.setVisible(true).setPosition(x, y)
    rower.setFlipX(false)
    guest
      .setVisible(!!ride)
      .setPosition(ride?.choice ? 24 : 5, 4)
      .setFlipX(true)
    water.clear().lineStyle(1.4, 0xffedb3, 0.6)
    for (let n = 0; n < 3; n++)
      water.strokeEllipse(x, y + 11, 77 + n * 16 + Math.sin(phase) * 3, 13 + n * 5)
    if (ride?.choice === 0 && part > 0.38) {
      const a = x - 62,
        b = y + 11 * Math.sin(phase * 0.4)
      water
        .fillStyle(0xfff0cf)
        .fillTriangle(a - 9, b, a + 9, b, a, b + 6)
        .fillTriangle(a - 4, b, a, b - 7, a + 5, b)
    }
    return { x, y }
  }
}
