import { release } from './release'
import { flavorFor, type Flavor } from './flavors'
import { photograph, type Gallery } from './gallery'
import type { Detail } from './models'
import * as T from 'three'
import { renderSize, resolutions, type Reading, type Resolution } from './resolution'
import { scenery } from './art'
import { person } from './people'
import { clear, direct, locals, route, slide, start, type Spot } from './plan'

const pitches = [49, 67, 82]
const distance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z)
const shortAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export function square(
  canvas: HTMLCanvasElement,
  notify: (id: number) => void,
  tilted: (pitch: number) => void,
  talk: (id: number) => void,
  initial: Resolution,
  initialDetail: Detail,
  report: (reading: Reading) => void,
) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  const context = gl.getContext()
  const limit = Math.min(
    gl.capabilities.maxTextureSize,
    context.getParameter(context.MAX_RENDERBUFFER_SIZE),
  )
  let resolution = initial
  let frames = 0,
    since = 0
  function reading(fps: number | null = null) {
    report({ width: context.drawingBufferWidth, height: context.drawingBufferHeight, fps })
    frames = 0
    since = performance.now()
  }
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  gl.shadowMap.autoUpdate = false
  gl.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  scene.background = new T.Color(0x9cdbcd)
  scene.fog = new T.FogExp2(0xb5e9dc, 0.009)
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 135)
  scene.add(new T.HemisphereLight(0xfff7ea, 0xffdbbf, 1.86))
  const sun = new T.DirectionalLight(0xffefd1, 2.26)
  sun.position.set(-13, 25, 11)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 64 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.026
  sun.shadow.bias = -0.00018
  scene.add(sun)
  const landscape = new T.Group()
  scene.add(landscape)
  let art = scenery(landscape, flavorFor(new URLSearchParams(location.search).get('flavor')))

  let detail = initialDetail
  let gallery: Gallery | undefined
  art.select(detail)
  const player = person(scene, 'Player')
  const people = locals.map((p) => {
    const actor = person(scene, p.name, { coat: p.coat })
    actor.feet.position.set(p.x, 0, p.z)
    actor.feet.scale.setScalar(0.92)
    return actor
  })
  const marker = new T.Mesh(
    new T.RingGeometry(0.34, 0.398, 32),
    new T.MeshBasicMaterial({ color: 0xfff6a3 }),
  )
  marker.rotation.x = -Math.PI / 2
  scene.add(marker)
  const p = { ...start }
  let pitch = 0,
    incline = pitches[0],
    turn = 0.21,
    yaw = turn,
    zoom = 1
  let path: Spot[] = [],
    heading = 0.12,
    walked = 0,
    near = -1,
    visiting = false,
    paused = false,
    arrival = -1
  const keys = new Set<string>()
  const pointer = new T.Vector2(),
    ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const v = new T.Vector3()
  function applySize(value: Resolution) {
    const { width, height } = renderSize(
      Math.max(1, canvas.clientWidth),
      Math.max(1, canvas.clientHeight),
      value,
      window.devicePixelRatio,
      limit,
    )
    if (canvas.width !== width || canvas.height !== height) gl.setSize(width, height, false)
  }
  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    applySize(resolution)
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
    reading()
  }
  // Draw a matching centre detail from each real render before WebGL swaps
  // buffers. Only the small 2D crops survive, sharing one camera and scene.
  function compare(tiles: NodeListOf<HTMLCanvasElement>) {
    try {
      tiles.forEach((tile, i) => {
        const value = resolutions[i + 1]
        applySize(value)
        gl.render(scene, camera)
        const w = context.drawingBufferWidth,
          h = context.drawingBufferHeight
        const crop = h * 0.423 * zoom * Math.min(1, camera.aspect / 1.08)
        const centre = ((1 - v.set(p.x, 1.07, p.z).project(camera).y) * h) / 2
        const ctx = tile.getContext('2d')!
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(
          canvas,
          (w - crop) / 2,
          centre - crop / 4,
          crop,
          crop / 2,
          0,
          0,
          tile.width,
          tile.height,
        )
        tile.dataset.size = w + ' × ' + h
      })
    } finally {
      applySize(resolution)
      gl.render(scene, camera)
      reading()
    }
  }
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  window.addEventListener('resize', resize)
  resize()
  function aim() {
    const t = (incline * Math.PI) / 180,
      length = (21.5 / zoom) * Math.max(1, 1.08 / camera.aspect)
    camera.position.set(
      p.x + length * Math.cos(t) * Math.sin(yaw),
      0.53 + length * Math.sin(t),
      p.z + length * Math.cos(t) * Math.cos(yaw),
    )
    camera.lookAt(p.x, 0.53, p.z)
    camera.updateMatrixWorld()
  }
  aim()
  function stop() {
    keys.clear()
    path = []
    arrival = -1
  }
  function tilt() {
    pitch = (pitch + 1) % pitches.length
    tilted(pitches[pitch])
  }
  function rotate() {
    turn += Math.PI / 2
  }
  function reset() {
    stop()
    Object.assign(p, start)
    heading = 0.12
    turn = yaw = 0.21
    pitch = 0
    incline = pitches[pitch]
    zoom = 1
    aim()
    tilted(pitches[0])
  }
  function wheel(e: WheelEvent) {
    if (visiting || e.ctrlKey) return
    e.preventDefault()
    zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.72, 1.48)
  }
  function down(e: KeyboardEvent) {
    if (visiting || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
    const k = e.key.toLowerCase()
    if (k === 'r') rotate()
    else if (k === 'c') tilt()
    else if (k === 'e' && near >= 0) talk(near)
    else if (['a', 's', 'd', 'w', 'arrowleft', 'arrowright', 'arrowdown', 'arrowup'].includes(k)) {
      e.preventDefault()
      path = []
      arrival = -1
      keys.add(k)
    }
  }
  function up(e: KeyboardEvent) {
    keys.delete(e.key.toLowerCase())
  }
  function click(e: PointerEvent) {
    if (e.button !== 0 || visiting) return
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((e.clientX - rect.left) * 2) / rect.width - 1,
      1 - ((e.clientY - rect.top) * 2) / rect.height,
    )
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects(
      people.map((a) => a.feet),
      true,
    )[0]
    const id = hit ? people.findIndex((a) => a.feet.getObjectById(hit.object.id)) : -1
    stop()
    if (id >= 0) {
      if (near === id) return talk(id)
      arrival = id
      path = route(p, locals[id].meet)
    } else if (ray.ray.intersectPlane(ground, v)) {
      const target = { x: v.x, z: v.z }
      if (clear(target)) path = route(p, target)
    }
  }
  function focus() {
    paused = document.hidden || !document.hasFocus()
    if (!paused) reading()
    previous = performance.now()
    stop()
  }
  const dir = (a: string, b: string) => Number(keys.has(a) || keys.has(b))
  let previous = performance.now(),
    elapsed = 0
  function frame(now: number) {
    const delta = (now - previous) / 1000
    previous = now
    if (paused) return
    const dt = delta < 0 || delta > 0.25 || visiting ? 0 : delta
    elapsed += dt
    const blend = 1 - Math.exp(-dt * 11)
    yaw += shortAngle(turn - yaw) * blend
    incline += (pitches[pitch] - incline) * blend
    const u = dir('d', 'arrowright') - dir('a', 'arrowleft'),
      w = dir('s', 'arrowdown') - dir('w', 'arrowup')
    const old = { ...p }
    let speed = 4.65 * dt
    if (u || w) {
      const step = speed / Math.hypot(u, w)
      slide(
        p,
        (Math.cos(yaw) * u + Math.sin(yaw) * w) * step,
        (Math.cos(yaw) * w - Math.sin(yaw) * u) * step,
      )
    } else
      while (path.length && speed > 0) {
        const next = path[0],
          len = distance(p, next)
        if (len <= speed) {
          Object.assign(p, next)
          path.shift()
          speed -= len
        } else {
          p.x += ((next.x - p.x) * speed) / len
          p.z += ((next.z - p.z) * speed) / len
          speed = 0
        }
      }
    const moved = distance(p, old)
    walked += moved
    if (moved > 0.0001) heading = Math.atan2(p.x - old.x, p.z - old.z)
    const foot = moved > 0.0001 ? Math.sin(walked * 4.55) : 0
    player.feet.position.set(p.x, 0, p.z)
    player.animate(heading, foot * 0.64, Math.abs(foot) * 0.069)
    let id = -1,
      best = 1.84
    locals.forEach((npc, i) => {
      const d = distance(npc, p)
      people[i].animate(
        d < 3 ? Math.atan2(p.x - npc.x, p.z - npc.z) : Math.sin(i * 5) * 0.52,
        0,
        0.012 * Math.sin(elapsed * 2 + i),
      )
      // Stop the sight check just outside the host's own footprint.
      const edge = {
        x: npc.x + ((p.x - npc.x) * 0.548) / d,
        z: npc.z + ((p.z - npc.z) * 0.548) / d,
      }
      if (d < best && direct(p, edge, true)) {
        id = i
        best = d
      }
    })
    if (near !== id) {
      near = id
      notify(id)
    }
    if (!path.length && arrival >= 0) {
      const target = arrival
      arrival = -1
      if (near === target) talk(near)
    }
    marker.visible = !!path.length
    const dest = path.at(-1)
    if (dest) marker.position.set(dest.x, 0.06, dest.z)
    aim()
    art.fade(camera, player.feet.position)
    gl.render(scene, camera)
    if (!visiting) {
      frames++
      if (now - since >= 1000) reading(Math.round((1000 * frames) / (now - since)))
    }
  }
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', focus)
  window.addEventListener('focus', focus)
  document.addEventListener('visibilitychange', focus)
  canvas.addEventListener('pointerdown', click)
  canvas.addEventListener('wheel', wheel, { passive: false })
  // A comparison deep link can open before the first animation callback.
  frame(performance.now())
  gl.setAnimationLoop(frame)
  return {
    tilt,
    rotate,
    reset,
    compare,
    setFlavor(flavor: Flavor) {
      release(landscape)
      art = scenery(landscape, flavor)
      art.select(detail)
      gallery = undefined
      gl.shadowMap.needsUpdate = true
      reading()
    },
    setDetail(value: Detail) {
      detail = value
      art.select(detail)
      gl.shadowMap.needsUpdate = true
      reading()
    },
    gallery() {
      if (gallery) return gallery
      art.fade(camera, player.feet.position, true)
      try {
        gallery = photograph(gl, art.select)
        return gallery
      } finally {
        applySize(resolution)
        art.select(detail)
        art.fade(camera, player.feet.position)
        gl.shadowMap.needsUpdate = true
        gl.render(scene, camera)
        reading()
      }
    },
    setResolution(value: Resolution) {
      resolution = value
      resize()
    },
    pause(value: boolean) {
      visiting = value
      if (!visiting) reading()
      stop()
    },
    dispose() {
      gl.setAnimationLoop(null)
      size.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', focus)
      window.removeEventListener('focus', focus)
      document.removeEventListener('visibilitychange', focus)
      canvas.removeEventListener('pointerdown', click)
      canvas.removeEventListener('wheel', wheel)
      release(scene)
      sun.shadow.dispose()
      gl.dispose()
    },
  }
}
