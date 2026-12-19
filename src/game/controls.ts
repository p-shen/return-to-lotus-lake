import { useSettings } from './settings'
import {
  act,
  advance,
  checkpoint,
  clock,
  current,
  held,
  pressed,
  inspect,
  chatWith,
  mode,
  back,
  panel,
  useHud,
  stop,
} from './session'

export function focus() {
  stop()
  if (document.hidden || !document.hasFocus()) void checkpoint()
  clock.pause('hidden', document.hidden)
  clock.pause('blur', !document.hasFocus())
}
function key(e: KeyboardEvent) {
  if (!useHud.getState().ready) return
  const k = e.key.toLowerCase()
  if (e.type === 'keyup') {
    held.delete(k)
    return
  }
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
  if (useHud.getState().mode === 'greeting') {
    if (k === 'escape' || k === 'f') mode('live')
    return
  }
  if (k === 'escape') {
    const state = useHud.getState().mode
    if (state === 'pause') mode('live')
    else if (state === 'live') back()
  } else if (
    e.target instanceof HTMLElement &&
    e.target.matches('select,input,textarea,[contenteditable]')
  )
    return
  else if (k === 'r') {
    act({ type: current().town?.room ? 'leaveRoom' : 'enterRoom' })
  } else if (k === 't' && current().town && (!current().panel || current().panel === 'stories'))
    panel(current().panel ? '' : 'stories')
  else if (k === 'i' && (!current().panel || current().panel === 'inventory'))
    panel(current().panel ? '' : 'inventory')
  else if (k === 'c' && (!current().panel || current().panel === 'character'))
    panel(current().panel ? '' : 'character')
  else if (k === 'f' && !current().panel) chatWith()
  else if (k === 'v' && !current().panel) act({ type: 'townWalk' })
  else if (k === 'g' && (!current().panel || current().panel === 'guide'))
    panel(current().panel ? '' : 'guide')
  else if (k === 'b' && !current().panel) act({ type: 'marketLane' })
  else if (k === 'm' && !current().panel) act({ type: 'cross' })
  else if (k === 'e' && useHud.getState().mode === 'live')
    current().panel === 'inspect' ? back() : inspect()
  else if (useHud.getState().mode === 'live' && !current().panel) {
    held.add(k)
    pressed.add(k)
  }
}
const down = (a: string, b: string) =>
  Number(held.has(a) || held.has(b) || pressed.has(a) || pressed.has(b))

export function updateGame() {
  const settings = useSettings.getState()
  const n = clock.frame(performance.now(), settings.pace)

  const dx = down('d', 'arrowright') - down('a', 'arrowleft')
  const dy = down('s', 'arrowdown') - down('w', 'arrowup')
  if (clock.activeMs) {
    advance(n, dx, dy, clock.activeMs)
    pressed.clear()
  }
  const live = useHud.getState().mode === 'live'

  return { settings, n, live }
}

export function bindInput() {
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', key)
  window.addEventListener('blur', focus)
  window.addEventListener('focus', focus)
  document.addEventListener('visibilitychange', focus)
  return () => {
    window.removeEventListener('keydown', key)
    window.removeEventListener('keyup', key)
    window.removeEventListener('blur', focus)
    window.removeEventListener('focus', focus)
    document.removeEventListener('visibilitychange', focus)
  }
}
