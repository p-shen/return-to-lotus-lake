import { expect, test } from 'vitest'
import { calendar } from '../src/sim/calendar'
import { closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { encode } from '../src/save'
import { hire, play, reload, restock, staffed, steam, tick, until, walk } from './play'
import { counter } from './next'

// Live route from an empty save, including two solo services and the handover.
function openTown() {
  const early = walk(staffed(hire()), 'bench')
  const hello = play(early, { type: 'panel', page: 'inspect' }, { type: 'lotus', choice: 'talk' })
  const paid = until(play(reload(hello), { type: 'panel', page: '' }), (w) => !w.service)
  const meal = play(
    paid,
    { type: 'panel', page: 'home' },
    { type: 'supper' },
    { type: 'stool' },
    { type: 'pass' },
    { type: 'linger' },
  )
  return play(meal, { type: 'rest' }, { type: 'panel', page: 'home' }, { type: 'explore' })
}

test('two full years of a modest one-hour shop preserve margins, family memories and every payment across saves', () => {
  let current = counter(openTown())
  const original = current
  const money = new Set<string>()
  const seasons = new Set<string>()
  let rain = 0,
    snow = 0,
    groups = 0
  for (let morning = 0; morning < 64; morning++) {
    const today = calendar(current)
    seasons.add(today.season)
    rain += Number(today.rain)
    snow += Number(today.snow)
    groups += Number(today.festival)
    const before = current.cash
    const warm = steam(restock(restock(current, 'kit'), 'tea', 2))
    const plan = play(warm, { type: 'coverage', coverage: 'full' })
    const prediction = forecast(plan)
    let working = play(plan, { type: 'open' }, { type: 'cross' })
    // Vary the interruption across arrivals, brewing, receipts and wage settlement.
    const offset = (morning * 89) % 1710
    working = reload(tick(working, offset))
    if (morning % 5 === 0) {
      const stopped = play(working, { type: 'panel', page: 'guide' })
      expect(tick(stopped, 200)).toBe(stopped)
      working = play(reload(stopped), { type: 'panel', page: '' })
    }
    const done = until(working, (w) => !w.service)
    const result = closeBooks(done)
    expect(prediction).toMatchObject({ sales: 30, tickets: 4, wages: 10, operating: 1000 })
    expect(result).toMatchObject({
      sales: 30,
      purchases: 10,
      inputs: 1000,
      wages: 10,
      cashChange: 10,
      operating: 1000,
    })
    expect(done.cash).toBe(before + 10)
    const receipts = done.ledger.filter(
      (e) => e.day === done.day && (e.kind === 'sale' || e.kind === 'wage'),
    )
    expect(receipts).toHaveLength(5)
    for (const entry of receipts) {
      expect(entry.actor).toBe('helper')
      expect(entry.playerZone).toBe('canal')
      expect(money.has(entry.key)).toBe(false)
      money.add(entry.key)
    }
    current = reload(play(done, { type: 'rest' }))
  }
  expect([seasons.size, rain, snow, groups]).toEqual([4, 12, 4, 16])
  expect(calendar(current)).toMatchObject({ year: 3, day: 1, season: 'summer' })
  expect(current.history).toHaveLength(30)
  expect(current.ledger).toHaveLength(7 * 7)
  expect(current.cash - original.cash).toBe(640)
  expect(current.awayReceipt).toEqual(original.awayReceipt)
  expect(current.story.meal).toEqual(original.story.meal)
  expect(current.shelf).toBe(false)
  expect(current.town?.improvements).toHaveLength(0)
  expect(current.town?.people.bond).toBeNull()
  expect(encode(current, 1).length).toBeLessThan(50000)
})
