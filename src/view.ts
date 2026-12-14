import { createSound } from './game/sound'
import { atmosphere } from './game/atmosphere'
import { useSettings } from './game/settings'
import { plants } from './game/garden'
import { cast } from './game/characters'
import { destination } from './sim/map'
import { neighbors } from './game/neighbors'
import { awning } from './game/awning'
import { scenery } from './game/scenery'
import Phaser from 'phaser'

import {
  act,
  advance,
  boot,
  checkpoint,
  clock,
  current,
  held,
  inspect,
  mode,
  back,
  panel,
  ready,
  useHud,
  travel,
  stop,
} from './game/session'

function focus() {
  stop()
  if (document.hidden || !document.hasFocus()) void checkpoint()
  clock.pause('hidden', document.hidden)
  clock.pause('blur', !document.hasFocus())
}
function key(e: KeyboardEvent) {
  if (!useHud.getState().ready) return
  const k = e.key.toLowerCase()
  if (e.type === 'keyup') {
    held.delete(k)
    return
  }
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
  if (k === 'escape') {
    const state = useHud.getState().mode
    if (state === 'pause') mode('live')
    else if (state === 'live') back()
  } else if (
    e.target instanceof HTMLElement &&
    e.target.matches('select,input,textarea,[contenteditable]')
  )
    return
  else if (k === 'g' && !current().panel) panel('guide')
  else if (k === 'm' && !current().panel) act({ type: 'cross' })
  else if (k === 'e' && useHud.getState().mode === 'live')
    current().panel === 'inspect' ? back() : inspect()
  else if (useHud.getState().mode === 'live' && !current().panel) held.add(k)
}
const down = (a: string, b: string) => Number(held.has(a) || held.has(b))

class Lake extends Phaser.Scene {
  private lastDrawn?: ReturnType<typeof current>
  private drawBeds!: ReturnType<typeof plants>
  private drawNeighbors!: ReturnType<typeof neighbors>
  private drawAwning!: ReturnType<typeof awning>
  private drawMap!: ReturnType<typeof scenery>
  private drawWeather!: ReturnType<typeof atmosphere>
  private audio?: ReturnType<typeof createSound>
  private drawCast!: ReturnType<typeof cast>
  preload() {
    this.load.image('lake', '/art/courtyard.webp')
    this.load.spritesheet('cast', '/art/townspeople.webp', { frameWidth: 384, frameHeight: 512 })
    this.load.image('walk', '/art/walk.webp')
  }
  create() {
    if (!['lake', 'cast', 'walk'].every((id) => this.textures.exists(id))) {
      useHud.setState({ failed: true })
      return
    }
    this.cameras.main.setZoom(2).centerOn(480, 270)
    this.drawMap = scenery(this)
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
      this.game.canvas.style.cursor = destination(current(), pos.x, pos.y) ? 'pointer' : 'default'
    })
    focus()
    ready()
  }
  update() {
    if (!this.drawCast) return
    const settings = useSettings.getState()
    const n = clock.frame(performance.now(), settings.pace)

    const dx = down('d', 'arrowright') - down('a', 'arrowleft')
    const dy = down('s', 'arrowdown') - down('w', 'arrowup')
    if (n) advance(n, dx, dy)
    const live = useHud.getState().mode === 'live'
    this.audio?.update(current(), settings, live && !['intro', 'ask'].includes(current().panel))
    if (n || current() !== this.lastDrawn || !live) {
      this.drawMap(current())
      this.drawAwning(current())
      this.drawNeighbors(current())
      this.drawCast(current(), settings.reduced)
      this.drawWeather(current(), settings.reduced)
      this.drawBeds(current())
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
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', key)
  window.addEventListener('blur', focus)
  window.addEventListener('focus', focus)
  document.addEventListener('visibilitychange', focus)
  return () => {
    game.destroy(true)
    window.removeEventListener('keydown', key)
    window.removeEventListener('keyup', key)
    window.removeEventListener('blur', focus)
    window.removeEventListener('focus', focus)
    document.removeEventListener('visibilitychange', focus)
  }
}
