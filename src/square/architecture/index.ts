import type { Address } from '../../sim/streets'
import type { Season } from '../../sim/calendar'
import { displays } from './seasonal'
import type { Flavor } from '../flavors'
import { studio } from './form'
import { shell, facade } from './facades'
import { cutaway, dedicated } from './rooms'
import { roomPlan } from './plan'

// Small interiors share the shop's exact floor, back wall and windows.
// Dedicated rooms have their own stage beyond the front door.
export function furnish(site: Address) {
  const plan = roomPlan(site)
  const art = studio()
  if (plan.cutaway) {
    art.at(0, -0.242, 1.12, 0, () => {
      shell(art, site, plan.width)
      cutaway(art, site)
    })
  } else art.at(0, -0.061, 0, 0, () => dedicated(art, site))
  return art.finish()
}

export function storefront(
  site: Address,
  label: string,
  flavor: Flavor,
  close = false,
  season: Season = 'summer',
  festival = false,
) {
  const art = studio(flavor)
  const w =
    site === 'noodleHouse'
      ? 7.2
      : site === 'brewer'
        ? 7.55
        : site === 'joinery'
          ? 8.35
          : site === 'tailor'
            ? 6.5
            : 7.5
  art.at(0, 0, 1.12, 0, () => {
    shell(art, site, w)
    facade(art, site, w, label, close)
    displays(art, site, w, season, festival)
  })
  const model = art.finish()
  model.userData.width = w
  model.userData.depth = 5.4
  return model
}
