import { recoverFooting } from './sim/streets'
import { oldDoor } from './sim/oldStreet'
import Dexie, { type Table } from 'dexie'
import { z } from 'zod'
import { worldSchema, type World } from './sim/model'

const envelope = z.strictObject({
  version: z.literal(2),
  revision: z.int().nonnegative(),
  world: worldSchema,
})
type Snapshot = { version: 2; revision: number; world: World }

export function encode(world: World, revision: number): string {
  return JSON.stringify(envelope.parse({ version: 2, revision, world }))
}

export function decode(raw: string | undefined): Snapshot | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw)
    // Version 1 has no second neighborhood. Migrate on a copy. The original
    // stays in its slot until the next successful, revision-checked checkpoint.
    if (
      data?.version === 1 &&
      data.world &&
      typeof data.world === 'object' &&
      !('town' in data.world)
    ) {
      data.version = 2
      data.world.town = null
    }
    if (data?.version === 2 && data.world?.town && !Object.hasOwn(data.world.town, 'courts')) {
      const at = oldDoor(data.world.x, data.world.y)
      if (at) Object.assign(data.world, at)
    } else if (
      data?.version === 2 &&
      data.world?.town &&
      Number.isFinite(data.world.x) &&
      Number.isFinite(data.world.y)
    ) {
      const at = recoverFooting(data.world)
      if (at) Object.assign(data.world, at)
    }
    const parsed = envelope.safeParse(data)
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
