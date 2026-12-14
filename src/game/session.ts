import { create } from 'zustand'
import { createClock } from '../runtime'
import { openLake, load, save, encode, recover, decode } from '../save'
import { newGame, step, nearby, type World } from '../sim/world'

type Mode = 'loading' | 'resume' | 'pause' | 'live' | 'conflict' | 'blocked' | 'error' | 'restore'
type Hud = {
  world: World
  mode: Mode
  ready: boolean
  status: string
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
  unsaved: false,
}))
export const current = () => world

export function mode(next: Mode, status = '') {
  held.clear()
  clock.pause('overlay', next !== 'live')
  useHud.setState({ mode: next, status, world })
}

function replace(w: World) {
  held.clear()
  world = w
  clock.pause('panel', !!world.panel)
  useHud.setState({ world })
}

export async function boot() {
  const result = await load(db)
  if (result.status === 'blocked') {
    blocked = result.raw
    mode('blocked')
  } else if (result.status === 'error') {
    mode('error', 'This browser could not open the save book.')
  } else if (result.status === 'loaded') {
    revision = result.revision
    lastSaved = result.world
    replace(result.world)
    mode('resume')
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
  useHud.setState({ unsaved: true })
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

export function download() {
  const raw = blocked ?? encode(world, revision)
  const link = document.createElement('a')
  link.download = 'lotus-lake-' + revision + '.json'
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
    revision = result.revision
    blocked = undefined
    lastSaved = target
    replace(target)
    mode('resume')
  } else if (result.status === 'error') {
    mode('error', 'Could not restore the selected save.')
  } else mode('conflict')
}
export function cancelRestore() {
  mode(blocked !== undefined ? 'blocked' : 'pause')
}
export function panel(next: World['panel']) {
  if (useHud.getState().mode !== 'live') return
  replace({ ...world, panel: next })
  void checkpoint()
}
export function inspect() {
  if (!world.panel && nearby(world)) panel('inspect')
}
export function advance(count: number, dx: number, dy: number) {
  const before = world
  for (let i = 0; i < count; i++) world = step(world, dx, dy)
  if (
    Math.floor(world.tick / 30) !== Math.floor(before.tick / 30) ||
    nearby(world) !== nearby(before)
  ) {
    useHud.setState({ world })
  }
  if (world.tick - lastAttempt >= 100) void checkpoint()
}
