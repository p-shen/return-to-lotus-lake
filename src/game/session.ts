import { create } from 'zustand'
import { type Point, route, destination, allSites, inTown } from '../sim/map'

import { noticeDuration } from './notices'
import { createClock } from '../runtime'
import { openLake, load, save, encode, recover, decode } from '../save'
import { newGame, step, nearby, apply, type Action, type World } from '../sim/world'

type Mode = 'loading' | 'resume' | 'pause' | 'live' | 'conflict' | 'blocked' | 'error' | 'restore'
type Hud = {
  world: World
  mode: Mode
  ready: boolean
  failed?: boolean
  status: string
  messageUntil: number
  pending?: World
  unsaved: boolean
}

const db = openLake()
export const clock = createClock()
export const held = new Set<string>()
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

let path: Point[] = []
let visit = false
export function stop() {
  path = []
  visit = false
  held.clear()
}
export function travel(x: number, y: number) {
  if (world.panel || useHud.getState().mode !== 'live') return
  const site = destination(world, x, y)
  startRoute(site?.approach ?? { x, y }, !!site)
}
function startRoute(end: Point, openOnArrival: boolean) {
  stop()
  visit = openOnArrival
  path = route(world, end)
}
export function followGuide(id: (typeof allSites)[number]['id']) {
  if (world.panel !== 'guide' || useHud.getState().mode !== 'live') return
  const site = allSites.find((p) => p.id === id)
  if (!site || inTown(site) !== inTown(world)) return
  panel('')
  startRoute(site.approach, true)
}
export function mode(next: Mode, status = '') {
  stop()
  clock.pause('overlay', next !== 'live')
  useHud.setState({ mode: next, status, world })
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
    replace(newGame())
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
  if (!world.panel && target) panel(target.id === 'bench' ? 'inspect' : target.id)
}
export function back() {
  if (!world.panel) mode('pause')
  else if (world.panel === 'intro' || world.panel === 'ask') mode('pause')
  else if (world.panel === 'recipes') panel('journal')
  else if (['plan', 'staff', 'specialties', 'improve', 'workshop'].includes(world.panel))
    panel('counter')
  else panel('')
}

export function advance(count: number, dx: number, dy: number) {
  const before = world
  if (dx || dy) path = []
  for (let i = 0; i < count; i++) {
    const p = path[0],
      prev = world
    world = step(world, dx, dy, p)
    if (p && world.x === p.x && world.y === p.y) {
      path.shift()
      if (!path.length && visit) {
        inspect()
        break
      }
    } else if (p && prev.x === world.x && prev.y === world.y) stop()
  }
  const changed =
    world.jobs !== before.jobs ||
    world.town?.craft.jobs !== before.town?.craft.jobs ||
    world.tickets !== before.tickets ||
    world.service !== before.service ||
    world.panel !== before.panel
  if (
    changed ||
    Math.floor(world.tick / 30) !== Math.floor(before.tick / 30) ||
    nearby(world) !== nearby(before)
  ) {
    if (before.panel !== world.panel) replace(world)
    else projectWorld()
  }
  if (changed || world.tick - lastAttempt >= 100) void checkpoint()
}
