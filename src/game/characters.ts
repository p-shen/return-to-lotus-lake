import type Phaser from 'phaser'
import type { World } from '../sim/model'

// All positions are feet, in map units. The front of the counter hides the worker's lower body.
export function cast(scene: Phaser.Scene) {
  const texture = scene.textures.get('walk')
  for (const [row, top, height] of [
    [0, 0, 364],
    [1, 380, 380],
    [2, 775, 394],
  ]) {
    for (let col = 0; col < 4; col++) texture.add(row * 4 + col, 0, 336 * col, top, 336, height)
  }
  function person(index: number, height: number) {
    const sprite = scene.add.image(0, 0, 'cast', index).setOrigin(0.5, 1)
    sprite.setScale(height / 512)
    const shadow = scene.add.ellipse(0, 0, height * 0.53, height * 0.13, 0x422306, 0.32)
    const actor = scene.add.container(0, 0, [shadow, sprite])
    return {
      actor,
      sprite,
      shadow,
      stand(x: number, y: number, behind = false) {
        actor.setVisible(true).setPosition(x, y).setDepth(y)
        shadow.setVisible(!behind)
        if (behind) sprite.setCrop(0, 0, 384, 321)
        else sprite.setCrop()
      },
    }
  }
  const hero = person(0, 82),
    grandma = person(1, 75),
    supplier = person(4, 80),
    buyer = person(3, 81)
  supplier.stand(187, 416)
  let lastX = -1,
    lastY = -1,
    dir = 1,
    flip = false,
    walked = 0
  return (w: World) => {
    const dx = w.x - lastX,
      dy = w.y - lastY
    const walking = (dx || dy) && lastX >= 0 && Math.hypot(dx, dy) < 32
    hero.stand(w.x, w.y)
    if (walking) {
      dir = Math.abs(dx) >= Math.abs(dy) ? 0 : dy > 0 ? 1 : 2
      flip = dir === 0 && dx < 0
      walked += Math.hypot(dx, dy)
    } else if (lastX < 0 || dx || dy) {
      dir = 1
      flip = false
    }
    if (dir === 1 && !walking) {
      hero.sprite
        .setTexture('cast', 0)
        .setScale(82 / 512)
        .setFlipX(w.x > 285)
    } else {
      const pos = walking ? Math.floor(walked / 12) % 4 : 1
      hero.sprite.setTexture('walk', dir * 4 + pos)
      // The front/back walk atlas has the same leading foot on both passes.
      hero.sprite.setScale(82 / hero.sprite.height).setFlipX(dir === 0 ? flip : pos > 1)
    }
    lastX = w.x
    lastY = w.y
    if (w.day === 1 && !w.household.usual) grandma.stand(292, 287, true)
    else if (w.day === 1) grandma.stand(634, 357)
    else grandma.stand(670, 194)
    if (w.tickets.length) buyer.stand(246, 355)
    else buyer.actor.setVisible(false)
  }
}
