import type Phaser from 'phaser'
import { calendar, seasonNames } from '../sim/calendar'
import { outdoors } from '../sim/streets'
import { atMarket, inTown, marketPlaces, townPlaces } from '../sim/map'
import type { World } from '../sim/model'

// A street plan shares the Tiled destinations. The lane is playable immediately,
// even when a slow connection can't supply the illustration.
function streetPlan(scene: Phaser.Scene, market = false) {
  const x = market ? 1920 : 960
  const paper = scene.add.graphics().setDepth(-4)
  paper.fillStyle(0xffefc8).fillRect(x, 0, 960, 540)
  paper.fillStyle(0x72ab9f).fillRect(x, market ? 420 : 357, 960, 183)
  const labels = (market ? marketPlaces : townPlaces).map(({ name, x, y, width, height }) => {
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
  const yard = scene.add.image(480, 270, 'lake').setDisplaySize(960, 540).setDepth(-2)
  let bazaar: Phaser.GameObjects.Image | undefined
  let clearMarket: (() => void) | undefined
  let lane: Phaser.GameObjects.Image | undefined
  let removePlan: (() => void) | undefined
  const requested = new Set<string>()
  let current = ''
  let street = false
  let label = ''
  const canvas = scene.game.canvas
  canvas.setAttribute('role', 'img')
  function request(key: string) {
    if (requested.has(key) || scene.textures.exists(key)) return
    requested.add(key)
    scene.load.image(key, '/art/' + key + '.webp')
    scene.load.start()
  }

  function display(id: string) {
    if (current !== id) return
    canvas.setAttribute('aria-label', label)
    if (id === 'market') {
      if (!bazaar) bazaar = scene.add.image(2400, 270, id).setDisplaySize(960, 540).setDepth(-2)
      clearMarket?.()
      clearMarket = undefined
    } else if (!street) yard.setTexture(id).setDisplaySize(960, 540)
    else if (lane) lane.setTexture(id).setDisplaySize(960, 540)
    else {
      lane = scene.add.image(1440, 270, id).setDisplaySize(960, 540).setDepth(-2)
      removePlan?.()
      removePlan = undefined
    }
  }

  scene.load.maxRetries = 0
  scene.load.on('filecomplete', display)
  scene.events.once('shutdown', () => scene.load.off('filecomplete', display))
  return (w: World) => {
    if (outdoors(w)) {
      current = 'outdoors'
      return
    }
    if (current === 'outdoors') scene.cameras.main.setZoom(2)
    const { season } = calendar(w)
    street = inTown(w)
    const area = street ? 'canal' : 'courtyard'
    const market = atMarket(w)
    const key = market
      ? 'market'
      : season === 'summer'
        ? street
          ? 'canal'
          : 'lake'
        : area + '-' + season
    // Warm the first crossing while reading the invitation. A new game still
    // downloads only the courtyard, and no later season loads ahead of time.
    if (!w.town && w.story.meal && w.panel === 'home') request('canal')
    if (key === current) return
    current = key
    label =
      seasonNames[season] +
      (market ? ' · Market lane' : street ? ' · Canal lane' : ' · Breakfast courtyard')
    scene.cameras.main.centerOn(market ? 2400 : street ? 1440 : 480, 270)
    if (scene.textures.exists(key)) {
      display(key)
      return
    }
    if (market) {
      if (!clearMarket) clearMarket = streetPlan(scene, true)
      canvas.setAttribute('aria-label', 'Market lane street plan')
      request(key)
      return
    }
    if (street && !lane && !removePlan) removePlan = streetPlan(scene)
    canvas.setAttribute(
      'aria-label',
      street ? (lane ? 'Canal lane' : 'Canal street plan') : 'Breakfast courtyard',
    )
    request(key)
  }
}
