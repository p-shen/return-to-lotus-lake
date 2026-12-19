import { expect, test } from 'vitest'
import { minute, night } from '../src/content'
import { lastCue } from '../src/game/sound'
import { decode, encode } from '../src/save'
import { capacity } from '../src/sim/equipment'
import { cargo } from '../src/sim/marketLane'
import { atMarket, boatSite, destination, marketPlaces, nearby, route } from '../src/sim/map'
import { apply, waitFor, type World } from '../src/sim/world'
import { counter, summer, visit } from './next'
import { begun, play, reload, restock, staffed, steam, walk } from './play'

function door(w: World, shop: (typeof marketPlaces)[number]['id']) {
  if (w.panel) w = play(w, { type: 'panel', page: '' })
  if (!atMarket(w)) w = play(w, { type: 'marketLane' })
  return play(walk(w, shop), { type: 'panel', page: shop })
}
const lamps = { type: 'sitDown', shop: 'joinery', choice: 1 } as const
const awning = { type: 'install', key: 'canopy', when: 'together' } as const

test('each door and the steps are walkable, with the merchant present only at his current mooring', () => {
  const before = begun()
  expect(apply(before, { type: 'marketLane' })).toBe(before)
  const w = summer()
  for (const from of marketPlaces) {
    expect(nearby(from.approach)?.id).toBe(from.id)
    expect(route(w, from.approach)).toEqual([])
    for (const to of marketPlaces)
      expect(route(from.approach, to.approach).at(-1)).toEqual(to.approach)
  }
  expect(nearby({ x: 1950, y: 325 })).toBeUndefined()
  expect(destination(w, 1176, 380)?.id).toBe('landing')
  const tomorrow = door(play(w, { type: 'rest' }), 'quay')
  expect(destination(tomorrow, 2190, 350)?.id).toBe('quay')
  expect(destination(tomorrow, 2054, 230)?.id).toBe('joinery')
  expect(reload(tomorrow)).toEqual(tomorrow)
})
test('a counter, a new acquaintance or a different shop cannot sell a fitting remotely', () => {
  const w = counter(summer())
  const first = door(w, 'joinery')
  for (const a of [w, first, door(play(first, lamps), 'roastery')]) expect(apply(a, awning)).toBe(a)
  const friend = play(first, lamps)
  expect(apply(friend, lamps)).toBe(friend)
  const fitted = play(reload(friend), awning)
  expect(fitted.tick - first.tick).toBe(25 * minute)
  expect(fitted.cash).toBe(w.cash - 24)
  expect(fitted.ledger.at(-1)).toMatchObject({ playerZone: 'joinery', kind: 'upgrade' })
  expect(apply(fitted, awning)).toBe(fitted)
  const early = play(fitted, { type: 'rest' })
  const next = door(early, 'joinery')
  expect(play(next, { ...lamps, choice: 0 }).town!.lane.visits.joinery).toMatchObject({
    count: 2,
    choice: 0,
  })
})
test.each(['pantry', 'shelf'] as const)(
  'one key, one payment, one morning installation of %s',
  (key) => {
    const w = play(door(summer(), 'joinery'), lamps)
    const booked = reload(play(w, { type: 'install', key, when: 'tomorrow' }))
    expect(booked.town!.lane.order).toBe(key)
    expect(capacity(booked)).toBe(capacity(w))
    expect(apply(booked, { type: 'install', key, when: 'together' })).toBe(booked)
    expect(apply(booked, { ...awning, when: 'tomorrow' })).toBe(booked)
    const forged = JSON.parse(encode(booked, 1))
    forged.world.town.lane.order = 'irrigation'
    expect(decode(JSON.stringify(forged))).toBeNull()
    const next = reload(play(booked, { type: 'rest' }))
    expect(next.town!.lane.order).toBeNull()
    expect(capacity(next)).toBe(capacity(w) + (key === 'shelf' ? 1 : 2))
    expect(next.cash).toBe(booked.cash)
    const again = reload(play(next, { type: 'rest' }))
    expect(capacity(again)).toBe(capacity(next))
    expect(again.ledger.filter((e) => e.kind === 'upgrade')).toHaveLength(1)
    const old = JSON.parse(encode(again, 1))
    delete old.world.town.lane
    expect(decode(JSON.stringify(old))?.world.town?.lane.visits).toEqual({})
  },
)
test('neither a late outing nor a repeat introduction can reset a working cook', () => {
  const place = door(summer(), 'noodleHouse')
  expect(apply(place, { type: 'introduction' })).toBe(place)
  const lunch = play(place, { type: 'sitDown', shop: 'noodleHouse', choice: 0 })
  const hired = play(lunch, { type: 'introduction' })
  expect(reload(hired).town!.cook.learned).toEqual(['tuanzi'])
  const back = door(hired, 'noodleHouse')
  expect(apply(back, { type: 'introduction' })).toBe(back)
  const late = door(waitFor(play(summer(), { type: 'marketLane' }), night - 3 * minute), 'joinery')
  expect(apply(late, lamps)).toBe(late)
})
test('the assistant rings up breakfast during a visit and a short shift cannot cover it', () => {
  const start = staffed(steam(restock(restock(counter(summer()), 'kit'), 'tea', 2)))
  const away = door(start, 'noodleHouse')
  const served = play(away, { type: 'sitDown', shop: 'noodleHouse', choice: 1 })
  expect(reload(served).ledger.slice(start.ledger.length)).toContainEqual(
    expect.objectContaining({ kind: 'sale', actor: 'helper', playerZone: 'noodleHouse' }),
  )
  const late = door(waitFor(start, start.shift!.until - 7 * minute), 'joinery')
  expect(apply(late, lamps)).toBe(late)
  expect(apply(served, { type: 'introduction' })).toBe(served)
})
test('the call is free, the boat remembers it and a tasting changes the parcel across the canal', () => {
  const shop = door(summer(), 'roastery')
  const tasted = play(shop, { type: 'sitDown', shop: 'roastery', choice: 1 })
  expect(cargo(tasted)[1].item).toBe('coffee')
  const landing = visit(tasted, 'landing')
  const reply = play(landing, { type: 'signal', choice: 1 })
  expect(lastCue(landing, reply)).toBe('call')
  expect(lastCue(reply, reload(reply))).toBeNull()
  expect(reply.cash).toBe(landing.cash)
  const paid = play(reply, { type: 'boatOrder', choice: 1 })
  expect(paid.stock.coffee).toBe(shop.stock.coffee + 1)
  expect(apply(paid, { type: 'boatOrder', choice: 0 })).toBe(paid)
  const next = door(play(paid, { type: 'rest' }), 'quay')
  expect(boatSite(next)).toBe('quay')
  expect(lastCue({ ...next, panel: '' }, next)).toBe('call')
  expect(reload(play(next, { type: 'boatOrder', choice: 0 })).town!.cart.seeds).toBe(1)
  const gone = door(waitFor(play(next, { type: 'panel', page: '' }), 660 * minute), 'quay')
  expect(apply(gone, { type: 'boatOrder', choice: 0 })).toBe(gone)
})
