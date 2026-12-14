import { afterEach, expect, test, vi } from 'vitest'
import { createSound, sampleRate } from '../src/game/sound'
import type { Track } from '../src/game/score'
import { begun } from './play'

class Renderer {
  static workers: Renderer[] = []
  requested: Track[] = []
  terminate = vi.fn()
  onmessage?: (event: { data: { name: Track; samples: Float32Array } }) => void
  onerror?: (event: { preventDefault: () => void }) => void
  constructor() {
    Renderer.workers.push(this)
  }
  postMessage(name: Track) {
    this.requested.push(name)
  }
  reply(name: Track) {
    this.onmessage?.({ data: { name, samples: new Float32Array(sampleRate) } })
  }
}
const settings = { music: 24, ambience: 55, reduced: false, pace: 1 } as const
function graph() {
  const events = { addEventListener: vi.fn(), removeEventListener: vi.fn() }
  vi.stubGlobal('document', { ...events, hidden: false, hasFocus: () => true })
  vi.stubGlobal('window', events)
  vi.stubGlobal('Worker', Renderer)
  const starts: number[] = []
  const context = {
    state: 'running',
    currentTime: 0,
    createGain: () => ({
      gain: { value: 0, setTargetAtTime: vi.fn() },
      connect: vi.fn(),
      disconnect: vi.fn(),
    }),
    createBuffer: (_: number, size: number) => ({
      size,
      getChannelData: () => new Float32Array(size),
    }),
    createBufferSource: () => ({
      buffer: { size: 0 },
      connect: vi.fn(),
      disconnect: vi.fn(),
      stop: vi.fn(),
      start() {
        starts.push(this.buffer.size)
      },
    }),
  }
  const audio = createSound({ context } as unknown as Parameters<typeof createSound>[0])
  return { audio, starts }
}
afterEach(() => {
  vi.unstubAllGlobals()
  Renderer.workers = []
})
test('long loops render off the game thread once, and a late reply cannot override pause or mute', () => {
  const { audio, starts } = graph(),
    w = begun()
  audio.update(w, settings, false)
  audio.update(w, { ...settings, music: 0, ambience: 0 }, true)
  expect(Renderer.workers).toHaveLength(0)
  audio.update(w, settings, true)
  audio.update(w, settings, true)
  const renderer = Renderer.workers[0]
  expect(renderer?.requested).toEqual(['kitchen', 'water', 'music'])
  expect(starts).toEqual([])
  audio.update(w, settings, false)
  renderer.reply('kitchen')
  renderer.reply('water')
  renderer.reply('music')
  audio.update(w, settings, false)
  expect(starts).toEqual([])
  audio.update(w, { ...settings, music: 0 }, true)
  expect(starts).toEqual([sampleRate, sampleRate])
  audio.update(w, settings, true)
  audio.update(w, settings, true)
  expect(starts).toEqual([sampleRate, sampleRate, sampleRate])
  audio.dispose()
  expect(renderer.terminate).toHaveBeenCalledTimes(1)
})
test('a blocked audio worker falls back to local samples, and shutdown releases pending work', () => {
  const { audio, starts } = graph(),
    w = begun()
  const quiet = { ...settings, music: 0 }
  audio.update(w, quiet, true)
  const worker = Renderer.workers[0]
  expect(worker?.requested).toEqual(['kitchen', 'water'])
  worker.onerror!({ preventDefault: vi.fn() })
  audio.update(w, quiet, true)
  expect(starts).toEqual([13 * sampleRate, 17 * sampleRate])
  audio.dispose()
  expect(worker.terminate).toHaveBeenCalledTimes(1)
  const next = graph()
  next.audio.update(w, quiet, true)
  const pending = Renderer.workers.at(-1)!
  next.audio.dispose()
  expect(pending.terminate).toHaveBeenCalledTimes(1)
  pending.reply('kitchen')
  expect(next.starts).toEqual([])
})
