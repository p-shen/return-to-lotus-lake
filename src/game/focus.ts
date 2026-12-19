import { useLayoutEffect, useRef } from 'react'
import type { useHud } from './session'

const commands = 'button:enabled:not(.cross),select:enabled,input:enabled,summary'
const keyFor = (el: Element) => el.getAttribute('aria-label') || el.textContent || ''

// Panels replace their elements when navigating. Remember a label, never a detached DOM node.
export function useGameFocus({ mode, ready, world: w }: ReturnType<typeof useHud.getState>) {
  const memory = useRef(new Map<string, string>())
  const ticket = w.tickets[0]
  const screen = mode !== 'live' ? mode : w.panel || 'walk'
  const action =
    ticket && !w.panel ? [ticket.id, ticket.actor, ticket.packed, ticket.cup].join('/') : ''
  useLayoutEffect(() => {
    if (!ready || screen === 'loading') return
    const root = document.querySelector<HTMLElement>('.game')
    if (!root) return
    const dialog = root.querySelector<HTMLElement>('[role=dialog]')
    const choices = [...(dialog ?? root).querySelectorAll<HTMLElement>(commands)]
    const previous = memory.current.get(screen)
    const target = choices.find((el) => keyFor(el) === previous && el.getClientRects().length)
    const first = dialog
      ? choices[0]
      : root.querySelector<HTMLElement>('footer .center button:enabled')
    const focus = screen === 'walk' && action ? first : (target ?? first)
    if (focus) {
      focus.focus({ preventScroll: true })
      if (dialog && focus.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom) {
        focus.scrollIntoView({ block: 'nearest' })
      }
    }
    const remember = (e: Event) => {
      // Pointer clicks can activate buttons without firing focusin in WebKit.
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>(commands) : null
      if (el && !el.closest('header') && !el.closest('.ticket') && !el.closest('details')) {
        memory.current.set(screen, keyFor(el))
      }
    }
    // Some browsers skip every button when tabbing. Keep the open sheet's full
    // controls in page order, including the close and pause controls at the edge.
    const navigate = (event: KeyboardEvent) => {
      if (!dialog || event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return
      const stops = [
        ...dialog.querySelectorAll<HTMLElement>(commands),
        ...dialog.querySelectorAll<HTMLElement>('.cross:enabled'),
        ...root.querySelectorAll<HTMLElement>('header button:enabled'),
      ].filter((el) => el.getClientRects().length)
      if (!stops.length) return
      const index = stops.findIndex((el) => el === document.activeElement)
      const start = index < 0 && event.shiftKey ? 0 : index
      const next = (start + (event.shiftKey ? -1 : 1) + stops.length) % stops.length
      event.preventDefault()
      stops[next].focus()
    }
    root.addEventListener('keydown', navigate)
    root.addEventListener('focusin', remember)
    root.addEventListener('click', remember, true)
    return () => {
      root.removeEventListener('keydown', navigate)
      root.removeEventListener('focusin', remember)
      root.removeEventListener('click', remember, true)
    }
  }, [
    ready,
    screen,
    w.town?.tales.active?.page,
    w.trial?.stage,
    w.town?.lesson?.stage,
    w.town?.people.encounter?.step,
    w.town?.family.step,
    w.town?.table.plan?.joined,
    w.town?.craft.guide?.stage,
    action,
  ])
}
