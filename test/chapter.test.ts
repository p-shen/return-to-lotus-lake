import { expect, test } from 'vitest'
import { minute } from '../src/content'
import { availableScenes, breakfastLine } from '../src/sim/story'
import { zone } from '../src/sim/map'
import { closeBooks } from '../src/sim/economy'
import { apply, newGame, step, type World } from '../src/sim/world'
import {
  begun,
  hire,
  play,
  reload,
  restock,
  serve,
  staffed,
  steam,
  tick,
  until,
  walk,
} from './play'

const sleep = (w: World) => play(w, { type: 'rest' })
const close = (w: World) => play(w, { type: 'close' })
const firstOrder = (w: World) => serve(until(play(w, { type: 'open' }), (s) => !!s.tickets.length))
const bench = (w: World) => play(walk(w, 'bench'), { type: 'panel', page: 'inspect' })
const home = (w: World) => play(w, { type: 'panel', page: 'home' })
function join(w: World) {
  const seated = play(home(w), { type: 'supper' }, { type: 'stool' })
  expect(reload(seated)).toEqual(seated)
  expect(tick(seated, 21600)).toEqual(seated)
  return play(seated, { type: 'pass' })
}

test('time with Grandma has no cash threshold and a choice cannot be overwritten', () => {
  expect(availableScenes(newGame(), 'grandma')).toEqual(['handover'])
  const w = begun()
  expect(availableScenes(w, 'grandma')).toContain('lotus')
  expect(apply(w, { type: 'lotus', choice: 'talk' })).toBe(w)
  const a = play(bench(w), { type: 'lotus', choice: 'talk' })
  expect(a.story.lotus).toEqual({ choice: 'talk', day: 1 })
  expect(a.cash).toBe(w.cash)
  expect(a.successful).toBe(0)
  expect(reload(a)).toEqual(a)
  const again = bench(a)
  expect(apply(again, { type: 'lotus', choice: 'quiet' })).toBe(again)
  expect(availableScenes(again, 'grandma')).not.toContain('supper')
  expect(availableScenes(hire(), 'grandma')).not.toContain('supper')
})

test('neither booking nor a paid sale beside the assistant counts as leaving', () => {
  const a = walk(play(bench(hire()), { type: 'lotus', choice: 'talk' }), 'counter')
  const open = staffed(a)
  const sold = until(open, (s) => !!s.service?.sold)
  expect(sold.awayReceipt).toBeNull()
  const visitor = home(close(sold))
  expect(apply(visitor, { type: 'supper' })).toBe(visitor)
  expect(apply(visitor, { type: 'pass' })).toBe(visitor)
})

// Follow ordinary interactions in the reference order. The second run inserts ten
// mornings off, a walk on the lane, and extra time between the receipt and supper.
function chapter(delay: number, restore: boolean) {
  const snapshot = (w: World) => (restore ? reload(w) : w)
  let start = begun()
  for (let i = 0; i < delay; i++) start = sleep(start)
  const first = close(firstOrder(steam(start)))
  expect(first.household.usual).toBe(2)
  const inspected = play(walk(first, 'garden'), { type: 'panel', page: 'garden' })
  const second = close(firstOrder(sleep(inspected)))
  expect(second.household.request).toBe(true)
  const bought = restock(restock(second, 'flour'), 'kit')
  const garden = play(
    walk(bought, 'garden'),
    { type: 'bed', index: 1, action: 'plant' },
    { type: 'bed', index: 1, action: 'water' },
  )
  const harvested = play(walk(sleep(garden), 'garden'), {
    type: 'bed',
    index: 0,
    action: 'harvest',
  })
  const trial = play(
    walk(harvested, 'counter'),
    { type: 'trial', method: 'light' },
    { type: 'spread' },
    { type: 'fold', side: 'left' },
  )
  const oven = play(
    snapshot(trial),
    { type: 'fold', side: 'right' },
    { type: 'bake' },
    { type: 'wait' },
  )
  const soldBun = close(firstOrder(oven))
  expect(soldBun.ledger.at(-1)?.detail).toContain('Light scallion bun')
  const promise = play(steam(soldBun), { type: 'promise' })
  const guest = firstOrder(sleep(snapshot(promise)))
  expect(guest.household.visited).toBe(true)
  expect(guest.ledger.at(-1)?.delta).toBe(18)
  const walker = serve(until(guest, (s) => !!s.tickets.length))
  const neighbor = serve(until(walker, (s) => !!s.tickets.length))
  expect(closeBooks(neighbor).inputs).toBe(975)
  const repeated = play(close(neighbor), { type: 'batch', method: 'light' }, { type: 'wait' })
  expect(repeated.recipes).toHaveLength(1)
  const hired = play(sleep(repeated), { type: 'hire' }, { type: 'train', drink: 'tea' })
  const stock = (s: World) => steam(restock(restock(s, 'kit'), 'tea', 2))
  const practice = tick(staffed(stock(hired)), 60 * minute)
  expect(practice.awayReceipt).toBeNull()
  expect(practice.ledger.at(-1)?.kind).toBe('wage')

  const covered = staffed(stock(sleep(practice)))
  let trip = walk(covered, 'bench')
  if (delay) {
    for (let i = 0; i < 20; i++) trip = step(trip, -1, 0)
    expect(zone(trip)).toBe('lane')
  }
  const brewing = until(trip, (w) => w.tickets[0]?.cup === 'brewing')
  let after = snapshot(brewing)
  if (!delay) {
    const sharing = play(bench(after), { type: 'lotus', choice: 'quiet' })
    expect(tick(sharing, 28800)).toBe(sharing)
    expect(sharing.awayReceipt).toBeNull()
    after = play(snapshot(sharing), { type: 'panel', page: '' })
  }
  const paid = until(after, (w) => !!w.awayReceipt)
  expect(paid.awayReceipt).toMatchObject({
    actor: 'helper',
    delta: 15,
    playerZone: delay ? 'lane' : 'bench',
  })
  expect(availableScenes(paid, 'grandma').includes('supper')).toBe(!delay)
  let together = paid
  if (delay)
    together = play(bench(paid), { type: 'lotus', choice: 'talk' }, { type: 'panel', page: '' })
  const early = home(together)
  expect(apply(early, { type: 'supper' })).toBe(early)
  const finished = until(together, (w) => !w.service)
  const later = play(walk(sleep(finished), 'garden'), { type: 'bed', index: 1, action: 'harvest' })
  expect(later.stock.scallion).toBe(6)
  let dayEight = sleep(later)
  if (delay) {
    for (let i = 0; i < 10; i++) dayEight = sleep(dayEight)
    expect(dayEight.ledger).toHaveLength(0)
    expect(dayEight.awayReceipt?.delta).toBe(15)
  }
  const evening = delay ? dayEight : close(firstOrder(stock(dayEight)))
  const atTable = join(snapshot(evening))
  expect(atTable.panel).toBe('meal')
  expect(atTable.tick).toBe(720 * minute)
  expect(atTable.story.meal).toEqual({ day: delay ? 28 : 8, breakfast: delay ? null : 'player' })
  expect(atTable.shelf).toBe(false)
  expect(atTable.cash).toBe(evening.cash)
  expect(availableScenes(atTable, 'grandma')).not.toContain('supper')
  const next = sleep(snapshot(atTable))
  expect(next.story).toEqual({ ...atTable.story, breakfast: null })
  expect(next.day).toBe(atTable.day + 1)
  return atTable
}

test.each([0, 10])(
  'finish without expansion with %i extra mornings before and after, with or without reloads',
  (delay) => {
    const a = chapter(delay, false)
    expect(chapter(delay, true)).toEqual(a)
    expect(a.cash).toBe(delay ? 84 : 89)
    expect(a.awayReceipt?.tick).toBe(72 * minute)
    expect(a.history.reduce((n, day) => n + day.wages, 0)).toBe(20)
    expect(breakfastLine(a)).toContain(delay ? 'closed' : 'I opened')
  },
)

test('remember a staffed opening after closing, and allow supper even after nightfall', () => {
  const a = walk(play(bench(hire()), { type: 'lotus', choice: 'talk' }), 'counter')
  const ended = tick(walk(staffed(a), 'garden'), 28800)
  expect(ended.tick).toBe(28800)
  const meal = join(ended)
  expect(meal.tick).toBe(28800)
  expect(meal.story.meal?.breakfast).toBe('helper')
  expect(breakfastLine(meal)).toContain('assistant')
  const homeAgain = home(sleep(meal))
  expect(apply(homeAgain, { type: 'supper' })).toBe(homeAgain)
})
