import { growthSpots, type GrowthKey } from '../square/architecture/plan'
import { townGrowth } from '../sim/pastimes'
import { characterArt } from '../square/characters/assets'
import { personAt } from '../sim/townLife'
import { foreground } from './foreground'
import type Phaser from 'phaser'
import type { World } from '../sim/model'
import { calendar, seasonNames, townArt } from '../sim/calendar'
import { lanterns } from '../content'
import { destination, nearby, streetCast, village, boatSite, boatEnd, type Point } from '../sim/map'
import { gateKeys, gateAt, west, doors, doorstep, outdoors } from '../sim/streets'
import { courtyards, ferryBoat } from './waterfront'
import { light } from './atmosphere'
import { current as currentWorld, visitSite, walkingPath } from './session'
import { availableTales, issue } from '../sim/tales'

export function townScenery(scene: Phaser.Scene) {
  const camera = scene.cameras.main
  const front = foreground(scene)
  const drawYards = courtyards(scene),
    sail = ferryBoat(scene)
  const ground = scene.add.graphics().setDepth(-5).setPosition(west, 0)
  const ornament = scene.add.graphics().setDepth(0).setPosition(west, 0)
  const surface = scene.add.graphics().setDepth(1).setPosition(west, 0)
  const twilight = scene.add.graphics().setDepth(1100).setPosition(west, 0)
  const footsteps = scene.add.graphics().setDepth(3).setPosition(west, 0)
  const pointers = scene.add.graphics().setDepth(1110).setPosition(west, 0)
  const tag = scene.add
    .text(0, 0, '', {
      fontFamily: 'Georgia,serif',
      fontSize: 12,
      fontStyle: 'bold',
      backgroundColor: '#183d32ee',
      color: '#fff4cd',
      padding: { x: 7, y: 4 },
      resolution: 3,
    })
    .setOrigin(0.5, 1)
    .setDepth(1120)
    .setVisible(false)
  const actors = Array.from({ length: 44 }, () => {
    const shadow = scene.add.ellipse(0, 0, 20, 5, 0x361c17, 0.33)
    const sprite = scene.add.image(0, 0, 'cast', 0).setOrigin(0.5, 1)
    const stick = scene.add.rectangle(-6, -32, 1.5, 24, 0x653628)
    const umbrella = scene.add.ellipse(-5, -42, 32, 14, 0xee755f)
    const tip = scene.add.ellipse(-5, -47, 4, 4, 0xffdd82)
    const shade = scene.add.container(0, 0, [stick, umbrella, tip]).setVisible(false)
    const figure = scene.add.container(0, 0, [shadow, sprite, shade]).setVisible(false)
    return { sprite, figure, shade, umbrella }
  })
  const speech = scene.add
    .text(0, 0, '', {
      fontFamily: 'Georgia,serif',
      fontSize: 11,
      color: '#342211',
      backgroundColor: '#fff4d8',
      padding: { x: 6, y: 4 },
      resolution: 3,
    })
    .setOrigin(0.5, 1)
    .setDepth(1115)
    .setVisible(false)
  let current = '',
    previous = '',
    lastDay = -1,
    lastEffect = -1,
    lastReduced = false,
    lastMinute = -1
  let stars: Point[] = []
  const canvas = scene.game.canvas
  const requested = new Set<string>()
  let picture: Phaser.GameObjects.Image | undefined
  const fallback: Phaser.GameObjects.Text[] = []
  function display(id: string) {
    if (id !== current) return
    if (!picture) picture = scene.add.image(west, 0, id).setOrigin(0).setDepth(-3)
    front.display(id)
    picture.setTexture(id).setDisplaySize(1536, 1024)
    for (const sign of fallback.splice(0)) sign.destroy()
  }
  scene.load.on('filecomplete', display)
  scene.events.once('shutdown', () => scene.load.off('filecomplete', display))
  function load(id: string) {
    if (id === current) return
    current = id
    if (scene.textures.exists(id)) return display(id)
    if (requested.has(id)) return
    if (!requested.size) {
      // The transparent sheet has five people per row. Leave the fractional
      // pixel at each boundary in the gutter.
      if (!scene.textures.exists('villagers')) {
        scene.load.spritesheet('villagers', characterArt('villagers'), {
          frameWidth: 307,
          frameHeight: 512,
        })
      }
      for (const id of ['moon-gate', 'passenger-skiff'])
        if (!scene.textures.exists(id)) scene.load.image(id, '/art/' + id + '.webp')
      ground.fillStyle(0xa7bc87).fillRect(0, -112, 1536, 1136)
      ground.fillStyle(0x468674).fillRect(0, 640, 1536, 125)
      for (const place of village) {
        const [, , x, y, w, h] = doors[place.id]
        ground.fillStyle(0xe6bc7c).fillRoundedRect(x, y, w, h, 9)
        fallback.push(
          scene.add
            .text(west + x + w / 2, y + h / 2, place.name, {
              color: '#332613',
              fontSize: 10,
              resolution: 2,
            })
            .setDepth(-4)
            .setOrigin(0.5),
        )
      }
    }
    requested.add(id)
    scene.load.image(id, '/art/' + id + '.webp')
    scene.load.start()
  }
  let boat: Phaser.GameObjects.Image | undefined
  function drawPeople(
    w: World,
    phase: number,
    reduced: boolean,
    people: ReturnType<typeof streetCast>,
  ) {
    const { rain } = calendar(w)
    let n = 0
    function person(p: Point, atlas: string, frame: number, left: boolean, move = false) {
      if (Math.abs(p.x - w.x) > 720 || Math.abs(p.y - w.y) > 450) return
      const { sprite, figure, shade, umbrella } = actors[n++]
      shade.setVisible(rain)
      umbrella.setFillStyle([0xee755f, 0xfbc257, 0x58bca5, 0x5775a1][frame % 4])
      if (atlas === 'work-cast' && !scene.textures.exists(atlas)) atlas = 'cast'
      const ready = scene.textures.exists(atlas) && scene.textures.get(atlas).has(String(frame))
      if (!ready && atlas === 'villagers') {
        figure.setVisible(false)
        return
      }
      sprite.setTexture(ready ? atlas : 'cast', ready ? frame : 6).setFlipX(left)
      sprite.setScale((atlas === 'villagers' && frame === 9 ? 33 : 44) / sprite.height)
      const bob = move && !reduced ? Math.sin(phase * 6 + n) : 0
      shade.setY(bob)
      sprite.setY(bob)
      const d = Math.hypot(w.x - p.x, w.y - p.y)
      figure
        .setAlpha(Math.max(0.22, Math.min(1, (d - 6) / 20)))
        .setPosition(p.x, p.y)
        .setDepth(p.y)
        .setVisible(true)
    }
    speech.setVisible(false)
    if (!w.town?.room) {
      for (const p of people) {
        person(p, p.atlas, p.frame, p.moving || p.heading ? p.heading < 0 : p.x > w.x, p.moving)
        if (p.chat && !w.panel && Math.hypot(w.x - p.x, w.y - p.y) < 155)
          speech
            .setText(p.chat)
            .setPosition(p.x, p.y - 51)
            .setVisible(true)
      }
    }
    for (; n < actors.length; n++) actors[n].figure.setVisible(false)
    if (!boat && scene.textures.exists('market-boat'))
      boat = scene.add.image(0, 0, 'market-boat').setDisplaySize(95, 32).setDepth(4)
    if (boat) {
      const at = boatSite(w) === 'quay'
      boat
        .setVisible(w.tick < boatEnd)
        .setPosition(west + (at ? 573 : 682), (at ? 690 : 812) + Math.sin(phase) * 1.1)
    }
  }
  const additions = (Object.keys(growthSpots) as GrowthKey[]).map((key) => {
    const { x, y } = growthSpots[key]
    const sprite = scene.add
      .image(west + x, y - 19, 'cast', 0)
      .setDepth(y)
      .setVisible(false)
    sprite.on(
      'pointerdown',
      (
        pointer: Phaser.Input.Pointer,
        _x: number,
        _y: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        const w = currentWorld()
        const pos = camera.getWorldPoint(pointer.x, pointer.y)
        if (!outdoors(w) || personAt(streetCast(w), pos.x, pos.y)) return
        event.stopPropagation()
        visitSite(growthSpots[key].site)
      },
    )
    return { sprite, key }
  })
  const scale = 2.78
  const redraw = (w: World, reduced: boolean) => {
    const { season, rain, snow, festival } = calendar(w)
    load(townArt(season))
    const unlocked = townGrowth(w)
    for (const { key, sprite } of additions) {
      if (!unlocked[key]) {
        sprite.setVisible(false)
        continue
      }
      const asset = 'growth-' + key + '-' + season
      if (scene.textures.exists(asset)) {
        if (sprite.texture.key !== asset) {
          sprite.setTexture(asset).setDisplaySize(110, 100)
          // Test the goods and canopy only. Transparent gaps still lead to the grass.
          if (!sprite.input) sprite.setInteractive({ pixelPerfect: true, alphaTolerance: 90 })
        }
        sprite.setVisible(true)
      } else {
        sprite.setVisible(false)
        if (!requested.has(asset)) {
          requested.add(asset)
          scene.load.image(asset, '/art/' + asset + '.webp')
          scene.load.start()
        }
      }
    }
    const lit = w.tick >= lanterns
    const choice = w.town!.lane.visits.joinery?.choice
    const variant = [season, choice, festival, lit].join('/')
    if (previous !== variant) {
      previous = variant
      ornament.clear()

      if (festival || choice !== undefined) {
        const tint = choice
          ? 0x347d89
          : { summer: 0xbe4025, autumn: 0xe67f28, winter: 0xb22a26, spring: 0xe97b88 }[season]
        for (const [x, y, len] of [
          [788, 447, 399],
          [162, 449, 214],
          ...(festival
            ? [
                [1154, 128, 173],
                [675, 84, 207],
              ]
            : []),
        ]) {
          const m = Math.round(len / 38)
          for (let i = 0; i <= m; i++) {
            const a = x + (len * i) / m,
              b = y + Math.sin((i * Math.PI) / m) * 12
            if (i)
              ornament
                .lineStyle(1.2, 0x4f2816)
                .lineBetween(a - len / m, y + Math.sin(((i - 1) * Math.PI) / m) * 12, a, b)
            ornament.fillStyle(tint).fillEllipse(a, b + 7, 11, 13)
            ornament
              .lineStyle(0.8, 0xffdc88)
              .strokeEllipse(a, b + 7, 11, 13)
              .strokeEllipse(a, b + 7, 5, 13)
            ornament.fillStyle(0xffcb62).fillRect(a - 1, b + 14, 2, 5)
          }
        }
      }
    }
    const label = seasonNames[season] + ' · Lotus Lake town'
    if (canvas.getAttribute('aria-label') !== label) canvas.setAttribute('aria-label', label)
    const phase = reduced ? 0 : w.tick / 18
    drawYards(w, phase)
    front.update(w)
    const boatPosition = sail(w, phase)
    const focus = w.town!.courts.ride ? boatPosition : w
    const cx = Math.max(960 / scale, Math.min(1536 - 960 / scale, focus.x - west))
    const cy = Math.max(540 / scale - 100, Math.min(1024 - 540 / scale, focus.y - 16))
    camera.setZoom(scale).centerOn(west + cx, cy)
    const people = streetCast(w)
    drawPeople(w, phase, reduced, people)
    if (lastDay !== w.day || lastEffect !== w.tick || reduced !== lastReduced) {
      lastEffect = w.tick
      lastReduced = reduced
      surface.clear()
      for (let i = 0; i < 94; i++) {
        const x = 10 + ((i * 389) % 1520)
        if (x < 173 || (x > 1030 && x < 1297)) continue
        const y = 685 + ((i * 33) % 85)
        const z = Math.sin(phase + i * 2.7)
        surface.lineStyle(1, 0xfffbc3, 0.35 + 0.31 * z).lineBetween(x + z * 2, y, x + 6 + z * 4, y)
      }
      twilight.clear()
      const sky = light(w.tick)
      if (sky.gold) twilight.fillStyle(0xffb044, sky.gold * 0.65).fillRect(0, -112, 1536, 1136)
      if (sky.night) {
        twilight.fillStyle(0x0e193c, sky.night).fillRect(0, -112, 1536, 1136)
        for (const [x, y] of [
          [182, 468],
          [372, 465],
          [396, 343],
          [469, 356],
          [1006, 363],
          [813, 484],
          [954, 486],
          [1114, 482],
          [1272, 349],
          [678, 215],
          [791, 107],
          [1376, 868],
          [1461, 868],
          [1067, 727],
          [1165, 662],
          [1235, 611],
          [962, 792],
          [1097, 131],
          [696, 928],
        ]) {
          for (let i = 1; i <= 6; i++)
            twilight.fillStyle(0xffbf51, 0.16 * sky.night).fillCircle(x, y, 6 * i)
          twilight.fillStyle(0xffdf81, 0.8 * sky.night).fillCircle(x, y, 5)
        }
      }
      if (rain) twilight.fillStyle(0x294662, 0.14).fillRect(0, -112, 1536, 1136)
      if (!reduced)
        for (let i = 0; i < (rain ? 380 : 180); i++) {
          const x = (i * 659 + 5 * Math.sin(phase + i)) % 1536,
            y = (i * 43 + phase * (rain ? 104 : snow ? 31 : 10)) % 1024
          if (rain) twilight.lineStyle(0.86, 0xd6eff7, 0.48).lineBetween(x, y, x - 1.6, y + 7)
          else if (snow) twilight.fillStyle(0xffffff, 0.9).fillCircle(x, y, 1.6)
          else if (season === 'spring' || season === 'autumn')
            twilight
              .fillStyle(season === 'spring' ? 0xffdfeb : 0xf89b31, 0.92)
              .fillEllipse(x, y, 4, 2)
          else if (lit)
            twilight.fillStyle(0xffdf6c, 0.6 + 0.3 * Math.sin(i + phase)).fillCircle(x, y, 1.6)
        }
    }
    const minute = Math.floor(w.tick / 30)
    if (lastDay !== w.day || lastMinute !== minute || w.panel) {
      stars = availableTales(w)
        .filter((e) => !issue(w, e.arc, e.beat))
        .map((e) => doorstep(e.site))
      lastDay = w.day
      lastMinute = minute
    }
    pointers.clear()
    footsteps.clear()
    if (w.town!.courts.ride || w.town?.room) {
      tag.setVisible(false)
      speech.setVisible(false)
      return
    }
    for (const p of stars) {
      const a = p.x - west,
        b = p.y - 42 + Math.sin(phase) * 1.4
      pointers.fillStyle(0x744022, 0.88).fillCircle(a, b, 7)
      pointers.fillStyle(0xffdf72).fillEllipse(a, b, 3, 11).fillEllipse(a, b, 10, 3)
    }
    let start: Point = w
    for (const end of walkingPath()) {
      const n = Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / 12)
      for (let i = 1; i <= n; i++) {
        const x = start.x - west + ((end.x - start.x) * i) / n,
          y = start.y + ((end.y - start.y) * i) / n
        footsteps
          .fillStyle(0x583817, 0.65)
          .fillCircle(x, y, 2.5)
          .fillStyle(0xfff1ac)
          .fillCircle(x, y, 1.7)
      }
      start = end
    }
    const hx = w.x - west,
      hy = w.y
    footsteps.lineStyle(3, 0x493220, 0.75).strokeEllipse(hx, hy, 25, 8)
    footsteps.lineStyle(1.7, 0xffe9ab, 1).strokeEllipse(hx, hy, 25, 8)
    if (!nearby(w) && !w.panel) {
      const y = hy - 59 + Math.sin(phase) * 1.6
      pointers.fillStyle(0x493220).fillTriangle(hx - 8, y - 8, hx + 8, y - 8, hx, y + 2)
      pointers.fillStyle(0xffde70).fillTriangle(hx - 6, y - 7, hx + 6, y - 7, hx, y)
    }
    const mouse = scene.input.activePointer
    const pointer = camera.getWorldPoint(mouse.x, mouse.y)
    const gate = gateAt(pointer.x, pointer.y)
    if (gate && !w.panel) {
      const open = gateKeys(w) & gate.bit
      tag
        .setVisible(true)
        .setText(
          open
            ? 'Walk through · ' + gate.name
            : gate.id === 'tailor'
              ? 'Visit the tailor'
              : 'Visit the brewer',
        )
        .setPosition(west + gate.x, gate.y - 83)
      return
    }
    const place = destination(w, pointer.x, pointer.y, people) ?? nearby(w)
    const host = personAt(people, pointer.x, pointer.y)
    tag.setVisible(!!place && !w.panel)
    if (place && !w.panel) {
      const p = host ?? place.approach
      tag
        .setText(host ? 'Talk to ' + host.name : place.name)
        .setPosition(
          Math.max(west + 62, Math.min(west + 1472, p.x)),
          p.y < 127 ? p.y + 38 : p.y - 55,
        )
    }
  }
  return (w: World, reduced: boolean) => {
    if (!outdoors(w)) return
    redraw(w, reduced)
  }
}
