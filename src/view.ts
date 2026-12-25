import { lakeside } from './game/lakeside'
import { characterArt, wardrobe, outfit } from './square/characters/assets'
import { townScenery } from './game/village'
import { flatWildlife } from './game/wildlife'
import { outdoors, gateAt } from './sim/streets'
import { createSound } from './game/sound'
import { marketStreet } from './game/market'
import { atmosphere } from './game/atmosphere'
import { plants } from './game/garden'
import { cast } from './game/characters'
import { destination } from './sim/map'
import { neighbors } from './game/neighbors'
import { awning } from './game/awning'
import { scenery } from './game/scenery'
import Phaser from 'phaser'

import { boot, current, ready, useHud, travel } from './game/session'
import { bindInput, focus, updateGame } from './game/controls'

class Lake extends Phaser.Scene {
  private lastDrawn?: ReturnType<typeof current>
  private drawBeds!: ReturnType<typeof plants>
  private drawNeighbors!: ReturnType<typeof neighbors>
  private drawAwning!: ReturnType<typeof awning>
  private drawShore!: ReturnType<typeof lakeside>
  private drawTown!: ReturnType<typeof townScenery>
  private drawWildlife!: ReturnType<typeof flatWildlife>
  private drawMap!: ReturnType<typeof scenery>
  private drawMarket!: ReturnType<typeof marketStreet>
  private drawWeather!: ReturnType<typeof atmosphere>
  private audio?: ReturnType<typeof createSound>
  private drawCast!: ReturnType<typeof cast>
  preload() {
    this.load.image('lake', '/art/courtyard.webp')
    this.load.spritesheet('cast', characterArt('townspeople'), {
      frameWidth: 384,
      frameHeight: 512,
    })
    this.load.image('walk', characterArt('walk'))
    if (!wardrobe) {
      this.load.spritesheet('work-cast', characterArt('townspeople', outfit(true)), {
        frameWidth: 384,
        frameHeight: 512,
      })
      this.load.image('work-walk', characterArt('walk', outfit(true)))
    }
  }
  create() {
    if (!['lake', 'cast', 'walk'].every((id) => this.textures.exists(id))) {
      useHud.setState({ failed: true })
      return
    }
    this.cameras.main.setZoom(2).centerOn(480, 270)
    this.drawMap = scenery(this)
    this.drawShore = lakeside(this)
    this.drawTown = townScenery(this)
    this.drawWildlife = flatWildlife(this)
    this.drawMarket = marketStreet(this)
    this.drawAwning = awning(this)
    this.drawNeighbors = neighbors(this)
    this.drawCast = cast(this)
    this.drawBeds = plants(this)
    this.drawWeather = atmosphere(this)
    if (this.sound instanceof Phaser.Sound.WebAudioSoundManager) {
      this.audio = createSound(this.sound)
      this.events.once('shutdown', () => this.audio?.dispose())
    }
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const pos = this.cameras.main.getWorldPoint(p.x, p.y)
      travel(pos.x, pos.y)
    })
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const pos = this.cameras.main.getWorldPoint(p.x, p.y)
      this.game.canvas.style.cursor =
        destination(current(), pos.x, pos.y) || gateAt(pos.x, pos.y) ? 'pointer' : 'default'
    })
    focus()
    ready()
  }
  update() {
    if (!this.drawCast) return
    const { settings, n, live } = updateGame()
    this.audio?.update(current(), settings, live && !['intro', 'ask'].includes(current().panel))
    if (n || current() !== this.lastDrawn || !live) {
      const w = current()
      const outside = outdoors(w)
      if (!outside || !this.lastDrawn || !outdoors(this.lastDrawn)) {
        this.drawMap(current())
        this.drawMarket(current())
        this.drawAwning(current())
        this.drawNeighbors(current())
        this.drawBeds(w)
      }
      this.drawShore(w)
      this.drawCast(w, settings.reduced)
      this.drawWildlife(w, settings.reduced)
      if (outdoors(current())) this.drawTown(current(), settings.reduced)
      else this.drawWeather(current(), settings.reduced)
      this.lastDrawn = current()
    }
  }
}
export function start() {
  void boot()
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'world',
    width: 1920,
    height: 1080,
    scene: Lake,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  })
  const unbind = bindInput()
  return () => {
    game.destroy(true)
    unbind()
  }
}
