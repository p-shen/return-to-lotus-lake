// Numbers are target vertical pixels. Zero keeps the original device-scaled view.
export const resolutions = [0, 360, 540, 720, 1080, 1440, 2160] as const
export type Resolution = (typeof resolutions)[number]
export const resolutionName = (value: Resolution) => (value ? value + 'p' : 'Auto')
export function readResolution(value: string | null): Resolution {
  return resolutions.find((height) => String(height) === value) ?? 0
}

export function renderSize(
  width: number,
  height: number,
  preset: Resolution,
  dpr: number,
  limit: number,
) {
  const scale = preset ? preset / height : Math.min(1.5, dpr)
  // Keep the same field of view on ultrawide displays and stay inside the
  // hardware limit and the pixel budget of a 3840 × 2160 frame.
  const ratio = Math.min(
    scale,
    limit / Math.max(width, height),
    Math.sqrt((3840 * 2160) / (width * height)),
  )
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  }
}
export type Reading = { width: number; height: number; fps: number | null }
