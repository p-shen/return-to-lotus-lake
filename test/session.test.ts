import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { openLake, load } from '../src/save'
import {
  act,
  advance,
  boot,
  checkpoint,
  current,
  mode,
  preview,
  ready,
  restore,
} from '../src/game/session'

test('restoring an earlier walk starts the five-second checkpoint interval at the restored time', async () => {
  const reader = openLake()
  try {
    await boot()
    ready()
    act({ type: 'handover' })
    advance(25, 1, 0)
    const morning = current()
    advance(350, 0, 0)
    mode('pause')
    await checkpoint(true)
    expect(await load(reader)).toMatchObject({ status: 'loaded', world: { tick: 375 } })

    preview(morning)
    await restore()
    mode('live')
    advance(100, 0, 1)
    expect(current().tick).toBe(125)
    await expect
      .poll(() => load(reader))
      .toMatchObject({
        status: 'loaded',
        world: { tick: 125, x: current().x, y: current().y },
      })
  } finally {
    reader.close()
  }
})
