import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { shopNotice } from '../src/game/notices'
import { hire, play, reload, staffed, tick, until, walk } from './play'

test('a short-lived receipt comes from a sale, survives reload and stops before the next arrival', () => {
  const arriving = walk(staffed(hire()), 'bench')
  expect(shopNotice(arriving)).toBe('')
  const paid = until(arriving, (w) => !!w.awayReceipt)
  const line = 'Assistant · Household • 2 × Grandma’s tuanzi · House tea · +15 coins'
  expect(shopNotice(paid)).toBe(line)
  expect(shopNotice(reload(tick(paid, 4 * minute)))).toBe(line)
  expect(shopNotice(tick(paid, 7 * minute))).toBe('')
  expect(shopNotice(play(paid, { type: 'close' }))).toBe('')
  const next = play(paid, { type: 'close' }, { type: 'rest' })
  expect(shopNotice(staffed(next))).toBe('')
})
