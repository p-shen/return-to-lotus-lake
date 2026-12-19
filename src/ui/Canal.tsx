import { lastCrossing, crossingMinutes, time } from '../content'
import { Merchant } from './Improvements'
import { StopBy } from './Routines'
import { MeetCook } from './Cook'
import { JoinTable } from './Table'
import { attended } from '../sim/table'
import { FamilyWalk } from './GrowingUp'
import { Neighbors } from './People'
import { Allotment, Pond, Path } from './Land'
import { calendar, seasonNames, gatherings, seasonDays } from '../sim/calendar'
import type { World } from '../sim/model'
import { act } from '../game/session'
import { Icon } from './Icons'
import { nearby } from '../sim/map'

export function NextChapter({ w }: { w: World }) {
  if (!w.story.meal) return null
  if (!w.town)
    return (
      <div className="notice">
        <h3>The long way home</h3>
        <p>“Come with me past the bridge. Our old pear tree is bearing fruit again.”</p>
        <p>
          Begin a year of eight-day seasons or stay in late summer. Keep your shop, family memories
          and promises either way. You can decide later.
        </p>
        {w.tick > lastCrossing ? (
          <p>It’s dark on the path. Come back tomorrow by {time(lastCrossing)}.</p>
        ) : (
          <>
            <button onClick={() => act({ type: 'townWalk' })}>
              Walk into town · {crossingMinutes} min <Icon name="map" />
            </button>
            <button className="soft" onClick={() => act({ type: 'explore' })}>
              Follow the canal · {crossingMinutes} min <Icon name="arrow" />
            </button>
          </>
        )}
      </div>
    )
  const { season, day, year, rain } = calendar(w)
  return (
    <div className="line">
      <h3>
        {seasonNames[season]} {day} of {seasonDays} · Year {year}
      </h3>
      <p>
        {rain ? 'Rain is watering the garden. ' : ''}
        {gatherings[season]} ·{' '}
        {day < 7
          ? 'Meet on the bridge on days 7 and 8.'
          : attended(w, 'bridge')
            ? 'You’ve joined the table this year.'
            : 'The neighbors are gathering on the bridge.'}
      </p>
    </div>
  )
}

export function Canal({ w }: { w: World }) {
  const where = nearby(w)
  const { season } = calendar(w)
  return (
    <>
      <p className="kicker">Canal lane · {seasonNames[season]}</p>
      <h2>{where?.name}</h2>
      <p>{where?.text}</p>
      <JoinTable w={w} />
      <FamilyWalk w={w} />
      <Neighbors w={w} />
      <MeetCook w={w} />
      <StopBy w={w} />
      {w.panel === 'landing' && <Merchant w={w} />}
      {w.panel === 'allotment' && <Allotment w={w} />}
      {w.panel === 'bank' && <Pond w={w} />}
      {(w.panel === 'bank' || w.panel === 'landing') && <Path w={w} />}
      <p className="note">
        The bindery and allotment face the water. The landing, bridge and lotus bank line the shore.
      </p>
      <button onClick={() => act({ type: 'panel', page: '' })}>Walk on</button>
    </>
  )
}
