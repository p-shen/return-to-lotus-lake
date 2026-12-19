import { characterArt } from '../square/characters/assets'
import type Phaser from 'phaser'
import { lanterns } from '../content'
import { calendar } from '../sim/calendar'
import { marketHosts, hostPoint, atMarket, inTown } from '../sim/map'
import type { World } from '../sim/model'

const colours = { summer: 0xe0502f, autumn: 0xec922b, winter: 0xab3034, spring: 0xe27a92 }

export function marketStreet(scene: Phaser.Scene) {
  const flags = scene.add.graphics().setDepth(499)
  let boat: Phaser.GameObjects.Container | undefined
  function launch() {
    const hull = scene.add.image(0, 0, 'market-boat').setDisplaySize(242, 81)
    const shadow = scene.add.ellipse(0, 22, 211, 18, 0x1c5247, 0.48)
    boat = scene.add.container(2270, 450, [shadow, hull]).setDepth(334)
    boat.setVisible(!!latest.town && hostPoint(latest, marketHosts[3])?.id === 'quay')
  }
  let loading = false,
    latest: World,
    previous = ''
  let draw: ((w: World) => void) | undefined
  function create() {
    const tex = scene.textures.get('shopkeepers')
    // The second row is used by hosts around the square.
    for (let i = 0; i < 8; i++) tex.add(i, 0, (i % 4) * 384, Math.floor(i / 4) * 512, 384, 512)
    const crew = marketHosts.map((h) => {
      const i = h.frame
      const foot = scene.add.ellipse(0, 0, 36, 8, 0x361f13, 0.3)
      const person = scene.add
        .image(0, 0, 'shopkeepers', i)
        .setOrigin(0.5, 1)
        .setScale(81 / 512)
      person.setFlipX(i >= 2)
      const actor = scene.add.container(0, 0, [foot, person])
      return (w: World) => {
        const p = hostPoint(w, h)
        actor.setVisible(!!w.town && !!p)
        if (p) actor.setPosition(p.x, p.y).setDepth(p.y)
      }
    })
    draw = (w) => {
      crew.forEach((update) => update(w))
      boat?.setVisible(!!w.town && hostPoint(w, marketHosts[3])?.id === 'quay')
    }
    draw(latest)
  }
  return (w: World) => {
    latest = w
    draw?.(w)
    if (w.town && !loading) {
      loading = true
      if (scene.textures.exists('market-boat')) launch()
      else {
        scene.load.once('filecomplete-image-market-boat', launch)
        scene.load.image('market-boat', '/art/market-boat.webp')
      }
      if (scene.textures.exists('shopkeepers')) create()
      else {
        scene.load.once('filecomplete-image-shopkeepers', create)
        scene.load.image('shopkeepers', characterArt('shopkeepers'))
      }
      scene.load.start()
    }
    const { season, festival } = calendar(w)
    const choice = w.town?.lane.visits.joinery?.choice
    const offset = atMarket(w) ? 1920 : inTown(w) ? 960 : 0
    const lit = w.tick >= lanterns
    const key = [offset, season, festival, choice, !!w.town, lit].join('/')
    if (previous === key) return
    previous = key
    flags
      .clear()
      .setPosition(offset, 0)
      .setDepth(lit ? 507 : 499)
    if (!w.town || (!festival && choice === undefined)) return
    const c = choice === 1 ? 0x256976 : colours[season]
    const garland = (start: number, width: number, y: number, n: number) => {
      const drop = (i: number) => y + 26 * Math.sin((i * Math.PI) / n)
      for (let i = 1; i <= n; i++) {
        const x = start + (width * i) / n,
          top = drop(i)
        flags.lineStyle(2, 0x4a2f1c).lineBetween(x - width / n, drop(i - 1), x, top)
        if (i === n) continue
        flags.lineStyle(1.6, 0x4b2f22).lineBetween(x, top, x, top + 8)
        if (!festival && i % 2 === 0) {
          flags.fillStyle(0xffdf95).fillTriangle(x - 7, top, x + 7, top, x, top + 16)
          continue
        }
        if (lit)
          for (let r = 34; r >= 14; r -= 5)
            flags.fillStyle(0xffac40, 0.065).fillCircle(x, top + 20, r)
        flags.fillStyle(0x663922).fillRoundedRect(x - 6, top + 6, 12, 28, 2)
        flags.fillStyle(c).fillEllipse(x, top + 20, 24, 24)
        flags
          .lineStyle(1.2, 0xffcf79)
          .strokeEllipse(x, top + 20, 24, 24)
          .strokeEllipse(x, top + 20, 13, 24)
        flags.fillStyle(0xffcd64).fillRect(x - 2, top + 34, 4, 9)
        flags.fillStyle(0xffecb7, 0.75).fillEllipse(x - 3, top + 18, 3, 10)
      }
    }
    if (offset === 1920 || festival) garland(0, 960, 20, festival ? 18 : 14)
    else if (offset === 0) garland(108, 264, 130, 6)
    else garland(38, 327, 76, 7)
  }
}
