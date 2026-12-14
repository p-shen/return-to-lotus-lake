import { expect, test } from 'vitest'
import { countLabel } from '../src/content'

test('item, portion and receipt labels agree with one, several and signed amounts', () => {
  expect(countLabel(1, 'portion')).toBe('1 portion')
  expect(countLabel(-1, 'coin')).toBe('-1 coin')
  expect(countLabel(0, 'kit')).toBe('0 kits')
  expect(countLabel(2, 'seed packet')).toBe('2 seed packets')
})
