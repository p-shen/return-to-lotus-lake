import { landing } from '../sim/lakeside'
import { lakeArt, lakeCrops } from '../square/lakeArt'
import { shopOpen, hours, occupants } from '../sim/townLife'
import { townGrowth } from '../sim/pastimes'
import { isBuilding, growthSpots, type GrowthKey } from '../square/architecture/plan'
import { useSettings } from '../game/settings'
import { useState } from 'react'
import { calendar, townArt } from '../sim/calendar'
import { time, minute } from '../content'
import { followGuide, walkToStreet } from '../game/session'
import { neighborsAtHome, streetCast, village, nearby, route, type Point } from '../sim/map'
import {
  type Address,
  neighborhood,
  west,
  isStop,
  gates,
  gateKeys,
  walkingSpeed,
  doors,
  streetFree,
  streetPoint,
} from '../sim/streets'
import { availableTales, issue } from '../sim/tales'
import { isCourt, isPier } from '../sim/courts'
import { StoryLink } from '../tales/Stories'
import type { World } from '../sim/model'
import { Icon } from './Icons'

const pins: Record<Address, [number, number, Parameters<typeof Icon>[0]['name']]> = {
  counter: [233, 464, 'pot'],
  terrace: [315, 542, 'table'],
  supplier: [466, 490, 'basket'],
  garden: [112, 330, 'sprout'],
  allotment: [1088, 349, 'sprout'],
  bench: [170, 850, 'bench'],
  bindery: [1288, 347, 'book'],
  bridge: [90, 697, 'bridge'],
  landing: [711, 945, 'boat'],
  bank: [827, 608, 'lotus'],
  joinery: [859, 486, 'tools'],
  noodleHouse: [995, 483, 'pot'],
  roastery: [1135, 487, 'cup'],
  quay: [538, 644, 'boat'],
  camphor: [667, 395, 'tree'],
  pavilion: [1451, 122, 'bell'],
  loom: [1461, 415, 'home'],
  kiln: [1095, 134, 'home'],
  teaIsle: [1425, 883, 'cup'],
  nets: [115, 947, 'home'],
  cottage: [335, 941, 'home'],
  bamboo: [165, 156, 'home'],
  hill: [1404, 262, 'music'],
  school: [330, 142, 'book'],
  tailor: [376, 327, 'cloth'],
  brewer: [1228, 141, 'cup'],
  screen: [793, 98, 'film'],
  gallery: [1108, 746, 'bench'],
  binderHome: [1319, 465, 'home'],
  boatHome: [985, 929, 'home'],
  northFerry: [399, 635, 'boat'],
  southFerry: [403, 813, 'boat'],
}
const pos = (x: number, y: number) => ({ left: x / 15.36 + '%', top: y / 10.24 + '%' })
function painting(w: World) {
  return '/art/' + townArt(calendar(w).season) + '.webp'
}
export function Vignette({ id, w }: { id: Address; w: World }) {
  const [, , x, y, width, height] = doors[id]
  return (
    <div
      className="town-vignette"
      style={{
        backgroundImage: 'url(' + painting(w) + ')',
        backgroundPosition:
          Math.max(0, Math.min(100, ((x + width / 2) / 15.36 - 50) * 1.255 + 50)) +
          '% ' +
          (y + height / 2) / 10.24 +
          '%',
      }}
    >
      {isStop(id) && (
        <span
          aria-hidden
          className="village-portrait"
          style={{
            backgroundPosition:
              (neighborsAtHome[id][1] % 5) * 25 +
              '% ' +
              (neighborsAtHome[id][1] >= 5 ? '100%' : '0%'),
          }}
        />
      )}
    </div>
  )
}
export function TownMap({ w }: { w: World }) {
  const [id, set] = useState<Address>(nearby(w)?.id ?? 'camphor')
  const place = village.find((p) => p.id === id)!
  const people = streetCast(w)
    .filter((a) => a.id === id)
    .map((a) => (a.moving ? a.name + ' (on the way)' : a.name))
  people.push(...occupants(w, id))
  const stars = availableTales(w)
    .filter((e) => !issue(w, e.arc, e.beat))
    .map((e) => e.site)
  const road = [w as Point, ...route(w, place.approach)]
  const pace = useSettings((s) => s.pace)
  const minutes = Math.ceil(
    (pace *
      road.reduce(
        (s, p, i) =>
          i ? s + Math.hypot(p.x - road[i - 1].x, p.y - road[i - 1].y) / walkingSpeed : 0,
        0,
      )) /
      minute,
  )
  const [a, b] = pins[id]
  return (
    <div className="town-book">
      <div
        className="atlas"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          const end = streetPoint(
            ((e.clientX - box.left) / box.width) * 1536,
            ((e.clientY - box.top) / box.height) * 1024,
          )
          if (streetFree(end.x, end.y, gateKeys(w))) walkToStreet(end)
        }}
      >
        <img
          src={painting(w)}
          alt="Lotus Lake. Breakfast by the north ferry, the cinema up the hill, a stone bridge to the west and Willow promenade to the east."
        />
        <svg aria-hidden viewBox="0 0 1536 1024">
          {lakeCrops
            .filter((c) => !c.market)
            .map((crop) => {
              const id = lakeArt(w, crop)
              return (
                id && (
                  <image
                    key={id}
                    href={'/art/' + id + '.webp'}
                    x={crop.x}
                    y={crop.y}
                    width={crop.width}
                    height={crop.height}
                  />
                )
              )
            })}
          {(Object.keys(growthSpots) as GrowthKey[])
            .filter((key) => townGrowth(w)[key])
            .map((key) => {
              const { x, y } = growthSpots[key]
              return (
                <image
                  key={key}
                  href={'/art/growth-' + key + '-' + calendar(w).season + '.webp'}
                  x={x - 55}
                  y={y - 69}
                  width={110}
                  height={100}
                />
              )
            })}
          <path
            d="M400 656 Q458 728 403 814"
            fill="none"
            stroke="#fff"
            strokeDasharray="6 9"
            strokeWidth="5"
          />
          {gates.map((g) => (
            <g key={g.id}>
              {gateKeys(w) & g.bit ? (
                <path
                  d={'M' + g.x + ' ' + g.y + 'V' + g.top}
                  stroke="#fff8c9"
                  fill="none"
                  strokeWidth="11"
                />
              ) : (
                <path
                  d={'M' + (g.x - 14) + ' ' + (g.y - 24) + 'h28'}
                  stroke="#ab3244"
                  strokeWidth="9"
                />
              )}
            </g>
          ))}
          {['#492d16', '#fff3a2'].map((stroke, i) => (
            <polyline
              key={stroke}
              points={road.map((p) => [p.x - west, p.y].join(',')).join(' ')}
              fill="none"
              stroke={stroke}
              strokeLinejoin="round"
              strokeWidth={i ? 6 : 11}
              strokeDasharray={i ? '10 10' : undefined}
            />
          ))}
          <path
            d={'M' + (place.approach.x - west) + ' ' + place.approach.y + ' L' + a + ' ' + b}
            stroke="#ffedaa"
            strokeWidth="4"
            strokeDasharray="6 7"
          />
        </svg>
        {village.map((site) => {
          const [u, v, icon] = pins[site.id]
          return (
            <button
              key={site.id}
              style={pos(u, v)}
              className={
                'atlas-pin' +
                (id === site.id ? ' chosen' : '') +
                (isStop(site.id)
                  ? ' hamlet'
                  : isCourt(site.id) || isPier(site.id)
                    ? ' gathering'
                    : '')
              }
              aria-label={'Walk to ' + site.name}
              title={site.name}
              onFocus={() => set(site.id)}
              onPointerEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
              onClick={(e) => {
                e.stopPropagation()
                followGuide(site.id)
              }}
            >
              <Icon name={icon} />
              {stars.includes(site.id) && <b className="story-star">✦</b>}
            </button>
          )
        })}
        <span className="atlas-you" style={pos(w.x - west, w.y)} aria-label="You are here" />
      </div>
      <div className="atlas-copy">
        <div>
          <p className="kicker">Lotus Lake · {time(w.tick)}</p>
          <h2>Town map</h2>
        </div>
        <Vignette id={id} w={w} />
        <section aria-live="polite">
          <h3>{place.name}</h3>
          <small>
            {neighborhood(place.approach) === place.name
              ? 'Lotus pond'
              : neighborhood(place.approach)}
            {stars.includes(id) && ' · ✦ Story'}
            {id === 'northFerry' && landing(w) && ' · Fresh lotus seeds until 14:00'}
            {isBuilding(id) && ' · ' + (shopOpen(w, id) ? 'Open ' : 'Closed · ') + hours(id)}
          </small>
          <p>
            {id === 'tailor' && w.town!.courts.tailor
              ? 'The Linen gate is open. Walk through to the school.'
              : id === 'brewer' && w.town!.courts.brewer
                ? 'The Pear gate is open. Follow the orchard path to Market lane.'
                : place.text}
          </p>
          {!!people.length && <b>{Array.from(new Set(people)).join(' · ')}</b>}
        </section>
        <button onClick={() => followGuide(id)}>
          <Icon name="arrow" />
          {minutes ? 'Walk there · ~' + minutes + ' min' : 'Visit here'}
        </button>
        <div className="atlas-tip">
          <span className="atlas-you" /> You · Gold pins mark gatherings and ferries. Choose a pin
          to walk there.
        </div>
        <StoryLink w={w} />
      </div>
    </div>
  )
}
