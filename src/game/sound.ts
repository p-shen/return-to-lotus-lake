import { calendar } from '../sim/calendar'
import { minute } from '../content'
import type Phaser from 'phaser'
import type { World } from '../sim/model'
import type { Settings } from './settings'
import { makeTrack, sampleRate, type Track } from './score'
export { makeTrack, sampleRate } from './score'

export function soundscape(w: World, settings: Settings, audible: boolean) {
  if (!audible) return { music: 0, water: 0, kitchen: 0, signal: 0, eaves: 0, dusk: 0 }
  const meal = ['supper', 'stool', 'meal', 'linger', 'table', 'family'].includes(w.panel)
  const lake = meal ? 0.35 : Math.min(1, Math.max(0, (w.x - 330) / 400 + (290 - w.y) / 420))
  const ambience = settings.ambience / 100
  const { rain, snow, season } = calendar(w)
  const evening = Math.min(1, Math.max(0, (w.tick / minute - 660) / 75))
  const warm = season === 'spring' || season === 'summer'
  return {
    music: settings.music / 100,
    water: (0.17 + 0.7 * lake) * ambience * (rain || snow ? 0.47 : 1),
    eaves: rain ? (0.68 + 0.23 * (1 - lake)) * ambience : 0,
    dusk: warm && !rain ? evening * (0.32 + 0.56 * lake) * ambience : 0,
    kitchen: (1 - 0.94 * lake) * ambience,
    signal: ambience * 0.72,
  }
}

export function lastCue(prior: World | undefined, w: World) {
  if (!prior || w.day !== prior.day || w.tick < prior.tick) return null
  if (
    w.ledger.length > prior.ledger.length &&
    w.ledger.slice(prior.ledger.length).some((e) => e.kind === 'sale')
  )
    return 'bell'
  if (prior.town?.craft.jobs.some((j) => j.ready <= w.tick)) return 'workshop'
  if (prior.jobs.length && w.jobs.length < prior.jobs.length) return 'lid'
  return null
}

type Mix = ReturnType<typeof soundscape>
export function createSound(manager: Phaser.Sound.WebAudioSoundManager) {
  const ctx = manager.context
  const loops = new Map<Track, AudioBufferSourceNode>()
  const buffers = new Map<Track, AudioBuffer>()
  const bus = () => {
    const n = ctx.createGain()
    n.gain.value = 0
    n.connect(manager.destination)
    return n
  }
  const buses = {
    kitchen: bus(),
    water: bus(),
    music: bus(),
    eaves: bus(),
    dusk: bus(),
    signal: bus(),
  }
  const pending = new Set<Track>()
  let worker: Worker | undefined
  let fallback = false
  function releaseWorker() {
    worker?.terminate()
    worker = undefined
    pending.clear()
  }
  function cache(name: Track, samples: Float32Array) {
    const buffer = ctx.createBuffer(1, samples.length, sampleRate)
    buffer.getChannelData(0).set(samples)
    buffers.set(name, buffer)
  }
  function renderLoop(name: Track) {
    if (pending.has(name)) return
    try {
      if (!worker) {
        worker = new Worker(new URL('./score.worker.ts', import.meta.url), { type: 'module' })
        worker.onmessage = ({ data }: MessageEvent<{ name: Track; samples: Float32Array }>) => {
          if (!pending.delete(data.name)) return
          cache(data.name, data.samples)
          // Playback waits for the next active update. A scene may now be paused.
          if (!pending.size) releaseWorker()
        }
        worker.onerror = (e) => {
          e.preventDefault()
          releaseWorker()
          fallback = true
        }
      }
      pending.add(name)
      worker.postMessage(name)
    } catch {
      // Some hosts disallow workers. Keep audio available on the next frame.
      releaseWorker()
      fallback = true
    }
  }
  function play(name: Track, dest: GainNode, loop = false) {
    if (!buffers.has(name)) {
      if (loop && !fallback) return renderLoop(name)
      cache(name, makeTrack(name))
    }
    const source = ctx.createBufferSource()
    source.buffer = buffers.get(name)!
    source.connect(dest)
    source.loop = loop
    if (loop) loops.set(name, source)
    else source.onended = () => source.disconnect()
    source.start()
  }
  let mix: Mix | undefined
  let previous: World | undefined
  const mute = () => {
    if (document.hidden || !document.hasFocus()) {
      for (const bus of Object.values(buses)) {
        bus.gain.cancelScheduledValues(ctx.currentTime)
        bus.gain.setValueAtTime(0, ctx.currentTime)
      }
      mix = undefined
    }
  }
  window.addEventListener('blur', mute)
  document.addEventListener('visibilitychange', mute)
  return {
    update(w: World, settings: Settings, live: boolean) {
      const active = live && !document.hidden && document.hasFocus() && ctx.state === 'running'
      const cue = live ? lastCue(previous, w) : null
      previous = w
      if (!active && !mix) return
      const levels = soundscape(w, settings, active)
      for (const name of ['kitchen', 'water', 'music', 'eaves', 'dusk'] as const) {
        if (levels[name] && !loops.has(name)) play(name, buses[name], true)
      }
      for (const key of Object.keys(buses) as (keyof Mix)[]) {
        if (mix?.[key] !== levels[key])
          buses[key].gain.setTargetAtTime(levels[key], ctx.currentTime, active ? 0.21 : 0.02)
      }
      mix = levels
      if (active && cue && levels.signal) play(cue, buses.signal)
    },
    dispose() {
      releaseWorker()
      window.removeEventListener('blur', mute)
      document.removeEventListener('visibilitychange', mute)
      for (const source of loops.values()) {
        source.stop()
        source.disconnect()
      }
      for (const n of Object.values(buses)) n.disconnect()
      buffers.clear()
    },
  }
}
