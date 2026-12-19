import * as T from 'three'
import type { World } from '../sim/model'
import { village } from '../sim/map'
import { planFor, type Room } from '../sim/rooms'
import { roomHost } from '../sim/roomDetails'
import { walkInside } from '../game/session'
import type { landscape } from './landscape'
import { furnish } from './architecture'
import { person } from './people'
import { release } from './release'

const elevation = (49 * Math.PI) / 180
const forward = new T.Vector3(0, Math.sin(elevation), Math.cos(elevation))

// Use the outdoor renderer for cutaways. A full room has a separate scene
// so it can extend beyond the footprint without drawing neighbouring roofs.
export function enterScene(
  gl: T.WebGLRenderer,
  street: T.Scene,
  art: ReturnType<typeof landscape>,
  r: Room,
) {
  const plan = planFor(r)
  const place = plan.cutaway ? art.placeRoom(r.site) : undefined
  const scene = place ? street : new T.Scene()
  const floor = place?.group ?? furnish(r.site)
  const roomActors = new T.Group()
  const cam = new T.OrthographicCamera(-8, 8, 4.5, -4.5, 0.01, 4400)
  const pointer = new T.Raycaster()
  const floorPlane = new T.Plane(new T.Vector3(0, 1, 0), -floor.position.y)
  const label = village.find((v) => v.id === r.site)!.name
  const canvas = gl.domElement
  const original = canvas.getAttribute('aria-label')!
  canvas.dataset.interior = r.site
  canvas.setAttribute('aria-label', label + ' · ' + (place ? 'Cutaway' : 'Interior'))
  let lamp: T.DirectionalLight | undefined
  if (!place) {
    scene.background = new T.Color(0x234543)
    lamp = new T.DirectionalLight(0xffe2ab, 2.26)
    lamp.position.set(-6, 14, 9)
    lamp.castShadow = true
    Object.assign(lamp.shadow.camera, {
      left: -10,
      right: 10,
      top: 10,
      bottom: -10,
      near: 0.1,
      far: 54,
    })
    lamp.shadow.mapSize.set(1024, 1024)
    lamp.shadow.bias = -0.00015
    lamp.shadow.normalBias = 0.016
    scene.add(lamp, new T.HemisphereLight(0xfffaef, 0xffddbc, 1.98), floor)
  }
  floor.add(roomActors)
  const hero = person(roomActors, 'Player', { working: r.site === 'counter' })
  hero.feet.scale.setScalar(0.706)
  const marker = new T.Mesh(
    new T.RingGeometry(0.329, 0.366, 36),
    new T.MeshBasicMaterial({ color: 0xffea8e }),
  )
  marker.rotation.x = -Math.PI / 2
  roomActors.add(marker)
  let owner = '',
    host: ReturnType<typeof person> | undefined
  let lastX = 0,
    lastZ = 0,
    heading = Math.PI,
    distance = 0,
    settle = true
  const focus = new T.Vector3(0, 0.8, 0)
  floor.updateWorldMatrix(true, true)
  floor.localToWorld(focus)
  const span = place
    ? Math.max(floor.scale.x * plan.width * 1.96, floor.scale.z * plan.depth * 2.75)
    : 20.4
  const canvasTitle = label + ' · '
  function project(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      cam,
    )
    const ray = pointer.ray.clone().applyMatrix4(floor.matrixWorld.clone().invert())
    let nearest = Infinity,
      hit
    for (const item of plan.obstacles) {
      const h = item.label === 'Host' ? 1.66 : 1.07
      const box = new T.Box3().setFromCenterAndSize(
        new T.Vector3(item.x, h / 2, item.z),
        new T.Vector3(item.w, h, item.d),
      )
      const p = ray.intersectBox(box, new T.Vector3())
      if (p && p.distanceTo(ray.origin) < nearest) {
        nearest = p.distanceTo(ray.origin)
        hit = item
      }
    }
    if (hit) return hit
    const point = pointer.ray.intersectPlane(floorPlane, new T.Vector3())
    if (!point) return
    const { x, z } = floor.worldToLocal(point)
    if (Math.abs(x) > plan.width / 2 || Math.abs(z) > plan.depth / 2 + 0.43) return
    return { x, z, label: '' }
  }
  gl.shadowMap.needsUpdate = true
  return {
    site: r.site,
    click(e: PointerEvent) {
      const p = project(e)
      if (p) walkInside(p.x, p.z, p.label)
    },
    hover(e: PointerEvent) {
      const p = project(e)
      return p?.label === 'Host' ? owner || 'Leave a note' : p?.label
    },
    update(w: World, room: Room, reduced: boolean, dirty: boolean) {
      const who = roomHost(w, room.site)
      if (who !== owner) {
        owner = who
        if (host) {
          roomActors.remove(host.feet)
          release(host.feet)
          host = undefined
        }
        if (who) {
          host = person(roomActors, who, { working: room.site === 'counter' })
          host.feet.scale.setScalar(0.69)
          host.feet.position.set(plan.host.x, 0.03, plan.host.z)
          host.animate(0.08, 0, 0)
        }
        canvas.setAttribute('aria-description', canvasTitle + (who || 'The room is quiet'))
        dirty = true
      }
      const dx = room.x - lastX,
        dz = room.z - lastZ,
        step = Math.hypot(dx, dz)
      if (!dirty && !step && !settle) return
      if (step && lastZ !== 0) {
        heading = Math.atan2(dx, dz)
        distance += step
      }
      lastX = room.x
      lastZ = room.z
      settle = step > 0
      const stride = step && !reduced ? 0.65 * Math.sin(distance * 6.2) : 0
      hero.feet.position.set(room.x, 0.04, room.z)
      hero.animate(heading, stride, 0.062 * Math.abs(stride))
      marker.position.set(room.x, 0.071, room.z)
      cam.zoom = 16 / span
      cam.updateProjectionMatrix()
      cam.position.copy(focus).addScaledVector(forward, place ? 2100 : 48)
      cam.lookAt(focus)
      cam.updateMatrixWorld()
      if (place)
        art.fade(new T.Ray(floor.localToWorld(new T.Vector3(room.x, 1.1, room.z)), forward))
      gl.render(scene, cam)
    },
    dispose() {
      canvas.removeAttribute('data-interior')
      canvas.setAttribute('aria-label', original)
      floor.remove(roomActors)
      release(roomActors)
      if (place) place.restore()
      else {
        release(scene)
        lamp?.shadow.dispose()
      }
      gl.shadowMap.needsUpdate = true
    },
  }
}
