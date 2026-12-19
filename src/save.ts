import { outdoors, recoverFooting, gateKeys } from './sim/streets'
import { free, nearby, places, townPlaces, village, type Point } from './sim/map'
import courtyard from './maps/courtyard.json'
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

// The old Tiled collision rectangles left thin strips of walkable space
// beside the supplier, the tables and the canal. Only admit points that
// were legal under the old rules, and preserve any open conversation.
const oldWalls = [
  ...places.filter((p) => p.id !== 'terrace'),
  ...courtyard.layers.find((l) => l.name === 'collision')!.objects,
]
function recoverLane({ x, y }: Point) {
  if (free(x, y)) return
  const canal = x >= 960
  if (canal ? x < 1028 || x > 1835 || y < 225 || y > 343 : x < 90 || x > 914 || y < 169 || y > 456)
    return
  if (
    (canal ? townPlaces : oldWalls).some(
      (p) =>
        Math.hypot(
          Math.max(0, p.x - x, x - p.x - p.width),
          Math.max(0, p.y - y, y - p.y - p.height),
        ) <= 10,
    )
  )
    return
  const site = nearby({ x, y })
  for (let d = 1; d <= 10; d++) {
    for (const v of [y + d, y - d]) {
      if (free(x, v) && nearby({ x, y: v }) === site) return { x, y: v }
    }
  }
  return site?.approach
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
    const w = data?.world
    if (data?.version !== 2 || !Number.isFinite(w?.x) || !Number.isFinite(w?.y)) return null
    const { x, y } = w
    if (!outdoors(w)) {
      const at = recoverLane(w)
      if (at) Object.assign(w, at)
    } else if (w.town) {
      const at = Object.hasOwn(w.town, 'courts') ? recoverFooting(w) : oldDoor(w.x, w.y)
      if (at) Object.assign(w, at)
    }
    const parsed = envelope.safeParse(data)
    if (parsed.success) return parsed.data
    // The new front doors can intercept an older visit even on unchanged
    // ground. Retry only a pre-interior save within its original reach.
    if (
      w.town &&
      w.panel &&
      !w.town.room &&
      Object.hasOwn(w.town, 'courts') &&
      !Object.hasOwn(w.town, 'pastimes') &&
      outdoors(w) &&
      free(w.x, w.y, gateKeys(w))
    ) {
      for (const { approach, id } of village) {
        if (
          id === 'boatHome' ||
          id === 'binderHome' ||
          Math.hypot(approach.x - x, approach.y - y) >= 31
        )
          continue
        const resumed = envelope.safeParse({ ...data, world: { ...w, ...approach } })
        if (resumed.success) return resumed.data
      }
    }
    return null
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
