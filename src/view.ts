import Phaser from 'phaser'
import { courtyard } from './art'
import {
  advance,
  boot,
  checkpoint,
  clock,
  current,
  held,
  inspect,
  mode,
  panel,
  ready,
  useHud,
} from './game/session'

function focus() {
  held.clear()
  if (document.hidden || !document.hasFocus()) void checkpoint()
  clock.pause('hidden', document.hidden)
  clock.pause('blur', !document.hasFocus())
}
function key(e: KeyboardEvent) {
  const k = e.key.toLowerCase()
  if (e.type === 'keyup') {
    held.delete(k)
    return
  }
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
  if (k === 'escape') {
    const state = useHud.getState().mode
    if (state === 'pause') mode('live')
    else if (state === 'live') {
      if (current().panel) panel('')
      else mode('pause')
    }
  } else if (k === 'e') current().panel === 'inspect' ? panel('') : inspect()
  else if (useHud.getState().mode === 'live' && !current().panel) held.add(k)
}
const down = (a: string, b: string) => Number(held.has(a) || held.has(b))

class Lake extends Phaser.Scene {
  private hero!: Phaser.GameObjects.Container
  preload() {
    this.load.svg('lake', 'data:image/svg+xml;base64,' + btoa(courtyard()))
  }
  create() {
    this.add.image(480, 270, 'lake').setDisplaySize(960, 540)
    const oval = (x: number, y: number, w: number, h: number, c: number) =>
      this.add.ellipse(x, y, w, h, c)
    this.hero = this.add.container(current().x, current().y, [
      oval(0, 0, 33, 10, 0x695533).setAlpha(0.45),
      oval(-6, -4, 10, 10, 0x352f2c),
      oval(6, -4, 10, 10, 0x352f2c),
      oval(0, -16, 26, 26, 0x285865),
      this.add.rectangle(0, -15, 16, 17, 0xffe7ae),
      oval(0, -34, 32, 32, 0x34282a),
      oval(0, -31, 26, 23, 0xf6bd88),
      oval(-5, -32, 3, 4, 0x34282a),
      oval(5, -32, 3, 4, 0x34282a),
      oval(-6, -43, 22, 12, 0x34282a),
      oval(7, -43, 13, 11, 0x34282a),
    ])
    focus()
    if (this.textures.exists('lake')) ready()
  }
  update() {
    const n = clock.frame(performance.now())

    const dx = down('d', 'arrowright') - down('a', 'arrowleft')
    const dy = down('s', 'arrowdown') - down('w', 'arrowup')
    if (n) advance(n, dx, dy)
    this.hero.setPosition(current().x, current().y)
  }
}
export function start() {
  void boot()
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent: 'world',
    width: 960,
    height: 540,
    scene: Lake,
    audio: { noAudio: true },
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
