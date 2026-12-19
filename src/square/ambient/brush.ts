import * as T from 'three'

// One draw per geometry/material across the district. Dynamic parts never
// invalidate the town's baked shadows. Ground positions use map x, y,
// with elevation as the third coordinate, like kit.box and kit.orb.
export function brush(group: T.Group) {
  const batches: T.InstancedMesh[] = []
  const paint = new T.MeshLambertMaterial()
  const solid = new T.MeshBasicMaterial()
  const translucent = (opacity: number) =>
    new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false })
  const pivot = new T.Object3D()
  const color = new T.Color()
  function batch(name: string, shape: T.BufferGeometry, mat: T.Material, capacity: number) {
    const m = new T.InstancedMesh(shape, mat, capacity)
    m.name = name
    m.frustumCulled = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0, color)
    m.instanceColor!.setUsage(T.DynamicDrawUsage)
    m.count = 0
    batches.push(m)
    group.add(m)
    return (
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d = w,
      yaw = 0,
      tilt = 0,
      roll = 0,
    ) => {
      pivot.position.set(x, z, y)
      pivot.scale.set(w, h, d)
      pivot.rotation.set(tilt, yaw, roll, 'YXZ')
      pivot.updateMatrix()
      m.setMatrixAt(m.count, pivot.matrix)
      m.setColorAt(m.count++, color.setHex(c))
    }
  }
  const box = new T.BoxGeometry()
  const round = new T.SphereGeometry(0.5, 10, 7)
  const ring = new T.RingGeometry(0.445, 0.5, 24)
  const halo = translucent(0.67)
  // A warm falloff around the filament and across stone below lit doors.
  const pixels = new Uint8Array(32 * 32 * 4).fill(255)
  for (let n = 0; n < 1024; n++) {
    const r = Math.hypot((n % 32) - 15.5, Math.floor(n / 32) - 15.5) / 16
    pixels[n * 4 + 3] = 255 * Math.max(0, 1 - r) ** 2
  }
  const glow = new T.DataTexture(pixels, 32, 32)
  glow.magFilter = glow.minFilter = T.LinearFilter
  glow.needsUpdate = true
  halo.map = glow
  halo.blending = T.AdditiveBlending
  return {
    orb: batch('creatures', round, paint, 700),
    box: batch('timber', box, paint, 600),
    ear: batch('ears', new T.ConeGeometry(0.5, 1, 6), paint, 32),
    ring: batch('ripples', ring, translucent(0.62), 260),
    haze: batch('pools', round, translucent(0.36), 250),
    rain: batch('rain', box, translucent(0.57), 1100),
    snow: batch('snow', new T.IcosahedronGeometry(0.5, 0), solid, 750),
    glow: batch('lamplight', new T.PlaneGeometry(), halo, 260),
    light: batch('lamps', round, solid, 200),
    start() {
      for (const m of batches) m.count = 0
    },
    finish() {
      for (const m of batches) {
        m.visible = m.count > 0
        if (m.count) {
          m.instanceMatrix.needsUpdate = true
          m.instanceColor!.needsUpdate = true
        }
      }
    },
  }
}
export type Brush = ReturnType<typeof brush>
