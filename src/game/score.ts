// Original courtyard sketch. Generate once at load in mono, using deterministic
// filtered noise, damped strings, ceramic partials and spaced calls over the water.
export const sampleRate = 22050
export type Track = 'music' | 'kitchen' | 'water' | 'lid' | 'bell'
const tau = Math.PI * 2
const length = { music: 48, kitchen: 13, water: 17, lid: 0.68, bell: 1.5 }

export function makeTrack(track: Track) {
  const seconds = length[track]
  const out = new Float32Array(seconds * sampleRate)
  const tone = (
    start: number,
    hz: number,
    amp: number,
    decay: number,
    bend = 0,
    attack = 0.008,
  ) => {
    const at = Math.round(start * sampleRate)
    const end = Math.min(out.length, at + Math.ceil(decay * 6 * sampleRate))
    for (let i = at; i < end; i++) {
      const t = (i - at) / sampleRate
      const envelope = Math.min(1, t / attack) * Math.exp(-t / decay)
      out[i] += amp * envelope * Math.sin(tau * (hz + t * bend) * t)
    }
  }
  if (track === 'music') {
    // Four eight-bar phrases at 80 bpm, with space between the responses.
    const tune = [
      [0, 2, 4, 7, 4, null, 2, null, 0, null, -3, 0, 2, null, null, null],
      [4, 7, 9, null, 7, 4, 2, null, 4, null, 2, 0, -3, null, null, null],
      [0, null, 4, 7, 9, null, 12, 9, 7, null, 4, 2, 4, null, null, null],
      [7, 4, 2, null, 4, 2, 0, null, -3, 0, 2, null, 0, null, null, null],
    ]
    const root = 293.665
    for (let part = 0; part < 4; part++) {
      const base = part * 12
      tune[part].forEach((note, i) => {
        if (note === null) return
        const at = base + 0.24 + i * 0.75 + Math.sin(i * 2) * 0.02
        const hz = root * 2 ** (note / 12)
        const amp = 0.13 + (i % 4 === 0 ? 0.045 : 0)
        tone(at, hz, amp, 0.54)
        tone(at + 0.005, hz * 2.003, amp * 0.46, 0.19)
        tone(at + 0.012, hz * 3.005, amp * 0.12, 0.09)
        tone(at + 0.22, hz * 0.998, amp * 0.15, 0.64)
      })
      for (let i = 0; i < 4; i++) {
        const bass = root * 0.5 * 2 ** ([0, -3, -5, 0][(part + i) % 4] / 12)
        tone(base + 3 * i, bass, 0.075, 1.1, 0, 0.17)
        tone(base + 3 * i + 0.38, bass * 1.5, 0.043, 0.96, 0, 0.18)
      }
    }
  } else if (track === 'water' || track === 'kitchen') {
    const lake = track === 'water'
    let seed = 74383,
      low = 0,
      high = 0
    for (let i = 0; i < out.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const x = seed / 2147483648 - 1
      const t = i / sampleRate
      low += (x - low) * (lake ? 0.026 : 0.089)
      high += (x - high) * (lake ? 0.17 : 0.49)
      const swell = 0.62 + 0.22 * Math.sin(t * 1.8) + 0.16 * Math.sin(3.3 * t)
      out[i] = (low * (lake ? 0.47 : 0.09) + (high - low) * 0.057) * swell
    }
    if (lake) {
      for (const at of [1.03, 1.29, 6.7, 11.5, 11.72, 12.03]) {
        tone(at, 1070 + 92 * Math.sin(at), 0.025, 0.085, 775, 0.04)
        tone(at + 0.13, 1400, 0.015, 0.09, -500, 0.03)
      }
      for (let i = 0; i < 17; i++) tone(1 + i * 0.9, 260 + 40 * Math.sin(i * 7), 0.037, 0.035, 750)
    } else {
      for (const at of [0.5, 0.75, 5, 8.44, 8.75, 11.87]) {
        tone(at, 954 + 38 * Math.sin(at), 0.076, 0.065)
        tone(at, 2170, 0.035, 0.05)
        tone(at + 0.01, 307, 0.085, 0.04)
      }
    }
  } else if (track === 'bell') {
    tone(0, 880, 0.18, 0.32)
    tone(0, 1764, 0.047, 0.14)
    tone(0.104, 1318.5, 0.116, 0.37)
  } else {
    tone(0, 330, 0.24, 0.12, -70)
    tone(0.039, 490, 0.11, 0.15)
    tone(0.105, 1152, 0.034, 0.09)
  }
  const fade = Math.ceil(sampleRate * (seconds > 3 ? 0.18 : 0.014))
  for (let i = 0; i < fade; i++) {
    out[i] *= i / fade
    out[out.length - i - 1] *= i / fade
  }
  return out
}
