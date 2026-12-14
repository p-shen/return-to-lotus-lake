import { z } from 'zod'

export const townState = z.strictObject({ since: z.int().positive() })
export type Town = z.infer<typeof townState>
export function startTown(day: number): Town {
  return { since: day }
}
