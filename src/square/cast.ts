import { hosts } from './wardrobe'
import { minute } from '../content'
import { district, hostPoint, marketHosts, streetCast, type Point } from '../sim/map'
import type { World } from '../sim/model'
import { cookSpot, meetingSpot, residents, roles } from '../sim/people'
import { grandmaPlace, localPlace } from '../sim/routines'
import type { Address } from '../sim/streets'

type LocalFigure = Point & {
  working: boolean
  coat: number
  site?: Address
  name: string
  seated?: boolean
}

const coats = [0xcd6651, 0x555798, 0xeea929, 0x845088, 0x6c873e, 0x4480a2, 0xb64a70]

export function localsFor(w: World): LocalFigure[] {
  const here = district(w)
  const figures: LocalFigure[] = []
  function add(name: string, { x, y }: Point, site: Address, seated = false, variant = 0) {
    if (district({ x, y }) !== here) return
    // Stable guest colours follow the ticket from queue to table.
    const seed = name.charCodeAt(0) + name.length + variant
    const coat = hosts[name] ?? coats[seed % coats.length]
    // In the painted view kitchen staff were cropped at the waist. Put
    // their feet behind the solid 3D worktop so faces clear the steamers.
    if (here === 'courtyard' && site === 'counter' && y === 287) y = 255
    const working =
      site === 'counter' && (name === 'Grandma' || (name === 'Assistant' && !!w.shift))
    figures.push({ x, y, working, coat, site, name, seated })
  }

  if (here === 'town') {
    for (const p of streetCast(w)) {
      add(p.name, p, p.id, p.id === 'gallery', p.frame)
    }
    return figures
  }

  if (w.town) {
    for (const host of marketHosts) {
      const spot = hostPoint(w, host)
      if (spot) add(host.name, spot, spot.id)
    }
    for (const who of residents) {
      const spot = meetingSpot(w, who)
      add(roles[who], spot, spot.location)
    }
    const cook = cookSpot(w)
    add('Cook', cook, cook.location)
    const buyer = localPlace(w, 'regular')
    if (buyer) add('Regular', buyer, buyer.location)
    const spot = grandmaPlace(w)
    add('Grandma', spot, spot.location, spot.location === 'terrace')
    if (spot.location === 'bridge') {
      add('Neighbor', { x: 1399, y: 399 }, 'bridge')
      add('Walker', { x: 1484, y: 400 }, 'bridge')
    }
  } else if (w.story.lotus || w.panel === 'inspect' || w.day > 1) {
    add('Grandma', { x: 670, y: 194 }, 'bench')
  } else if (w.household.usual) {
    add('Grandma', { x: 594, y: 336 }, 'bench')
  } else {
    add('Grandma', { x: w.shift ? 232 : 292, y: 287 }, 'counter')
  }

  const after = w.town && localPlace(w, 'assistant')
  if (w.shift) add('Assistant', { x: 292, y: 287 }, 'counter')
  else if (after) add('Assistant', after, after.location)
  else if (w.successful >= 2 && !w.helper.hired) add('Assistant', { x: 458, y: 284 }, 'counter')

  if (here !== 'courtyard') return figures
  add('Supplier', { x: 187, y: 416 }, 'supplier')
  for (const [i, ticket] of w.tickets.entries()) {
    add(ticket.guest, { x: 246 + i * 42, y: 355 + i * 26 }, 'counter')
  }
  const stools = [634, 716, 796, 876]
  for (const { seat, guest, at } of w.seats) {
    // The last two minutes are reserved for clearing the table.
    if (w.tick - at < 20 * minute) add(guest, { x: stools[seat], y: 377 }, 'terrace', true)
  }
  return figures
}
