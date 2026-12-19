import { previewName, act, followGuide, panel } from '../game/session'
import { lastCrossing, methods, minute, time } from '../content'
import { outdoors } from '../sim/streets'
import { allSites, district } from '../sim/map'
import { whereabouts } from '../sim/people'
import {
  arcs,
  availableTales,
  completed,
  finish,
  gateProblem,
  issue,
  paths,
  siteName,
  stop,
  titles,
  visits,
  windowLabel,
  type Arc,
} from '../sim/tales'
import { freePortions } from '../sim/production'
import type { Food, World } from '../sim/model'
import { Icon } from '../ui/Icons'
import { Dish } from '../ui/Dish'
import { Portrait } from '../ui/People'
import { Bowl } from './Bowl'
import { Film } from './Film'
import { Ferry } from './Ferry'
import { Gate } from './Gate'
import type { SceneProps } from './types'

type Props = { w: World }
const cast = {
  film: {
    name: 'Assistant',
    project: 'The night show',
    hook: 'Grandma keeps laughing five seconds early.',
    endings: ['The basket', 'An answer from the reeds'],
  },
  ferry: {
    name: 'Bookbinder',
    project: 'The book of crossings',
    hook: 'A schoolchild draws a ferry stop right across your garden gate.',
    endings: ['A light in the window', 'A paper ferry'],
  },
  bowl: {
    name: 'Household regular',
    project: 'The mended handle',
    hook: 'How much for Mum to be first?',
    endings: ['Spare spoons', 'A fourth chair'],
  },
}
function Face({ arc }: { arc: Arc }) {
  return arc === 'ferry' ? (
    <Portrait frame={0} />
  ) : (
    <span aria-hidden="true" className={'tale-face ' + arc} />
  )
}
function Go({ w, id }: { w: World; id: (typeof allSites)[number]['id'] }) {
  const cross = !outdoors(w) && district(w) !== district(allSites.find((p) => p.id === id)!)
  return (
    <button
      className="soft"
      disabled={cross && w.tick > lastCrossing}
      onClick={() => followGuide(id)}
    >
      <Icon name="map" />
      {cross ? 'Cross & walk to ' : 'Walk to '}
      {siteName(id)}
    </button>
  )
}
export function Stories({ w }: Props) {
  const town = w.town!,
    t = town.tales
  const done = completed(t)
  return (
    <>
      <p className="kicker">
        {previewName ? 'Preview · Separate save' : 'Town notebook'} · Day {w.day} · {time(w.tick)}
      </p>
      <h2>Stories from the canal</h2>
      <p className="note">
        Choose a place to walk there. Press <kbd>T</kbd> outside to find your next scene.
      </p>
      {arcs.map((k) => {
        const c = cast[k],
          r = t[k],
          v = visits(w, k)
        const prior =
          k === 'ferry' ? town.people.binder : town.routines[k === 'film' ? 'assistant' : 'regular']
        const today = prior && ('last' in prior ? prior.last : prior.day) === w.day
        const place =
          k === 'ferry' ? whereabouts(w, 'binder') : k === 'film' ? 'bindery' : 'landing'
        return (
          <section className="story-row" key={k}>
            <Face arc={k} />
            <div>
              <small>
                {c.name} ·{' '}
                {r.ending
                  ? 'Complete · ' + c.endings[r.ending - 1]
                  : v < 3
                    ? 'Meet on three days · ' + v + '/3'
                    : 'Visit ' +
                      (r.step + (k === 'ferry' && t.rubbing ? 2 : 1)) +
                      ' of ' +
                      finish[k]}
              </small>
              <h3>{titles[k]}</h3>
              {!r.step && <p>{c.hook}</p>}
              {k === 'film' && w.tick < 660 * minute && !w.service && w.preorder?.day !== w.day && (
                <button className="soft" onClick={() => act({ type: 'storyEvening' })}>
                  <Icon name="moon" />
                  Wait for 17:00
                </button>
              )}
              {v < 3 ? (
                <>
                  <p>
                    Start with <b>{c.project}</b>.{' '}
                    {today
                      ? 'Come back tomorrow.'
                      : k === 'ferry'
                        ? 'Find him on the map.'
                        : 'Visit after 17:00.'}
                  </p>
                  <Go w={w} id={place} />
                </>
              ) : (
                paths(t, k).map((i) => {
                  const e = stop(t, k, i),
                    problem = issue(w, k, i)
                  return (
                    <div key={i}>
                      <p>
                        <b>{e.name}</b> · {windowLabel(e)} · {e.minutes} min
                      </p>
                      {problem && <small>{problem}</small>}
                      <Go w={w} id={e.site} />
                    </div>
                  )
                })
              )}
            </div>
          </section>
        )
      })}
      <button className="soft" onClick={() => panel('home')}>
        <Icon name="home" />
        Go home
      </button>
      <section className="story-row">
        <span className="tale-face grandma" />
        <div>
          <small>Grandma · {done}/3 stories</small>
          <h3>{titles.gate}</h3>
          {t.invitation ? (
            <>
              <p>
                {t.walked
                  ? 'Walking club · Choose a route from Home before 09:00.'
                  : gateProblem(w, 10) || 'Someone’s waiting at the back gate.'}
              </p>
              <button onClick={() => panel('home')}>Visit Home</button>
            </>
          ) : (
            <>
              <p>Finish two stories. Share hotpot at the stone bridge on day 7 or 8 of a season.</p>
              {done >= 2 && <Go w={w} id="bridge" />}
            </>
          )}
        </div>
      </section>
    </>
  )
}
export function StoryLink({ w }: Props) {
  if (!w.town) return null
  return (
    <button className="soft" onClick={() => panel('stories')}>
      <Icon name="book" />
      Town stories · {completed(w.town.tales)}/3 <kbd>T</kbd>
    </button>
  )
}
export function StoryOffers({ w }: Props) {
  return availableTales(w)
    .filter((e) => e.site === w.panel)
    .map(({ arc, beat, minutes, name }) => {
      const problem = issue(w, arc, beat)
      const meal = arc === 'bowl' && beat >= 3
      const options: (Food | undefined)[] = !meal
        ? [undefined]
        : beat === 3
          ? ['noodles']
          : [...new Set(w.lots.map((l) => l.method))].filter((f) => freePortions(w, f) > 0)
      if (problem && (beat >= finish[arc] || w.service || (w.panel === 'counter' && w.openedToday)))
        return null
      return (
        <div className="story-offer" key={arc + beat}>
          <div>
            <span className="kicker">{titles[arc]}</span> · {name}
          </div>
          {problem ? (
            <small>{problem}</small>
          ) : (
            <>
              {meal && <small>Choose one free portion to share. No charge to the family.</small>}
              {!options.length && <small>Prepare a dish first.</small>}
              {options.map((dish) => {
                const n = dish ? freePortions(w, dish) : 0
                return (
                  <button
                    key={dish ?? 'visit'}
                    onClick={() => act({ type: 'beginTale', arc, beat, dish })}
                  >
                    {dish ? (
                      <>
                        <Dish method={dish} />
                        Share {methods[dish].name} · {n} → {n - 1} free
                      </>
                    ) : (
                      <>
                        <Icon name="book" />
                        {name}
                      </>
                    )}{' '}
                    · {minutes} min
                  </button>
                )
              })}
            </>
          )}
        </div>
      )
    })
}
export function Tale({ w }: Props) {
  const t = w.town!.tales,
    s = t.active!
  const { arc, beat, page } = s
  const Component = { film: Film, ferry: Ferry, bowl: Bowl, gate: Gate }[arc]
  const choose: SceneProps['choose'] = (p, detail, ending) =>
    act({ type: 'turnPage', from: page, page: p, detail, ending })
  return (
    <>
      <p className="kicker">
        {arc === 'gate' ? 'Grandma' : stop(t, arc, beat).name} · {time(w.tick)}
      </p>
      <h2>{titles[arc]}</h2>
      <div className="scene-page">
        <Component w={w} {...s} ending={arc === 'gate' ? 0 : t[arc].ending} choose={choose} />
      </div>
    </>
  )
}
