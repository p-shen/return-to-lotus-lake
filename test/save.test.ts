import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { begun as newGame, walk } from './play'
import { step } from '../src/sim/world'
import { openLake, load, save, recover, decode, encode } from '../src/save'

let db: ReturnType<typeof openLake>
beforeEach(() => {
  db = openLake(crypto.randomUUID())
})
afterEach(async () => {
  await db.delete()
})

describe('local save book', () => {
  test('a walk survives reload, restoring time, position and inspection together', async () => {
    let world = newGame()
    for (let i = 0; i < 45; i++) world = step(world, 1, 0)
    world = { ...walk(world, 'bench'), panel: 'inspect' }
    expect(await load(db)).toMatchObject({ status: 'empty', revision: 0 })
    expect(await save(db, world, 0)).toEqual({ status: 'saved', revision: 1 })
    db.close()
    await db.open()
    expect(await load(db)).toMatchObject({ status: 'loaded', revision: 1, world })
    expect(decode(encode(world, 1))?.world).toEqual(world)
  })

  test('stale tabs cannot overwrite the winning snapshot, even under a race', async () => {
    const other = openLake(db.name)
    try {
      const a = newGame(),
        b = step(a, 1, 0)
      const result = await Promise.all([save(db, a, 0), save(other, b, 0)])
      expect(result.map((r) => r.status).sort()).toEqual(['conflict', 'saved'])
      const expected = result[0].status === 'saved' ? a : b
      expect(await load(other)).toMatchObject({ status: 'loaded', revision: 1, world: expected })
    } finally {
      other.close()
    }
  })

  test.each(['{', '{"version":99,"revision":20}', '{}'])(
    'protect unreadable slot %s and offer a recoverable backup',
    async (raw) => {
      const a = newGame()
      await save(db, a, 0)
      await save(db, step(a, 1, 0), 1)
      await db.slots.put(raw, 'current')
      expect(await load(db)).toMatchObject({ status: 'blocked', backup: a })
      expect((await save(db, a, 2)).status).toBe('blocked')
      expect(await db.slots.get('current')).toBe(raw)
      expect((await recover(db, raw, a)).status).toBe('saved')
      expect(await load(db)).toMatchObject({ status: 'loaded', world: a })
      expect(await db.slots.get('quarantine')).toBe(raw)
    },
  )

  test('invalid ticks and a player inside the counter cannot be imported', () => {
    const a = JSON.parse(encode(newGame(), 1))
    expect(decode(JSON.stringify({ ...a, world: { ...a.world, tick: 28801 } }))).toBeNull()
    expect(decode(JSON.stringify({ ...a, world: { ...a.world, x: 240, y: 200 } }))).toBeNull()
    expect(decode('{')).toBeNull()
  })

  test('a write failure keeps the previous good save and returns an actionable error', async () => {
    const initial = newGame()
    await save(db, initial, 0)
    db.slots.hook('updating', () => {
      throw new Error('Disk full')
    })
    expect((await save(db, step(initial, 1, 0), 1)).status).toBe('error')
    expect(await load(db)).toMatchObject({ revision: 1, world: initial })
  })
})
