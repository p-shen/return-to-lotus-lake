import { lastCrossing, morningEnd, night, time } from '../content'
import { followGuide } from '../game/session'
import { calendar, gatherings } from '../sim/calendar'
import { inTown, nearby, places, townPlaces, type allSites } from '../sim/map'
import { residents, roles, whereabouts, cookSpot } from '../sim/people'
import { locals, localPlace } from '../sim/routines'
import { seatsOpen } from '../sim/table'
import type { World } from '../sim/model'
import { stories } from './Routines'
import { Icon } from './Icons'

type Site = (typeof allSites)[number]['id']

function company(w: World, id: Site) {
  const names: string[] = []
  if (w.town) {
    for (const who of locals)
      if (who !== 'supplier' && localPlace(w, who)?.location === id) names.push(stories[who].name)
    for (const who of residents) if (whereabouts(w, who) === id) names.push(roles[who])
    if (cookSpot(w).location === id) names.push('Cook')
  } else if (id === 'bench' && (w.story.lotus || w.day > 1)) names.push('Grandma')
  else if (id === 'counter' && w.day === 1 && !w.story.lotus && !w.household.usual)
    names.push('Grandma')
  if (id === 'counter' && (w.shift || (!w.helper.hired && w.successful >= 2)))
    names.push('Assistant')
  return names.join(' · ')
}
function idea(w: World) {
  if (w.tick === night) return 'Rest at Home when you’re ready. Your work will keep until morning.'
  if (w.service) {
    if (w.tickets.some((t) => t.actor === 'player'))
      return 'Finish your ticket at the counter before heading out.'
    if (!w.shift) return 'The counter is yours. Pick up tickets there, or close for the day.'
    return (
      'Your assistant has the counter until ' +
      time(w.shift.until) +
      '. The ledger keeps a record while you’re away.'
    )
  }
  if (w.town) {
    const { season } = calendar(w)
    if (seatsOpen(w, 'bridge'))
      return gatherings[season] + ' is on today. Meet the neighbors at the stone bridge.'
    if (w.tick > lastCrossing) return 'The lane is quiet now. You can go Home from either side.'
    return inTown(w)
      ? 'Try the allotment for a harvest, or stop by the water to see what’s in season.'
      : 'The counter holds the recipe book and workshop. The supplier brings both staples and local produce.'
  }
  if (w.story.meal)
    return 'You can follow the canal from Home whenever you’re ready for a change of season.'
  if (w.awayReceipt && w.story.lotus)
    return 'Grandma has saved you a place at supper. Join her from Home.'
  if (!w.household.usual && w.tick < morningEnd)
    return 'Try a batch of tuanzi at the counter, then plan a morning service. A regular buys two to take home.'
  if (!w.story.lotus)
    return 'Bring your appetite to the lakeside bench. Grandma has a bowl of fresh lotus seeds.'
  if (!w.recipes.length)
    return 'Gather scallions from the kitchen garden, then try folding buns at the counter.'
  if (!w.helper.hired)
    return w.successful >= 2
      ? 'Someone at the counter is looking for work.'
      : 'After two services with a sale, you’ll have a chance to hire an assistant.'
  return 'Teach the assistant a drink at the counter, plan a covered service and take a walk during the rush.'
}

export function Guide({ w }: { w: World }) {
  const street = inTown(w)
  const { season } = calendar(w)
  const area = street ? 'canal' : 'courtyard'
  const painting = '/art/' + area + (season === 'summer' ? '' : '-' + season) + '.webp'
  const near = nearby(w)
  return (
    <>
      <p className="kicker">
        <Icon name="clock" />
        {time(w.tick)} · Paused
      </p>
      <h2>{street ? 'Canal map' : 'Courtyard map'}</h2>
      <div className="walk-map">
        <img
          src={painting}
          alt=""
          onError={(e) => {
            e.currentTarget.hidden = true
          }}
        />
        <span
          aria-hidden
          className="here"
          style={{ left: ((w.x % 960) / 960) * 100 + '%', top: (w.y / 540) * 100 + '%' }}
        />
        {(street ? townPlaces : places).map(({ id, name }) => {
          const people = company(w, id)
          return (
            <button
              key={id}
              className={'map-' + id}
              aria-label={'Walk to ' + name + (people ? ', ' + people : '')}
              onClick={() => followGuide(id)}
            >
              {name}
              {people && <small>{people}</small>}
            </button>
          )
        })}
      </div>
      <p className="map-key">
        <b>{near ? 'You’re at the ' + near.name.toLowerCase() : 'You’re on the lane'}.</b> Choose a
        place to walk there.
      </p>
      <p>{idea(w)}</p>
      <div className="note">
        Arrows or WASD to walk · E to visit · Esc to go back or pause
        {w.town && w.tick <= lastCrossing && <> · M to cross after closing the map</>}
      </div>
    </>
  )
}
