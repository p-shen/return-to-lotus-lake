import * as T from 'three'
import { release } from '../release'
import { lineup } from './lineup'
import type { Design } from './designs'

export function turntable(canvas: HTMLCanvasElement) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true })
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  gl.setPixelRatio(Math.min(devicePixelRatio, 2))
  const stage = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 90)
  const key = new T.DirectionalLight(0xffefd1, 2.17)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.05, far: 40 })
  key.shadow.mapSize.set(1536, 1536)
  key.shadow.normalBias = 0.003
  key.shadow.bias = -0.00015
  let request = 0,
    walking = false,
    yaw = 0,
    wide = false,
    pose: (yaw: number, t: number) => void
  function draw(t = 0) {
    cancelAnimationFrame(request)
    pose(yaw, walking ? t * 0.001 : 0)
    gl.render(stage, camera)
    if (walking) request = requestAnimationFrame(draw)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h || !pose) return
    gl.setSize(w, h, false)
    const half = Math.max(wide ? 4.3 : 2.64, ((wide ? 2.27 : 1.46) * w) / h)
    camera.right = half
    camera.left = -half
    camera.top = (half * h) / w
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    draw()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  let last = 0
  function start(e: PointerEvent) {
    last = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  function turn(e: PointerEvent) {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    yaw += (e.clientX - last) * 0.017
    last = e.clientX
    draw()
  }
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', turn)
  return {
    set(d: Design, town: boolean) {
      release(stage)
      wide = town
      pose = lineup(stage, d, town)
      const target = new T.Vector3(0, town ? 1.06 : 1.145, town ? -0.71 : 0)
      const a = ((town ? 49 : 10) * Math.PI) / 180
      camera.position.set(0, 20 * Math.sin(a), 20 * Math.cos(a)).add(target)
      camera.lookAt(target)
      key.target.position.copy(target)
      key.position.set(-6.4, 12.5, 5.5).add(target)
      stage.add(key, key.target, new T.HemisphereLight(0xfffaed, 0xffdbbf, 1.88))
      resize()
    },
    walk(active: boolean) {
      walking = active
      draw()
    },
    rotate(delta: number) {
      yaw = delta ? yaw + delta : 0
      draw()
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(request)
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', turn)
      release(stage)
      key.shadow.dispose()
      gl.dispose()
    },
  }
}
