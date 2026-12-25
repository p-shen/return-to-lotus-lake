import type * as T from 'three'
import { landing, washingTime, type Wash } from '../sim/lakeside'
import { calendar } from '../sim/calendar'
import type { World } from '../sim/model'
import type { Address } from '../sim/streets'
import { laundry } from './laundry'
import { podBoat } from './pods'

export function lakeside(w: World, backdrop: boolean) {
  const { season } = calendar(w)
  const layers = new Map<Wash | 'pods', T.Group>()
  const lines = new Map<Wash, ReturnType<typeof laundry>>()
  let seller: ReturnType<typeof podBoat> | undefined
  const target = { site: 'northFerry' as const, hidden: false }
  function add(key: Wash | 'pods', parent: T.Group, group: T.Group) {
    layers.set(key, group)
    // The sun's shadow atlas caches stationary geometry for the entire day.
    group.traverse((m) => (m.castShadow = false))
    parent.add(group)
  }
  function hang(key: Wash, parent: T.Group) {
    const line = laundry(key, season)
    add(key, parent, line.group)
    lines.set(key, line)
  }
  function update(world: World, reduced: boolean) {
    const t = reduced ? 0 : world.tick / 20
    for (const [key, line] of lines) line.update(washingTime(world, key), t)
    if (seller) {
      const phase = landing(world)
      target.hidden = !phase
      seller.update(phase, t)
    }
  }
  return {
    layers,
    update,
    target,
    balcony(site: Address, parent: T.Group) {
      if (!backdrop && (site === 'noodleHouse' || site === 'roastery' || site === 'binderHome'))
        hang(site, parent)
    },
    shore(parent: T.Group) {
      if (backdrop) return
      hang('line', parent)
      if (season === 'summer') {
        seller = podBoat()
        add('pods', parent, seller.group)
      }
    },
  }
}
