import { ambient } from './ambient'
import { townGrowth } from '../sim/pastimes'
import { enterScene } from './indoors'
import { frameCenter, tilt } from './framing'
import { outfit } from './characters/assets'
import { makeKit } from './characters/actor'
import { skiff } from './canalModels'
import './play.css'
import * as T from 'three'
import { minute } from '../content'
import { bindInput, focus, updateGame } from '../game/controls'
import { boot, current, ready, travel, visitSite, useHud } from '../game/session'
import { createSound } from '../game/sound'
import { calendar, seasonNames } from '../sim/calendar'
import { district, allSites, boatEnd, boatSite } from '../sim/map'
import { sailTicks } from '../sim/courts'
import { gateKeys, west, type Address } from '../sim/streets'
import { localsFor } from './cast'
import { flavorFor } from './flavors'
import { landscape, type Target } from './landscape'
import { person, batchLocals } from './people'
import { release } from './release'
import { walkers } from './walkers'
import { chatWith } from '../game/session'

const offsets = { town: west, market: 1920, canal: 960, courtyard: 0 }
const forward = new T.Vector3(0, Math.sin(tilt), Math.cos(tilt))
const ground = new T.Plane(new T.Vector3(0, 1, 0), 0)
const clamp = T.MathUtils.clamp

function ferry(f: ReturnType<typeof flavorFor>) {
  const boat = skiff(f)
  const rower = person(boat, 'Ferry pilot')
  rower.feet.position.set(-26, 10, 0)
  rower.feet.scale.setScalar(16)
  rower.animate(1, 0, 0)
  return boat
}

export function start() {
  const root = document.getElementById('world')!
  const gl = new T.WebGLRenderer({ antialias: true, alpha: false })
  const canvas = gl.domElement
  canvas.style.cssText = 'width:100%;height:100%;touch-action:none'
  canvas.setAttribute('role', 'img')
  const hint = document.createElement('div')
  hint.className = 'hud model-hint'
  hint.hidden = true
  root.append(canvas, hint)
  const f = flavorFor(new URLSearchParams(location.search).get('flavor'))
  const scene = new T.Scene()
  scene.background = new T.Color(f.lake)
  const camera = new T.OrthographicCamera(-480, 480, 270, -270, 1, 4400)
  const sun = new T.DirectionalLight(0xffefd1, 2.26)
  const sky = new T.HemisphereLight(0xfff7ea, 0xffdbbf, 1.86)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -1040,
    right: 1040,
    top: 940,
    bottom: -940,
    near: 1,
    far: 3200,
  })
  sun.shadow.normalBias = 0.62
  sun.shadow.bias = -0.00012
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  gl.shadowMap.autoUpdate = false
  const boat = ferry(f)
  const merchant = skiff(f, true)
  scene.add(merchant)
  const crowd = new T.Group()
  const neighbors = walkers(scene, root)
  const life = ambient(scene)
  scene.add(sun, sun.target, sky, boat, crowd)
  const casual = person(scene, 'Player')
  const working =
    outfit(true) === outfit(false) ? casual : person(scene, 'Player', { working: true })
  let player = casual
  const marker = new T.Mesh(
    new T.RingGeometry(0.5, 0.56, 40),
    new T.MeshBasicMaterial({ color: 0xffdf77 }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.position.y = 0.055
  let dirty = true
  const resize = new ResizeObserver(() => {
    gl.setPixelRatio(Math.min(2, window.devicePixelRatio, 2048 / Math.max(root.clientWidth, 1)))
    gl.setSize(root.clientWidth, root.clientHeight, false)
    dirty = true
  })
  resize.observe(root)
  let ctx: AudioContext | undefined, audio: ReturnType<typeof createSound> | undefined
  function unlock() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      audio = createSound({ context: ctx, destination: ctx.destination })
    }
    if (ctx.state === 'suspended') void ctx.resume()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
  const unbind = bindInput()
  let art: ReturnType<typeof landscape> | undefined
  let key = '',
    castKey = '',
    offset = 0,
    zoom = 1,
    heading = 0,
    distance = 0,
    lastLight = -1,
    walking = false
  let interior: ReturnType<typeof enterScene> | undefined
  const npcs: Target[] = []
  const occlusion = new T.Ray(new T.Vector3(), forward)
  const pointer = new T.Raycaster()
  const cursor = new T.Vector3()
  function locate(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      camera,
    )
    const ray = pointer.ray
    function closest(items: Target[]) {
      let nearest = Infinity,
        site: Address | undefined
      for (const hit of items) {
        if (!hit.hidden && ray.intersectBox(hit.bounds, cursor)) {
          const d = cursor.distanceToSquared(ray.origin)
          if (d < nearest) {
            nearest = d
            site = hit.site
          }
        }
      }
      return site
    }
    const guest = neighbors.hit(ray)
    const site = (!crowd.visible ? undefined : closest(npcs)) ?? (art && closest(art.hits))
    ray.intersectPlane(ground, cursor)
    return { site, guest }
  }
  function click(e: PointerEvent) {
    if (e.button !== 0 || !art) return
    if (interior) return interior.click(e)
    const { site, guest } = locate(e)
    if (guest) return chatWith(guest.name)
    if (site) visitSite(site)
    else if (district({ x: cursor.x + offset, y: cursor.z }) === district(current()))
      travel(cursor.x + offset, cursor.z)
  }
  function hide() {
    hint.hidden = true
    canvas.style.cursor = 'default'
  }
  function hover(e: PointerEvent) {
    const detail = interior?.hover(e)
    const { site: id, guest } = interior ? { site: undefined, guest: undefined } : locate(e)
    if (!id && !guest && !detail) return hide()
    hint.textContent = detail
      ? detail
      : guest
        ? 'Talk to ' + guest.name
        : (allSites.find((s) => s.id === id)?.name ?? '')
    hint.hidden = false
    hint.style.left = clamp(e.offsetX, 98, root.clientWidth - 98) + 'px'
    hint.style.top = Math.max(54, e.offsetY) + 'px'
    canvas.style.cursor = 'pointer'
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || current().panel || interior) return
    e.preventDefault()
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.8, 1.6)
    dirty = true
  }
  canvas.addEventListener('pointermove', hover)
  canvas.addEventListener('pointerleave', hide)
  canvas.addEventListener('pointerdown', click)
  canvas.addEventListener('wheel', wheel, { passive: false })

  function frame() {
    const { settings, live } = updateGame()
    const w = current(),
      here = district(w),
      town = here === 'town'
    audio?.update(w, settings, live && !['intro', 'ask'].includes(w.panel))
    const land = w.town?.land
    const next = [
      here,
      w.day,
      ...(town ? Object.values(townGrowth(w)) : []),
      w.town?.since,
      gateKeys(w),
      w.tick < boatEnd,
      w.shelf,
      w.beds,
      w.town?.improvements,
      land?.row?.watered,
      land?.row?.crop,
      land?.row?.nights,
      land?.tea.nights,
      land?.tree.nights,
    ].join('|')
    const rebuilt = next !== key
    const size = (town ? 20 : 33) * 0.95
    if (interior && (rebuilt || interior.site !== w.town?.room?.site)) {
      interior.dispose()
      interior = undefined
      dirty = true
      hide()
      player.feet.visible = true
    }
    if (rebuilt) {
      key = next
      const onDuty = here === 'courtyard'
      const worn = outfit(onDuty)
      canvas.dataset.wardrobe = worn.id
      player.feet.visible = false
      player = onDuty ? working : casual
      casual.feet.visible = player === casual
      working.feet.visible = player === working
      player.feet.add(marker)
      offset = offsets[here]
      if (art) {
        scene.remove(art.group)
        release(art.group)
      }
      art = landscape(f, w)
      scene.add(art.group)
      const x = town ? 768 : 480,
        y = town ? 512 : 270
      sun.target.position.set(x, 0, y)
      sun.position.set(x - 650, 1250, y + 550)
      gl.shadowMap.needsUpdate = true
      const label = {
        courtyard: 'Breakfast courtyard',
        canal: 'Canal lane',
        market: 'Market lane',
        town: 'Lotus Lake town',
      }[here]
      canvas.setAttribute('aria-label', seasonNames[calendar(w).season] + ' · ' + label)
      canvas.setAttribute(
        'aria-description',
        f.name + ' · Lotus Lake ' + here + ' in 3D · ' + worn.name,
      )
      player.feet.scale.setScalar(size)
      castKey = ''
      dirty = true
      hide()
    }
    // Update schedules at minute boundaries and immediately when customers,
    // seats or staff change. All coordinates still come from the same World.
    const actors = [
      Math.floor(w.tick / minute),
      w.shift?.until,
      w.town?.cook.duty?.job,
      w.helper.hired,
      w.tickets.map((t) => t.guest),
      w.seats.map((t) => t.guest),
      w.panel,
      w.household.usual,
      w.story.lotus,
    ].join('|')
    crowd.visible = !town
    if (life.update(w, settings.reduced)) {
      art?.life.update(w, settings.reduced)
      dirty = true
    }
    if (neighbors.update(w, town && !w.town?.room, settings.reduced)) dirty = true
    if (w.town?.room && art) {
      player.feet.visible = false
      if (!interior) {
        interior = enterScene(gl, scene, art, w.town.room)
        dirty = true
        hide()
      }
      interior.update(w, w.town.room, settings.reduced, dirty)
      dirty = false
      return
    }
    if (!town && actors !== castKey) {
      castKey = actors
      const members = localsFor(w)
      const signature = JSON.stringify(members)
      if (signature !== crowd.userData.signature || rebuilt) {
        crowd.userData.signature = signature
        release(crowd)
        npcs.length = 0
        const kit = makeKit(true)
        for (const p of members) {
          const actor = person(crowd, p.name, {
            working: p.working,
            coat: p.coat,
            seated: p.seated,
            kit,
          })
          const x = p.x - offset
          actor.feet.position.set(x, 0, p.y)
          actor.feet.scale.set(size * 0.9, size * 0.92, size * 0.9)
          actor.animate(p.seated ? -0.6 : Math.sin(x) * 0.49, 0, 0)
          if (p.site)
            npcs.push({
              site: p.site,
              bounds: new T.Box3().setFromCenterAndSize(
                new T.Vector3(x, size * 0.9, p.y),
                new T.Vector3(size * 1.15, size * 1.92, size * 1.05),
              ),
            })
        }
        batchLocals(crowd)
        dirty = true
      }
    }
    const ride = w.town?.courts.ride
    boat.visible = town
    merchant.visible = town && w.tick < boatEnd
    if (merchant.visible)
      merchant.position.set(
        boatSite(w) === 'quay' ? 504 : 699,
        0,
        boatSite(w) === 'quay' ? 696 : 847,
      )
    if (town) {
      const progress = ride ? (w.tick - ride.started) / sailTicks : 0
      const t = ride
        ? ride.from === 'northFerry'
          ? progress
          : 1 - progress
        : w.town?.courts.passage?.from === 'northFerry'
          ? 1
          : 0
      boat.position.set(402 + Math.sin(t * Math.PI) * 36, 0, 693 + t * 78)
    }
    const x = ride ? boat.position.x + 13 : w.x - offset,
      y = ride ? boat.position.z : w.y
    const pos = player.feet.position
    const dx = x - pos.x,
      dy = y - pos.z,
      moved = Math.hypot(dx, dy)
    const step = !rebuilt && !ride && moved > 0 && moved < 55
    if (step) {
      heading = Math.atan2(dx, dy)
      distance += moved
    } else if (rebuilt) heading = 0
    const light = Math.floor(w.tick / minute / 5)
    if (lastLight !== light || rebuilt) {
      const dusk = clamp((light * 5 - 630) / 128, 0, 1)
      sun.intensity = (calendar(w).rain ? 1.5 : 2.26) - dusk * 1.15
      sky.color.setHex(0xfff7ea).lerp(new T.Color(0x859ae5), dusk)
      sun.color.setHex(0xffefd1).lerp(new T.Color(0xff9a59), dusk)
      lastLight = light
      dirty = true
    }
    if (!dirty && !moved && !walking && !ride) return
    if (moved || w.panel) hide()
    dirty = false
    walking = step
    const swing = step && !settings.reduced ? Math.sin((distance / size) * 4.55) : 0
    pos.set(x, ride ? 13 : 0, y)
    player.animate(ride ? -1.57 : heading, swing * 0.64, Math.abs(swing) * 0.069)
    marker.visible = !ride
    camera.zoom = (town ? 1.47 : 1) * zoom
    camera.updateProjectionMatrix()
    const center = frameCenter(town, x, y, camera.zoom)
    const aim = new T.Vector3(center.x, 0, center.z)
    camera.position.copy(aim).addScaledVector(forward, 2100)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    neighbors.show(camera)
    occlusion.origin.copy(pos).y += size * 1.18
    art?.fade(occlusion)
    gl.render(scene, camera)
  }
  let disposed = false
  focus()
  void boot()
    .then(() => {
      if (disposed) return
      frame()
      ready()
      gl.setAnimationLoop(frame)
    })
    .catch((err) => {
      console.error(err)
      useHud.setState({ failed: true })
    })
  return () => {
    disposed = true
    interior?.dispose()
    gl.setAnimationLoop(null)
    resize.disconnect()
    unbind()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    audio?.dispose()
    void ctx?.close()
    release(scene)
    sun.shadow.dispose()
    gl.dispose()
    hint.remove()
    neighbors.clear()
    canvas.remove()
  }
}
