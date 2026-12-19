import { pastimesSchema } from './pastimes'
import { roomSchema } from './rooms'
import { courtSchema } from './courts'
import { localStops } from './streets'
import { laneSchema } from './marketLane'
import { talesSchema } from './tales'
import { routinesSchema, visitingSchema } from './routines'
import { standingSchema } from './delivery'
import { cartSchema } from './cart'
import { cookSchema } from './cook'
import { tableSchema } from './table'
import { familySchema } from './family'
import { peopleSchema } from './people'
import { craftSchema } from './processing'
import { fixtures } from './equipment'
import { landSchema, familyLand } from './land'
import { specialties } from '../content'
import { z } from 'zod'

export const townState = z.strictObject({
  pastimes: pastimesSchema,
  room: roomSchema.optional(),
  courts: courtSchema,
  memories: z
    .partialRecord(
      z.enum(localStops),
      z.strictObject({ day: z.int().positive(), choice: z.union([z.literal(0), z.literal(1)]) }),
    )
    .default({}),
  lane: laneSchema,
  tales: talesSchema,
  since: z.int().positive(),
  land: landSchema.default(familyLand),
  craft: craftSchema,
  people: peopleSchema,
  family: familySchema,
  table: tableSchema,
  cook: cookSchema,
  cart: cartSchema,
  standing: standingSchema,
  routines: routinesSchema,
  visiting: visitingSchema,
  improvements: z.array(z.enum(Object.keys(fixtures) as (keyof typeof fixtures)[])).default([]),
  learned: z.array(z.enum(specialties)).max(specialties.length).default([]),
  lesson: z
    .strictObject({ method: z.enum(specialties), stage: z.int().min(0).max(2) })
    .nullable()
    .default(null),
})
export type Town = z.infer<typeof townState>
export function startTown(day: number): Town {
  return townState.parse({ since: day })
}
