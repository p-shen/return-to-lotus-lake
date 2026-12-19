// Original courtyard sketch. Generate once at load in mono, using deterministic
// filtered noise, damped strings, ceramic partials and spaced calls over the water.
export const sampleRate = 22050
export type Track = keyof typeof length
const tau = Math.PI * 2
const length = {
  music: 48,
  kitchen: 13,
  water: 17,
  lid: 0.68,
  call: 0.42,
  echo: 1.16,
  brass: 0.28,
  knock: 0.5,
  bell: 1.5,
  eaves: 19,
  dusk: 23,
  workshop: 1.24,
  canopy: 29,
  benchTools: 19,
  stone: 0.225,
  wood: 0.295,
  grass: 0.28,
  puddle: 0.32,
  snow: 0.3,
}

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
  } else if (track === 'canopy') {
    // A gust catches the leaves, with pairs of calls well apart.
    let seed = 181,
      air = 0
    for (let i = 0; i < out.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const t = i / sampleRate
      air += (seed / 2147483648 - 1 - air) * 0.28
      out[i] = air * (0.031 + 0.012 * Math.sin(t * 1.1) + 0.009 * Math.sin(t * 2.87))
    }
    for (const at of [1.18, 1.43, 3.2, 7.9, 12.4, 13.66, 18.11, 21.5, 21.77, 26.09]) {
      const pitch = 1892 + 381 * Math.cos(1.42 * at)
      tone(at, pitch, 0.053, 0.062, 1700, 0.027)
      tone(at + 0.112, pitch + 401, 0.043, 0.049, -1485, 0.017)
    }
  } else if (track === 'benchTools') {
    // A mallet rebounds softly, then a plane skims along the grain.
    for (const at of [0.8, 1.12, 1.64, 4.9, 5.48, 9.43, 9.78, 11.27, 15.9, 16.38]) {
      tone(at, 211 + 27 * Math.sin(at), 0.177, 0.059, -156, 0.003)
      tone(at, 738, 0.094, 0.033, -82, 0.002)
      tone(at + 0.108, 384, 0.042, 0.04, -62)
    }
    let seed = 10013
    for (const at of [2.8, 3.38, 7.63, 13.04, 13.51, 17.6]) {
      let low = 0
      for (let i = 0; i < sampleRate * 0.375; i++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
        low += (seed / 2147483648 - 1 - low) * 0.34
        out[Math.round(at * sampleRate) + i] =
          0.129 * low * Math.sin((Math.PI * i) / (sampleRate * 0.375))
      }
    }
  } else if (
    track === 'grass' ||
    track === 'wood' ||
    track === 'stone' ||
    track === 'puddle' ||
    track === 'snow'
  ) {
    // Heel and toe make two short contacts. Longer friction on soft ground,
    // a hollow resonance on the planks and a lighter tap on stone.
    const soft = track === 'grass' || track === 'snow'
    const wet = track === 'puddle'
    const rate = track === 'snow' ? 0.15 : soft ? 0.68 : wet ? 0.43 : 0.29
    let seed = 617,
      friction = 0
    for (let i = 0; i < out.length; i++) {
      const t = i / sampleRate
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      friction += (seed / 2147483648 - 1 - friction) * rate
      const pulse = (at: number, width: number) => Math.exp(-(((t - at) / width) ** 2))
      out[i] =
        (soft ? 0.098 : wet ? 0.16 : 0.074) *
        friction *
        (pulse(0.032, 0.017) + pulse(0.086, soft ? 0.065 : 0.037))
    }
    tone(0.016, track === 'wood' ? 158 : 112, soft ? 0.054 : 0.117, 0.045, -162, 0.004)
    if (track === 'wood') tone(0.022, 399, 0.074, 0.057, -127, 0.004)
    if (track === 'stone') tone(0.02, 685, 0.064, 0.019, -308, 0.002)
    if (wet)
      for (const at of [0.027, 0.071, 0.104]) tone(at, 579 + at * 5712, 0.047, 0.02, 4508, 0.005)
  } else if (track === 'eaves') {
    // The roof takes most of the rain. A few drops land in the jars underneath.
    let seed = 918351
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    let under = 0,
      tiles = 0
    for (let i = 0; i < out.length; i++) {
      const x = random() * 2 - 1
      under += 0.043 * (x - under)
      tiles += 0.46 * (x - tiles)
      const t = i / sampleRate
      out[i] =
        (0.21 * under + 0.064 * (tiles - under)) *
        (0.72 + 0.18 * Math.sin(0.54 * t) + 0.07 * Math.cos(1.7 * t))
    }
    for (let i = 0; i < 124; i++) {
      const t = random() * seconds,
        f = 760 + random() * 930
      const v = 0.02 + 0.047 * random()
      tone(t, f, v, 0.014, f * 0.7, 0.002)
      tone(t + 0.006, f * 0.57, v * 0.38, 0.032, f * 0.22, 0.0015)
    }
  } else if (track === 'dusk') {
    // Pulses at the water's edge and a more distant reply, with long gaps.
    for (const at of [0.36, 1.19, 4.5, 5.7, 9.44, 12.95, 15.94, 16.72, 20.73]) {
      const f = 460 + 35 * Math.sin(at)
      for (let pulse = 0; pulse < 8; pulse++) {
        const amp = 0.079 * Math.sin((Math.PI * (pulse + 1)) / 9)
        const t = at + pulse * 0.032
        tone(t, f, amp, 0.016, -500, 0.004)
        tone(t, f * 2.08, amp * 0.47, 0.012, -770, 0.004)
      }
    }
    for (const at of [2.6, 3.05, 7.4, 10.6, 11.17, 14.52, 18.13, 19.04, 21.78])
      for (let pulse = 0; pulse < 5; pulse++)
        tone(at + 0.041 * pulse, 2830 + 23 * Math.sin(at * 0.7), 0.03, 0.014, 110, 0.006)
  } else if (track === 'workshop') {
    tone(0.015, 523.25, 0.14, 0.19)
    tone(0.016, 1564, 0.065, 0.095)
    tone(0.142, 659.25, 0.12, 0.27)
    tone(0.144, 1976, 0.045, 0.11)
  } else if (track === 'call' || track === 'echo') {
    // A short reed buzz, with the answering call lower and further away.
    function reed(at: number, pitch: number, volume: number) {
      let phase = 0
      for (let j = 0; j < Math.round(0.33 * sampleRate); j++) {
        const t = j / sampleRate
        const hz =
          pitch *
          (1 + 0.27 * Math.exp(-((t - 0.07) ** 2) / 0.0025) - 0.9 * t + 0.018 * Math.sin(141 * t))
        phase += (tau * hz) / sampleRate
        const buzz =
          0.4 * Math.sin(phase) +
          Math.sin(phase * 2) +
          0.75 * Math.sin(phase * 3) +
          0.35 * Math.sin(phase * 5)
        const shape = Math.min(1, t / 0.03) * Math.min(1, (0.33 - t) / 0.08) * Math.exp(-t * 3.3)
        out[Math.round(at * sampleRate) + j] += volume * buzz * shape
      }
    }
    reed(0.02, 328, 0.14)
    if (track === 'echo') reed(0.72, 272, 0.08)
  } else if (track === 'brass') {
    tone(0.015, 1140, 0.105, 0.054, -22, 0.002)
    tone(0.018, 2690, 0.042, 0.044, 0, 0.002)
    tone(0.02, 340, 0.11, 0.026, -35, 0.001)
  } else if (track === 'knock') {
    for (const at of [0.02, 0.21]) {
      tone(at, 219, 0.22, 0.044, -130, 0.001)
      tone(at, 627, 0.1, 0.026, -40, 0.002)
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
