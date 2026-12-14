import Dexie, { type Table } from 'dexie'
import { z } from 'zod'
import { free, type World } from './sim/world'

// World snapshots cross one boundary. An unrecognized build never becomes a new game.
const worldSchema = z
  .strictObject({
    x: z.number(),
    y: z.number(),
    tick: z.int().min(0).max(28800),
    panel: z.enum(['', 'inspect']),
  })
  .refine((w) => free(w.x, w.y))
const envelope = z.strictObject({
  version: z.literal(1),
  revision: z.int().nonnegative(),
  world: worldSchema,
})
type Snapshot = { version: 1; revision: number; world: World }

export function encode(world: World, revision: number): string {
  return JSON.stringify(envelope.parse({ version: 1, revision, world }))
}

export function decode(raw: string | undefined): Snapshot | null {
  if (!raw) return null
  try {
    const parsed = envelope.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

type Slot = 'current' | 'backup' | 'quarantine'
class LakeDB extends Dexie {
  slots!: Table<string, Slot>
  constructor(name: string) {
    super(name)
    this.version(1).stores({ slots: '' })
  }
}
export const openLake = (name = 'lotus.v1') => new LakeDB(name)
type ReadResult =
  | { status: 'loaded'; revision: number; world: World; backup?: World }
  | { status: 'empty'; revision: 0 }
  | { status: 'blocked'; raw: string; backup?: World }
  | { status: 'error' }

export async function load(db: LakeDB): Promise<ReadResult> {
  try {
    const [raw, previous] = await db.slots.bulkGet(['current', 'backup'])
    const backup = decode(previous)?.world
    if (raw === undefined && !backup) return { status: 'empty', revision: 0 }
    const current = decode(raw)
    if (!current) return { status: 'blocked', raw: raw ?? '', backup }
    return { status: 'loaded', world: current.world, revision: current.revision, backup }
  } catch {
    return { status: 'error' }
  }
}

type WriteResult =
  { status: 'saved'; revision: number } | { status: 'error' | 'blocked' | 'conflict' }
export async function save(
  db: LakeDB,
  world: World,
  expectedRevision: number,
): Promise<WriteResult> {
  try {
    const revision = expectedRevision + 1
    const next = encode(world, revision)
    return await db.transaction('rw', db.slots, async (): Promise<WriteResult> => {
      const raw = await db.slots.get('current')
      const current = decode(raw)
      if (raw !== undefined && !current) return { status: 'blocked' }
      if ((current?.revision ?? 0) !== expectedRevision) return { status: 'conflict' }
      if (raw !== undefined) await db.slots.put(raw, 'backup')
      await db.slots.put(next, 'current')
      return { status: 'saved', revision }
    })
  } catch {
    return { status: 'error' }
  }
}

// Only an explicit player choice can replace an unreadable snapshot.
export async function recover(db: LakeDB, blocked: string, world: World): Promise<WriteResult> {
  try {
    return await db.transaction('rw', db.slots, async (): Promise<WriteResult> => {
      const raw = await db.slots.get('current')
      if ((raw ?? '') !== blocked || decode(raw)) return { status: 'conflict' }
      const revision = (decode(await db.slots.get('backup'))?.revision ?? 0) + 2
      const next = encode(world, revision)
      if (raw !== undefined) await db.slots.put(raw, 'quarantine')
      await db.slots.put(next, 'current')
      return { status: 'saved', revision }
    })
  } catch {
    return { status: 'error' }
  }
}
