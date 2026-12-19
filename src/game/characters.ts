import { characterArt, outfit } from '../square/characters/assets'
import { outdoors } from '../sim/streets'
import { district } from '../sim/map'
import { grandmaPlace, localPlace } from '../sim/routines'
import { minute } from '../content'
import type Phaser from 'phaser'
import type { World } from '../sim/model'

// All positions are feet, in map units. The front of the counter hides the worker's lower body.
export function cast(scene: Phaser.Scene) {
  const hasWork = scene.textures.exists('work-cast') && scene.textures.exists('work-walk')
  const workCast = hasWork ? 'work-cast' : 'cast'
  for (const key of hasWork ? ['walk', 'work-walk'] : ['walk']) {
    const texture = scene.textures.get(key)
    for (let i = 0; i < 12; i++) texture.add(i, 0, (i % 4) * 336, Math.floor(i / 4) * 384, 336, 384)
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
    assistant = person(2, 76),
    silver = person(6, 74),
    hat = person(6, 74),
    regular = person(3, 76),
    supplier = person(4, 80),
    queue = Array.from({ length: 4 }, () => person(3, 79)),
    diners = Array.from({ length: 4 }, () => person(5, 75))
  const faces: Record<string, number> = {
    Household: 3,
    Walker: 5,
    Visitor: 5,
    Neighbor: 6,
    Diner: 6,
    Commuter: 7,
    'Lantern painter': 6,
    'Basket maker': 3,
    'Ferry pilot': 7,
    Musician: 5,
    'Flower seller': 3,
    Teacher: 6,
    'Net mender': 7,
    'Early shift': 6,
    'Ferry household': 3,
    'Ferry passenger': 7,
    Potter: 6,
    Calligrapher: 7,
  }
  const sitting: Record<number, number> = { 1: 0, 5: 1, 6: 2, 7: 3, 3: 4 }
  let loading = false
  function seat(a: ReturnType<typeof person>, i: number, frame: number) {
    const x = stools[i]
    const facingLeft = i % 2 === 1
    if (scene.textures.exists('dining')) {
      a.sprite
        .setTexture('dining', sitting[frame] ?? 1)
        .setFlipX(facingLeft)
        .setScale(67 / 512)
      a.stand(x + (facingLeft ? -6 : 6), 377)
    } else {
      a.sprite
        .setTexture('cast', frame)
        .setScale(75 / 512)
        .setFlipX(facingLeft)
      a.stand(x, 374, true)
    }
  }
  const stools = [634, 716, 796, 876]
  const trays = stools.map((x) => scene.add.ellipse(x, 345, 18, 7, 0xf4d7a1).setDepth(356))
  supplier.stand(187, 416)
  let lastX = -1,
    lastY = -1,
    dir = 1,
    flip = false,
    walked = 0
  return (w: World, reduced: boolean) => {
    // Optional poses load only when the player has a diner or leaves for town.
    if (!loading && (w.town || w.seats.length)) {
      loading = true
      if (!scene.textures.exists('dining')) {
        scene.load.spritesheet('dining', characterArt('dining'), {
          frameWidth: 384,
          frameHeight: 512,
        })
        scene.load.start()
      }
    }
    const dx = w.x - lastX,
      dy = w.y - lastY
    const walking = (dx || dy) && lastX >= 0 && Math.hypot(dx, dy) < 32
    hero.actor.setScale(outdoors(w) ? 0.64 : 1)
    hero.stand(w.x, w.y)
    if (outdoors(w)) hero.actor.setVisible(!w.town?.courts.ride)
    if (walking) {
      dir = Math.abs(dx) >= Math.abs(dy) ? 0 : dy > 0 ? 1 : 2
      flip = dir === 0 && dx < 0
      walked += Math.hypot(dx, dy)
    } else if (lastX < 0 || dx || dy) {
      dir = 1
      flip = false
    }
    const atWork = district(w) === 'courtyard'
    const look = outfit(atWork).id
    if (scene.game.canvas.dataset.wardrobe !== look) scene.game.canvas.dataset.wardrobe = look
    if (dir === 1 && !walking) {
      hero.sprite
        .setTexture(atWork ? workCast : 'cast', 0)
        .setScale(82 / 512)
        .setFlipX(w.x > 285)
    } else {
      const pos = walking && !reduced ? Math.floor(walked / (outdoors(w) ? 11 : 18)) % 4 : 1
      hero.sprite.setTexture(atWork && hasWork ? 'work-walk' : 'walk', dir * 4 + pos)
      hero.sprite.setScale(82 / hero.sprite.height).setFlipX(dir === 0 && flip)
    }
    lastX = w.x
    lastY = w.y
    if (outdoors(w)) return
    silver.actor.setVisible(false)
    hat.actor.setVisible(false)
    regular.actor.setVisible(false)
    const extra = scene.textures.exists('dining')
    const after = w.town && localPlace(w, 'assistant')
    const buyer = w.town && localPlace(w, 'regular')
    grandma.sprite
      .setTexture('cast', 1)
      .setScale(75 / 512)
      .setFlipX(false)
    if (w.town) {
      const spot = grandmaPlace(w)
      if (spot.location === 'terrace') seat(grandma, 0, 1)
      else grandma.stand(spot.x, spot.y)
      if (spot.location === 'bridge' && extra) {
        silver.sprite.setTexture('dining', 5)
        silver.stand(1399, 399)
        hat.sprite.setTexture('dining', 6).setFlipX(true)
        hat.stand(1484, 400)
      }
    } else if (w.story.lotus || w.panel === 'inspect' || w.day > 1) grandma.stand(670, 194)
    else if (!w.household.usual) {
      grandma.sprite.setTexture(workCast, 1)
      grandma.stand(w.shift ? 232 : 292, 287, true)
    } else grandma.stand(594, 336)
    if (buyer) regular.stand(buyer.x, buyer.y)
    assistant.sprite.setTexture(
      w.shift ? workCast : after && extra ? 'dining' : 'cast',
      !w.shift && after && extra ? 7 : 2,
    )
    if (w.shift) assistant.stand(292, 287, true)
    else if (after) assistant.stand(after.x, after.y)
    else if (w.successful >= 2 && !w.helper.hired) assistant.stand(458, 284)
    else assistant.actor.setVisible(false)
    queue.forEach((a, i) => {
      const ticket = w.tickets[i]
      if (!ticket) {
        a.actor.setVisible(false)
        return
      }
      a.sprite.setFrame(faces[ticket.guest] ?? 3)
      a.stand(246 + i * 42, 355 + i * 26)
    })
    diners.forEach((a, i) => {
      const customer = w.seats.find((s) => s.seat === i)
      const since = customer ? w.tick - customer.at : 0
      trays[i].setVisible(!!customer && since >= 20 * minute)
      if (!customer || since >= 20 * minute) {
        a.actor.setVisible(false)
        return
      }
      const travel = reduced ? 1 : Math.min(1, since / 80)
      const face = faces[customer.guest] ?? 5
      if (travel === 1) return seat(a, i, face)
      const x = 246 + (stools[i] - 246) * travel
      const y = 355 + Math.sin(travel * Math.PI) * 55 + 19 * travel
      a.sprite
        .setTexture('cast', face)
        .setScale(75 / 512)
        .setFlipX(false)
      a.stand(x, y)
    })
  }
}
