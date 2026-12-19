export function createClock() {
  const pauses = new Set<string>()
  let last: number | undefined,
    remainder = 0,
    activeMs = 0
  return {
    // Unscaled movement shares the same pause and stale-frame boundaries as the day.
    get activeMs() {
      return activeMs
    },
    pause(reason: string, on: boolean) {
      if (on === pauses.has(reason)) return
      if (on) pauses.add(reason)
      else pauses.delete(reason)
      last = undefined
      activeMs = 0
      remainder = 0
    },
    frame(now: number, speed: 1 | 0.5 = 1) {
      const delta = now - (last ?? now)
      last = now
      activeMs = 0
      if (pauses.size || delta > 250 || delta < 0) {
        remainder = 0
        return 0
      }
      activeMs = delta
      remainder += delta * speed
      const ticks = Math.floor(remainder / 50)
      remainder %= 50
      return ticks
    },
  }
}
