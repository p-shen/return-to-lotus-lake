import { findCorner } from '../sim/pastimes'
import { create } from 'zustand'
import { indoorRoute, moveIndoors, planFor, fixtureDistance, type FloorPoint } from '../sim/rooms'
import {
  outdoors,
  walkingSpeed,
  plaza,
  neighborhood,
  gateAt,
  gateKeys,
  gates,
  streetPoint,
} from '../sim/streets'
import { type Point, village, route, destination, allSites, district } from '../sim/map'
import {
  closestNeighbor,
  personAt,
  streetCast,
  withinEarshot,
  type StreetPerson,
} from '../sim/townLife'

import { noticeDuration } from './notices'
import { createClock } from '../runtime'
import { openLake, load, save, encode, recover, decode } from '../save'
import { newGame, walk, step, nearby, apply, type Action, type World } from '../sim/world'

type Mode =
  | 'loading'
  | 'resume'
  | 'pause'
  | 'live'
  | 'conflict'
  | 'blocked'
  | 'error'
  | 'restore'
  | 'greeting'
type Hud = {
  guest?: StreetPerson
  world: World
  mode: Mode
  ready: boolean
  failed?: boolean
  status: string
  messageUntil: number
  detail?: string
  pending?: World
  unsaved: boolean
}

const query = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)
export const previewName = query.has('town')
  ? 'Town'
  : query.has('market')
    ? 'Market'
    : query.has('stories')
      ? 'Story'
      : null
const db = openLake(
  previewName === 'Town'
    ? 'lotus.town-walk.1'
    : previewName === 'Market'
      ? 'lotus.market-preview.1'
      : previewName === 'Story'
        ? 'lotus.town-preview.1'
        : undefined,
)
export async function previewStart() {
  const { default: sample } = await import('../tales/preview.json')
  const save = decode(JSON.stringify({ version: 2, revision: 0, world: sample }))
  if (!save) throw new Error('Invalid story preview')
  if (previewName === 'Town')
    return {
      ...save.world,
      ...plaza,
      panel: '' as const,
      message: 'G opens the map. Look for gold pins to meet the neighbors.',
    }
  return previewName === 'Market'
    ? apply(apply(save.world, { type: 'panel', page: '' }), { type: 'marketLane' })
    : save.world
}
export const clock = createClock()
export const held = new Set<string>()
// A press and release between two frames still gives one frame of movement.
export const pressed = new Set<string>()
let world = newGame()
let revision = 0
let blocked: string | undefined
let writes = Promise.resolve()
let lastSaved: World | undefined
let lastAttempt = 0
let offline = false
clock.pause('overlay', true)
clock.pause('starting', true)
export const useHud = create<Hud>(() => ({
  world,
  mode: 'loading',
  ready: false,
  status: '',
  messageUntil: 0,
  unsaved: false,
}))
export const current = () => world

let indoor: FloorPoint[] = []
let look: string | undefined
let path: Point[] = []
export const walkingPath = () => path
let visit = false
let following: string | undefined
export function stop() {
  indoor = []
  look = undefined
  if (useHud.getState().detail) useHud.setState({ detail: undefined })
  path = []
  visit = false
  following = undefined
  held.clear()
  pressed.clear()
}
// Follow a particular person, even if they turn a corner during the walk.
// Only incidental directions and chatter are transient. Transactions and
// friendship scenes still use their established location and saved panel.
function approach() {
  const target = streetCast(world).find((p) => p.name === following)
  if (!target || !outdoors(world) || world.panel || world.town?.room || world.town?.courts.ride)
    return stop()
  if (withinEarshot(world, target)) {
    void checkpoint()
    mode('greeting', '', target)
    return
  }
  const end = path.at(-1)
  if (!end || Math.hypot(end.x - target.x, end.y - target.y) > 50) {
    path = route(world, { x: target.x, y: target.y })
    if (!path.length) stop()
  }
}
export function chatWith(name?: string) {
  if (
    !outdoors(world) ||
    world.panel ||
    world.town?.room ||
    world.town?.courts.ride ||
    useHud.getState().mode !== 'live'
  )
    return
  const target = name ?? closestNeighbor(world)?.name
  if (!target) return
  stop()
  following = target
  approach()
}
export function walkInside(x: number, z: number, label?: string) {
  const room = world.town?.room
  if (!room || world.panel || useHud.getState().mode !== 'live') return
  stop()
  const plan = planFor(room)
  if (z > plan.depth / 2 - 0.2 && Math.abs(x) < 1.1) {
    act({ type: 'leaveRoom' })
    return
  }
  const item = label
    ? plan.obstacles.find((o) => o.label === label && fixtureDistance({ x, z }, o) < 0.1)
    : plan.obstacles.find((o) => fixtureDistance({ x, z }, o) < 0.015)
  if (item?.label === 'Host') {
    inspect()
    return
  }
  indoor = indoorRoute(room, item ?? { x, z })
  look = item?.label
  if (look && !indoor.length) useHud.setState({ detail: look })
}
export function travel(x: number, y: number) {
  if (world.town?.room) return
  if (world.panel || world.town?.courts.ride || useHud.getState().mode !== 'live') return
  if (outdoors(world)) {
    const guest = personAt(streetCast(world), x, y)
    if (guest) return chatWith(guest.name)
  }
  const gate = gateAt(x, y)
  if (gate && gateKeys(world) & gate.bit) {
    const end = world.y > 310 ? gate.top : gate.y
    return startRoute(streetPoint(gate.x, end), false, gate.x)
  }
  const site = destination(world, x, y)
  startRoute(site?.approach ?? { x, y }, !!site)
}
// Projected buildings, hosts and labels all lead to the same legal approach.
export function visitSite(id: (typeof allSites)[number]['id']) {
  if (world.town?.room) return
  if (world.panel || world.town?.courts.ride || useHud.getState().mode !== 'live') return
  const site = allSites.find((p) => p.id === id && district(p) === district(world))
  if (!site) return
  if (nearby(world)?.id === id) return inspect()
  startRoute(site.approach, true)
}
export function walkToStreet(end: Point) {
  if (
    world.panel !== 'guide' ||
    !outdoors(world) ||
    !outdoors(end) ||
    useHud.getState().mode !== 'live'
  )
    return
  panel('')
  if (world.town?.room) act({ type: 'leaveRoom' })
  startRoute(end, false)
}
function startRoute(end: Point, openOnArrival: boolean, via?: number) {
  stop()
  visit = openOnArrival
  if (via) {
    const middle = streetPoint(via, 310)
    const first = route(world, middle),
      last = route({ ...world, ...middle }, end)
    if (first.length && last.length) {
      path = [...first, ...last]
      return
    }
  }
  path = route(world, end)
}
export function followGuide(id: (typeof allSites)[number]['id']) {
  if (
    ![
      'guide',
      'inventory',
      'character',
      'stories',
      'improve',
      'counter',
      'quay',
      'tailor',
      'brewer',
      'gallery',
      'northFerry',
      'southFerry',
    ].includes(world.panel) ||
    useHud.getState().mode !== 'live'
  )
    return
  const site = (outdoors(world) ? village : allSites).find((p) => p.id === id)
  if (!site) return
  if (district(site) !== district(world)) {
    const to = district(site)
    panel('')
    act({
      type:
        to === 'market' || (to === 'canal' && district(world) === 'market')
          ? 'marketLane'
          : 'cross',
    })
    if (district(current()) !== to) return
  }
  const via = gates.find((g) => g.id === world.panel && gateKeys(world) & g.bit)
  const here = world.panel !== 'guide' && nearby(world)?.id === id
  const ticket = id === 'counter' && world.tickets.length > 0 && world.tickets[0].actor !== 'helper'
  panel('')
  if (world.town?.room) act({ type: 'leaveRoom' })
  if (!here) startRoute(site.approach, !ticket, via?.x)
  else if (!ticket) inspect()
}
export function mode(next: Mode, status = '', guest?: StreetPerson) {
  stop()
  clock.pause('overlay', next !== 'live')
  useHud.setState({ mode: next, status, world, guest })
}

// A hint expires in active game time. Opening a page never restarts it.
function projectWorld() {
  const prior = useHud.getState().world
  const changed =
    prior.day !== world.day || prior.message !== world.message || prior.tick > world.tick
  useHud.setState(changed ? { world, messageUntil: world.tick + noticeDuration } : { world })
}
function replace(w: World) {
  stop()
  world = w
  clock.pause('panel', !!world.panel)
  projectWorld()
}

function resumeFrom(snapshot: World, savedRevision: number) {
  revision = savedRevision
  lastSaved = snapshot
  // An imported walk may start hours earlier than the session it replaces.
  lastAttempt = snapshot.tick
  replace(snapshot)
  mode('resume')
}

export async function boot() {
  const result = await load(db)
  if (result.status === 'blocked') {
    blocked = result.raw
    mode('blocked')
  } else if (result.status === 'error') {
    mode('error', 'This browser could not open the save book.')
  } else if (result.status === 'loaded') {
    resumeFrom(result.world, result.revision)
  } else {
    replace(previewName ? await previewStart() : newGame())
    mode('live')
  }
}

export function ready() {
  useHud.setState({ ready: true })
  clock.pause('starting', false)
}

export function playWithoutStorage() {
  offline = true
  const chosen = useHud.getState().pending
  if (chosen) replace(chosen)
  useHud.setState({ unsaved: true, pending: undefined })
  mode('live')
}

export function checkpoint(manual = false) {
  if (offline || !['live', 'pause'].includes(useHud.getState().mode)) return writes
  const snapshot = world
  lastAttempt = world.tick
  if (manual) useHud.setState({ status: 'Saving…' })
  // The next queued snapshot uses the revision returned by the previous transaction.
  writes = writes.then(async () => {
    if (offline || blocked !== undefined || useHud.getState().mode === 'conflict') return
    if (!manual && lastSaved === snapshot) return
    const result = await save(db, snapshot, revision)
    if (result.status === 'saved') {
      revision = result.revision
      lastSaved = snapshot
      if (manual) useHud.setState({ status: 'Saved on this device.' })
    } else if (result.status === 'error') {
      mode('error', 'Could not save. Keep this page open and export a copy.')
    } else {
      mode('conflict')
    }
  })
  return writes
}

export const hasOriginal = () => blocked !== undefined
export function download(original = false) {
  const raw = (original || !offline) && blocked !== undefined ? blocked : encode(world, revision)
  const link = document.createElement('a')
  link.download = raw === blocked ? 'lotus-lake-original.json' : 'lotus-lake-' + revision + '.json'
  link.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function preview(w: World) {
  useHud.setState({ pending: w })
  mode('restore')
}

export async function readImport(file: File) {
  try {
    if (file.size <= 4_000_000) {
      const w = decode(await file.text())
      if (w) {
        preview(w.world)
        return
      }
    }
  } catch {
    /* Report unreadable and invalid files together. */
  }
  useHud.setState({ status: 'Could not read this file as a Lotus Lake save. Nothing changed.' })
}

export async function backup() {
  await writes
  const result = await load(db)
  if ((result.status === 'blocked' || result.status === 'loaded') && result.backup)
    preview(result.backup)
  else useHud.setState({ status: 'No previous good save is available yet.' })
}

export async function restore() {
  const target = useHud.getState().pending
  if (!target || useHud.getState().mode !== 'restore') return
  mode('loading')
  await writes
  const result =
    blocked !== undefined ? await recover(db, blocked, target) : await save(db, target, revision)
  if (result.status === 'saved') {
    blocked = undefined
    useHud.setState({ pending: undefined })
    resumeFrom(target, result.revision)
  } else if (result.status === 'error') {
    mode(
      'error',
      'Storage failed. Continue without saving to play the selected day and export your progress.',
    )
  } else mode('conflict')
}
export function cancelRestore() {
  useHud.setState({ pending: undefined })
  mode(blocked !== undefined ? 'blocked' : 'pause')
}
export function act(command: Action) {
  if (useHud.getState().mode !== 'live') return
  const result = apply(world, command)
  if (result === world) return
  replace(result)
  void checkpoint()
}
export function panel(page: World['panel']) {
  act({ type: 'panel', page })
}
export function inspect() {
  const target = nearby(world)
  if (!world.panel && !target && findCorner(world)) return panel('discovery')
  if (!world.panel && target) panel(target.id === 'bench' ? 'inspect' : target.id)
}
export function back() {
  if (!world.panel) mode('pause')
  else if (world.panel === 'tale' || world.panel === 'intro' || world.panel === 'ask') mode('pause')
  else if (world.panel === 'recipes') panel('journal')
  else if (['plan', 'staff', 'specialties', 'improve', 'workshop'].includes(world.panel))
    panel('counter')
  else panel('')
}

// Integrate small foot movements between simulation ticks. Preserve any
// leftover distance at a bend so short waypoints don't slow down the walk.
function walkFor(ms: number, dx: number, dy: number) {
  if (!ms || world.panel || world.town?.courts.ride) return
  if (world.town?.room) {
    if (dx || dy) {
      indoor = []
      look = undefined
      if (useHud.getState().detail) useHud.setState({ detail: undefined })
    }
    let room = world.town.room
    for (let left = ms * 0.0044; left > 1e-6 && (dx || dy || indoor.length);) {
      const next = moveIndoors(room, dx, dy, left, indoor[0])
      if (next === room) {
        indoor = []
        break
      }
      left -= Math.hypot(next.x - room.x, next.z - room.z)
      room = next
      if (indoor[0] && Math.hypot(room.x - indoor[0].x, room.z - indoor[0].z) < 1e-6) indoor.shift()
    }
    if (room !== world.town.room) world = { ...world, town: { ...world.town, room } }
    if (!indoor.length && look) {
      useHud.setState({ detail: look })
      look = undefined
    }
    if (dy > 0 && room.z > planFor(room).depth / 2 - 0.44 && Math.abs(room.x) < 0.86)
      act({ type: 'leaveRoom' })
    return
  }
  const outside = outdoors(world)
  // At 2× in the courtyard, 8.4 units covers the same screen distance
  // as 6 units at the town's 2.78× zoom.
  let left = (ms * (outside ? walkingSpeed : 8.4)) / 50
  while (left > 1e-8 && (path.length || dx || dy)) {
    const p = path[0],
      prev = world
    const distance = Math.min(left, 1)
    world = walk(world, dx, dy, p, distance)
    if (outdoors(world) !== outside) break
    if (p && world.x === p.x && world.y === p.y) {
      left -= Math.hypot(prev.x - p.x, prev.y - p.y)
      path.shift()
      if (!path.length && visit) {
        inspect()
        break
      }
    } else if (prev === world) {
      if (p) stop()
      break
    } else left -= distance
  }
}

export function advance(count: number, dx: number, dy: number, activeMs = count * 50) {
  const before = world
  if (dx || dy) {
    path = []
    visit = false
    following = undefined
  }
  if (!count) walkFor(activeMs, dx, dy)
  for (let i = 0; i < count && !world.panel; i++) {
    world = step(world, 0, 0)
    walkFor(activeMs / count, dx, dy)
  }
  if (world === before) return
  if (following) approach()
  const changed =
    world.jobs !== before.jobs ||
    world.town?.craft.jobs !== before.town?.craft.jobs ||
    world.tickets !== before.tickets ||
    world.service !== before.service ||
    world.panel !== before.panel
  if (
    changed ||
    world.town?.room !== before.town?.room ||
    findCorner(world)?.id !== findCorner(before)?.id ||
    Math.floor(world.tick / 30) !== Math.floor(before.tick / 30) ||
    (outdoors(world) &&
      (!outdoors(before) || closestNeighbor(world)?.name !== closestNeighbor(before)?.name)) ||
    (outdoors(world) && (!outdoors(before) || neighborhood(world) !== neighborhood(before))) ||
    nearby(world) !== nearby(before)
  ) {
    if (before.panel !== world.panel) replace(world)
    else projectWorld()
  }
  if (changed || world.tick - lastAttempt >= 100) void checkpoint()
}
