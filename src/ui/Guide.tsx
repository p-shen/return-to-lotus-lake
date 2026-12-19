import { TownMap } from './TownMap'
import { outdoors } from '../sim/streets'
import { StoryLink } from '../tales/Stories'
import { availableTales, issue } from '../sim/tales'
import { nextGoal } from '../sim/notebook'
import { lastCrossing, night, time } from '../content'
import { act, panel, followGuide } from '../game/session'
import { calendar, gatherings } from '../sim/calendar'
import {
  boatSite,
  boatEnd,
  atMarket,
  marketHosts,
  marketPlaces,
  inTown,
  nearby,
  places,
  townPlaces,
  type allSites,
} from '../sim/map'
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
    if (w.tick < boatEnd && boatSite(w) === id) names.push('Bo')
    const host = marketHosts.find((h) => h.id === id && id !== 'quay')
    if (host) names.push(host.name)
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
    if (atMarket(w))
      return w.tick >= boatEnd
        ? 'Bo has cast off. Try the shops for a visit.'
        : 'Bo’s boat is at ' +
            (boatSite(w) === 'quay' ? 'the market steps' : 'the canal landing') +
            ' until 17:00.'
    return inTown(w)
      ? 'Try the allotment for a harvest, or stop by the water to see what’s in season.'
      : 'The counter holds the recipe book and workshop. The supplier brings both staples and local produce.'
  }
  return nextGoal(w).hint
}

export function Guide({ w }: { w: World }) {
  if (outdoors(w)) return <TownMap w={w} />
  const street = inTown(w)
  const { season } = calendar(w)
  const area = street ? 'canal' : 'courtyard'
  const market = atMarket(w)
  const painting = market
    ? '/art/market.webp'
    : '/art/' + area + (season === 'summer' ? '' : '-' + season) + '.webp'
  const markers = availableTales(w).filter((e) => !issue(w, e.arc, e.beat))
  const near = nearby(w)
  return (
    <>
      <p className="kicker">
        <Icon name="clock" />
        {time(w.tick)} · Paused
      </p>
      <h2>{market ? 'Market map' : street ? 'Canal map' : 'Courtyard map'}</h2>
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
        {(market ? marketPlaces : street ? townPlaces : places).map(({ id, name }) => {
          const people = company(w, id)
          return (
            <button
              key={id}
              className={'map-' + id}
              aria-label={'Walk to ' + name + (people ? ', ' + people : '')}
              onClick={() => followGuide(id)}
            >
              {markers.some((e) => e.site === id) && (
                <span className="story-star" aria-hidden="true">
                  ✦{' '}
                </span>
              )}
              {name}
              {people && <small>{people}</small>}
            </button>
          )
        })}
      </div>
      <p className="map-key">
        <b>{near ? 'You’re at the ' + near.name.toLowerCase() : 'You’re on the lane'}.</b>{' '}
        {markers.length
          ? '✦ Story available. Choose a place to walk there.'
          : 'Choose a place to walk there.'}
      </p>
      {w.town && (
        <div className="map-stories actions">
          <button
            onClick={() => {
              act({ type: 'townWalk' })
              panel('guide')
            }}
          >
            <Icon name="map" />
            Whole town
          </button>
          <StoryLink w={w} />
        </div>
      )}
      <p>{idea(w)}</p>
      <div className="note">
        Arrows or WASD to walk · E to visit · Esc to go back or pause
        {w.town && w.tick <= lastCrossing && (
          <> · M to cross · B for {market ? 'canal' : 'market'}</>
        )}
      </div>
    </>
  )
}
