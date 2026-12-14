import { expect, test } from 'vitest'
import { methods, minute } from '../src/content'
import { decode } from '../src/save'
import { apply } from '../src/sim/world'
import { closeBooks } from '../src/sim/economy'
import { forecast } from '../src/sim/forecast'
import { available, product } from '../src/sim/demand'
import { play, reload, staffed, until, serve, steam, restock, begun } from './play'
import { counter, summer, processBatch, visit } from './next'

function leaves() {
  const garden = play(visit(summer(), 'allotment'), { type: 'reap', plot: 'tea' })
  return counter(play(visit(garden, 'landing'), { type: 'shore' }, { type: 'gather' }))
}
test('two yellowing stages before the final sort. A separately trained assistant can serve a cup while the owner is away', () => {
  const base = leaves()
  const trial = play(
    base,
    { type: 'panel', page: 'workshop' },
    { type: 'study', method: 'yellowTea' },
  )
  const once = play(
    trial,
    { type: 'guide', step: 0 },
    { type: 'guide', step: 1 },
    { type: 'guide', step: 2 },
  )
  expect(apply(once, { type: 'process', method: 'yellowTea' })).toBe(once)
  const job = play(
    reload(once),
    { type: 'guide', step: 3 },
    { type: 'guide', step: 4 },
    { type: 'process', method: 'yellowTea' },
  )
  expect(job.town?.land.basket.leaves).toBe(1)
  const ready = play(
    job,
    { type: 'wait' },
    { type: 'drink', method: 'yellowTea' },
    { type: 'period', period: 'afternoon' },
  )
  expect(ready.stock.yellowTea).toBe(4)
  expect(ready.stock.tea).toBe(base.stock.tea)
  expect(product(ready, 'tea')).toBe('yellowTea')
  expect(available(ready, 'tea')).toBe(0)
  const untrained = play(ready, { type: 'coverage', coverage: 'full' })
  expect(available(untrained, 'yellowTea')).toBe(0)
  const trained = play(untrained, { type: 'train', drink: 'yellowTea' })
  expect(available(trained, 'yellowTea')).toBe(4)
  const plan = forecast(trained)
  expect(plan.tickets).toBeGreaterThanOrEqual(2)
  const away = play(trained, { type: 'open' }, { type: 'cross' })
  const brew = until(away, (w) => w.jobs.some((j) => j.method === 'yellowTea'))
  expect(brew.jobs[0].cost).toBe(50)
  const paid = until(reload(brew), (w) => !w.service)
  expect(paid.stock.yellowTea).toBe(4 - plan.tickets)
  expect(paid.ledger.find((e) => e.kind === 'sale' && e.detail.includes('Yellow tea'))?.actor).toBe(
    'helper',
  )
  expect(closeBooks(paid)).toMatchObject({ inputs: 50 * plan.tickets, sales: plan.sales })
  expect(reload(paid)).toEqual(paid)
})
test('a foraged herb goes into its own blend. A cancelled brew leaves one costed cup and cannot create free ingredients', () => {
  const w = processBatch(leaves(), 'herbTea')
  expect(w.town?.land.basket.herbs).toBe(0)
  const pending = play(w, { type: 'panel', page: 'workshop' })
  expect(apply(pending, { type: 'study', method: 'yellowTea' })).toBe(pending)
  const open = play(
    w,
    { type: 'wait' },
    { type: 'drink', method: 'herbTea' },
    { type: 'period', period: 'afternoon' },
    { type: 'open' },
  )
  const first = until(open, (s) => s.tickets.some((t) => !!t.drink))
  const id = first.tickets.find((t) => !!t.drink)!.id
  const brewing = play(first, { type: 'accept', id }, { type: 'brew', id }, { type: 'cancel', id })
  const cup = until(reload(brewing), (s) => !!s.cups.herbTea)
  expect(cup.stock.herbTea).toBe(3)
  expect(cup.cups.herbTea).toBe(1)
  const after = reload(play(cup, { type: 'rest' }))
  expect(after.cups.herbTea).toBe(0)
  expect(after.history.at(-1)!.loss).toBe(450) // 2 yesterday's tuanzi + one cup
})
test('the bought green lot supports two distinct roasts, exact stock, cancellation and one coffee line', () => {
  const first = begun()
  expect(apply(first, { type: 'drink', method: 'dawnRoast' })).toBe(first)
  const kitchen = counter(summer())
  expect(apply(kitchen, { type: 'train', drink: 'deepRoast' })).toBe(kitchen)
  const w = play(kitchen, { type: 'install', key: 'roaster' })
  const one = play(processBatch(w, 'dawnRoast'), { type: 'wait' })
  const two = play(
    processBatch(one, 'deepRoast'),
    { type: 'wait' },
    { type: 'period', period: 'afternoon' },
  )
  expect(two.cash).toBe(w.cash - 8)
  expect(two.stock).toMatchObject({ dawnRoast: 4, deepRoast: 4 })
  for (const method of ['dawnRoast', 'deepRoast'] as const) {
    const plan = play(two, { type: 'drink', method }, { type: 'menu', item: 'tea', limit: 0 })
    const opened = play(plan, { type: 'open' })
    const t = until(opened, (s) => !!s.tickets.length)
    expect(t.tickets[0].drink).toBe(method)
    const paid = serve(reload(t))
    expect(paid.ledger.at(-1)).toMatchObject({ cost: 100, delta: methods[method].price })
    expect(paid.sold.coffee).toBe(1)
    expect(available(paid, 'coffee')).toBe(0)
    const fraud = structuredClone(t)
    fraud.plan.coffee = 'coffee'
    expect(decode(JSON.stringify({ version: 2, revision: 2, world: fraud }))).toBeNull()
  }
})
test('reach estate espresso through service earnings and a grown green harvest, with a trained extraction', () => {
  let w = counter(summer())
  for (let i = 0; i < 4; i++) {
    const day = steam(restock(restock(w, 'kit'), 'tea', 2))
    const sales = until(staffed(day), (s) => !s.service)
    w = play(sales, { type: 'rest' })
  }
  const equipped = play(
    w,
    { type: 'install', key: 'glasshouse' },
    { type: 'install', key: 'roaster' },
    { type: 'install', key: 'press' },
  )
  const water = play(
    visit(equipped, 'allotment'),
    { type: 'tend', plot: 'coffee' },
    { type: 'rest' },
  )
  const damp = visit(water, 'allotment')
  const next = play(damp, { type: 'rest' })
  const beans = counter(play(visit(next, 'allotment'), { type: 'reap', plot: 'coffee' }))
  const start = processBatch(beans, 'espresso')
  expect(start.town?.land.basket.green).toBe(0)
  const ready = play(
    reload(start),
    { type: 'wait' },
    { type: 'drink', method: 'espresso' },
    { type: 'train', drink: 'espresso' },
    { type: 'period', period: 'afternoon' },
    { type: 'menu', item: 'tea', limit: 0 },
  )
  const ticket = until(staffed(ready), (s) => s.jobs.some((j) => j.method === 'espresso'))
  expect(ticket.jobs[0].ready - ticket.tick).toBe(minute * methods.espresso.duration)
  const paid = until(reload(ticket), (s) => s.service?.sold === 1)
  expect(paid.ledger.at(-1)).toMatchObject({ kind: 'sale', cost: 50, actor: 'helper', delta: 6 })
})
