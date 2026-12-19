import { isStop, outdoors, surfaceAt, doorstep, type Address } from '../sim/streets'
import { shopOpen } from '../sim/townLife'
import { boatSite, boatEnd } from '../sim/map'
import { calendar } from '../sim/calendar'
import { minute } from '../content'
import type { World } from '../sim/model'
import type { Settings } from './settings'
import { makeTrack, sampleRate, type Track } from './score'
export { makeTrack, sampleRate } from './score'

export function footsteps() {
  let before: World | undefined,
    distance = 0
  return (w: World, active: boolean) => {
    const prior = before
    before = active && !w.panel && !w.town?.courts.ride ? w : undefined
    const room = w.town?.room,
      last = prior?.town?.room
    if (
      !before ||
      !prior ||
      prior.day !== w.day ||
      last?.site !== room?.site ||
      w.tick < prior.tick
    ) {
      distance = 0
      return null
    }
    const stride = room ? 1.14 : outdoors(w) ? 32 : 45
    const delta =
      room && last
        ? Math.hypot(room.x - last.x, room.z - last.z)
        : Math.hypot(w.x - prior.x, w.y - prior.y)
    if (delta > stride) {
      distance = 0
      return null
    }
    distance += delta
    if (distance < stride) return null
    distance -= stride
    if (room) return 'wood'
    const { snow, rain } = calendar(w)
    if (snow) return 'snow'
    const surface = surfaceAt(w)
    return rain && surface !== 'wood' ? 'puddle' : surface
  }
}

export function soundscape(w: World, settings: Settings, audible: boolean) {
  if (!audible)
    return {
      music: 0,
      water: 0,
      kitchen: 0,
      signal: 0,
      eaves: 0,
      dusk: 0,
      canopy: 0,
      benchTools: 0,
    }
  const room = w.town?.room
  const near = (id: Address, radius = 175) => {
    if (room) return room.site === id ? 1 : 0
    const p = doorstep(id)
    return Math.max(0, 1 - Math.hypot(w.x - p.x, w.y - p.y) / radius)
  }
  const meal = ['supper', 'stool', 'meal', 'linger', 'table', 'family'].includes(w.panel)
  const lake = meal
    ? 0.35
    : outdoors(w)
      ? Math.max(0, 1 - Math.abs(w.y - 697) / 238)
      : Math.min(1, Math.max(0, (w.x - 330) / 400 + (290 - w.y) / 420))
  const ambience = settings.ambience / 100
  const { rain, snow, season } = calendar(w)
  const evening = Math.min(1, Math.max(0, (w.tick / minute - 660) / 75))
  const warm = season === 'spring' || season === 'summer'
  const shelter = room ? 0.14 : 1
  const tools = shopOpen(w, 'joinery')
    ? Math.max(near('joinery', 134), near('bamboo', 95) * 0.53, near('kiln', 90) * 0.3)
    : 0
  const birds =
    rain || snow
      ? 0
      : Math.max(
          near('camphor', 261),
          near('allotment', 214),
          near('pavilion', 329),
          near('garden', 191),
        )
  const cups = outdoors(w)
    ? Math.max(
        near('counter'),
        near('terrace'),
        near('noodleHouse'),
        near('roastery'),
        near('teaIsle'),
        near('cottage'),
      )
    : 1 - 0.94 * lake
  return {
    music: settings.music / 100,
    water: (0.17 + 0.7 * lake) * ambience * (rain || snow ? 0.47 : 1) * shelter,
    eaves: rain ? (0.68 + 0.23 * (1 - lake)) * ambience * (room ? 0.64 : 1) : 0,
    dusk: warm && !rain ? evening * (0.32 + 0.56 * lake) * ambience * shelter : 0,
    kitchen: cups * ambience,
    canopy: birds * ambience * (1 - evening) * (warm ? 0.95 : 0.54),
    benchTools: tools * ambience * (room ? 0.81 : 0.51),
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
  if (
    isStop(w.panel) &&
    w.town?.memories[w.panel]?.day === w.day &&
    prior.town?.memories[w.panel]?.day !== w.day
  ) {
    if (w.panel === 'pavilion') return 'brass'
    if (w.panel === 'hill') return 'echo'
    if (w.panel === 'teaIsle' || w.panel === 'cottage') return 'lid'
    return 'knock'
  }
  if (w.town?.courts.ride && !prior.town?.courts.ride) return 'brass'
  if (prior.town?.courts.ride && !w.town?.courts.ride) return 'echo'
  if (w.town?.courts !== prior.town?.courts && w.town && prior.town) {
    if (w.panel === 'gallery') return 'lid'
    if (w.panel === 'screen') return 'echo'
    if (w.panel === 'tailor' || w.panel === 'brewer') return 'knock'
  }
  const signal = w.town?.lane.call
  if (
    signal &&
    w.tick < boatEnd &&
    w.panel === boatSite(w) &&
    (prior.panel !== w.panel || prior.town?.lane.call?.day !== signal.day)
  )
    return signal.choice === 0 ? 'knock' : 'call'
  const scene = w.town?.tales.active
  if (scene && scene.page !== prior.town?.tales.active?.page) {
    const { arc, beat, page, detail } = scene
    if (arc === 'gate' && !beat && !page) return 'knock'
    if (arc === 'bowl' && beat === 1 && page) return 'lid'
    if (arc === 'ferry' && beat === 5 && page >= 3 && page <= 14) return 'brass'
    if (arc === 'film') {
      if (beat === 1 && page === 2 && detail === 1) return 'call'
      if (beat === 3 && page === 1) return 'call'
      if (beat === 3 && page === 2 && detail === 2) return 'echo'
      if (beat === 4 && page === 2)
        return w.town?.tales.film.ending === 1 ? 'call' : detail > 3 ? 'knock' : 'echo'
    }
  }
  if (prior.town?.craft.jobs.some((j) => j.ready <= w.tick)) return 'workshop'
  if (prior.jobs.length && w.jobs.length < prior.jobs.length) return 'lid'
  return null
}

type Mix = ReturnType<typeof soundscape>
export function createSound(manager: { context: AudioContext; destination: AudioNode }) {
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
    canopy: bus(),
    benchTools: bus(),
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
  const walking = footsteps()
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
      const step = walking(w, active && !!levels.signal)
      if (step) play(step, buses.signal)
      for (const name of [
        'kitchen',
        'water',
        'music',
        'eaves',
        'dusk',
        'canopy',
        'benchTools',
      ] as const) {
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
