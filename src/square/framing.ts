// The vertical field is foreshortened at the approved 49° elevation.
// Allow a narrow finished border for the walker and for roof silhouettes.
export const tilt = (49 * Math.PI) / 180
export function frameCenter(town: boolean, x: number, y: number, zoom: number) {
  const halfWidth = 480 / zoom,
    halfDepth = 270 / (zoom * Math.sin(tilt))
  // A close district fits in a single frame at the default zoom. Keeping
  // its aim fixed lets players select the next stop while still walking.
  if (!town && zoom <= 1) return { x: 480, z: 233 }
  const width = town ? 1536 : 960,
    depth = town ? 1024 : 540
  function limit(n: number, span: number, half: number, before: number, after: number) {
    const start = half - before,
      end = span + after - half
    return start > end ? (span + after - before) / 2 : Math.max(start, Math.min(n, end))
  }
  return {
    x: limit(x, width, halfWidth, town ? 39 : 0, town ? 39 : 0),
    z: limit(y - (town ? 16 : 34), depth, halfDepth, town ? 78 : 125, town ? 47 : 51),
  }
}
