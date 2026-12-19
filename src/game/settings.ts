import { create } from 'zustand'
import { z } from 'zod'

const level = z.int().min(0).max(100)
const prefs = z.strictObject({
  hints: z.boolean().optional(),
  music: level,
  ambience: level,
  reduced: z.boolean(),
  pace: z.union([z.literal(0.5), z.literal(1)]),
})
export type Settings = z.infer<typeof prefs>
const storageKey = 'lotus.preferences.1'
export function readSettings(raw: string | null, reduced: boolean): Settings {
  try {
    if (raw) return prefs.parse(JSON.parse(raw))
  } catch {
    /* The system setting still applies if local preferences cannot be read. */
  }
  return { hints: true, music: 24, ambience: 55, reduced, pace: 1 }
}
function loadPreferences() {
  let raw: string | null = null
  try {
    if (typeof window !== 'undefined') raw = window.localStorage.getItem(storageKey)
  } catch {
    /* Storage can be disabled. */
  }
  return readSettings(
    raw,
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
}
export const useSettings = create<Settings>(() => loadPreferences())
export function setPreference(change: Partial<Settings>) {
  const next = prefs.safeParse({ ...useSettings.getState(), ...change })
  if (!next.success) return
  useSettings.setState(next.data)
  try {
    localStorage.setItem(storageKey, JSON.stringify(next.data))
  } catch {
    /* Keep session preferences. */
  }
}
