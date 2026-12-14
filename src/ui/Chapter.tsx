import { RecipeBook } from './RecipeBook'
import { Guide } from './Guide'
import { AfterVisit, Terrace, QuietBench } from './Routines'
import { Cook } from './Cook'
import { Table, SeasonPicture } from './Table'
import { tableMemory } from '../sim/table'
import { calendar } from '../sim/calendar'
import { GrowingUp, FamilyRoom } from './GrowingUp'
import { Company } from './People'
import { Workshop } from './Workshop'
import { Improvements } from './Improvements'
import { Shore } from './Land'
import { Breakfasts } from './Breakfasts'
import { Canal } from './Canal'
import { ByTheLake, Supper } from './Family'
import { Ledger, Home } from './Ledger'
import { Staff } from './Staff'
import { Garden, Supplier } from './Garden'
import { Trial } from './Craft'
import { act, back, panel } from '../game/session'
import { nearby, type World } from '../sim/world'
import { Counter } from './Cafe'
import { Plan } from './Plan'
import { Icon } from './Icons'

function Page({ w }: { w: World }) {
  const target = nearby(w)
  switch (w.panel) {
    case 'intro':
    case 'ask':
      return (
        <>
          <p className="kicker">
            <Icon name="lotus" /> Late summer · Homecoming
          </p>
          <h1>Return to Lotus Lake</h1>
          <p>
            {w.panel === 'intro'
              ? 'Grandma slides a second apron across the breakfast counter. It’s the one you left behind.'
              : 'She gestures toward the bench by the water.'}
          </p>
          <blockquote>
            {w.panel === 'intro'
              ? '“I’m glad you came home. My friends walk by the lake every morning. I’d like to go with them for a change. Would you take over the courtyard?”'
              : '“Tomorrow I’ll be waiting over there with a bowl of fresh lotus seeds. Today, let’s open together.”'}
          </blockquote>
          <div className="actions">
            <button onClick={() => act({ type: 'handover' })}>
              Take the apron <Icon name="arrow" />
            </button>
            {w.panel === 'intro' && (
              <button className="soft" onClick={() => panel('ask')}>
                Ask about her plans
              </button>
            )}
          </div>
        </>
      )
    case 'shared':
      return (
        <>
          <p className="kicker">First breakfast · {w.ledger.at(-1)?.delta} coins</p>
          <h2>Two to take home</h2>
          <p>
            The regular tucks the parcel into a basket. Grandma carries her own cup around to the
            other side of the counter.
          </p>
          <blockquote>“Remember the two at home. Some mornings there’s a visitor, too.”</blockquote>
          <div className="actions">
            <button onClick={() => panel('')}>Keep serving</button>
            <button className="soft" onClick={() => act({ type: 'close' })}>
              Close after this order
            </button>
          </div>
        </>
      )
    case 'visit':
      return <AfterVisit w={w} />
    case 'terrace':
      return <Terrace w={w} />
    case 'inspect':
      return w.town ? <QuietBench w={w} /> : <ByTheLake w={w} />
    case 'seeds':
      return <ByTheLake w={w} />
    case 'supper':
    case 'stool':
    case 'meal':
    case 'linger':
      return <Supper w={w} />
    case 'shore':
      return <Shore w={w} />
    case 'bindery':
    case 'allotment':
    case 'landing':
    case 'bridge':
    case 'bank':
      return <Canal w={w} />
    case 'garden':
      return <Garden w={w} />
    case 'supplier':
      return <Supplier w={w} />
    case 'trial':
      return <Trial w={w} />
    case 'cook':
      return <Cook w={w} />
    case 'table':
      return <Table w={w} />
    case 'family':
      return <GrowingUp w={w} />
    case 'company':
      return <Company w={w} />
    case 'workshop':
      return <Workshop w={w} />
    case 'improve':
      return <Improvements w={w} />
    case 'specialties':
      return <Breakfasts w={w} />
    case 'staff':
      return <Staff w={w} />
    case 'counter':
      return <Counter w={w} />
    case 'plan':
      return <Plan w={w} />
    case 'guide':
      return <Guide w={w} />
    case 'recipes':
      return <RecipeBook w={w} />
    case 'journal':
      return <Ledger w={w} />
    case 'home':
      return <Home w={w} />
    default:
      return (
        <>
          <p className="kicker">Around the courtyard</p>
          <h2>{target?.name}</h2>
          <p>{target?.text}</p>
        </>
      )
  }
}

export function Chapter({ w }: { w: World }) {
  const festive = w.panel === 'table' && w.town?.table.plan?.place === 'bridge'
  const room = w.panel === 'family' && w.town?.family.step !== 'outing'
  const lakeside = w.panel === 'seeds' || (w.panel === 'inspect' && !w.town)
  const supper = ['supper', 'stool', 'meal', 'linger'].includes(w.panel)
  const introduction = w.panel === 'intro' || w.panel === 'ask'
  return (
    <div
      className={
        'shade ' +
        (festive
          ? 'at-table'
          : w.panel === 'table'
            ? 'at-table home-meal'
            : room
              ? 'at-home'
              : introduction
                ? 'opening'
                : lakeside
                  ? 'story lake'
                  : supper
                    ? 'story supper'
                    : '')
      }
    >
      {room && <FamilyRoom w={w} />}
      {festive && (
        <SeasonPicture
          season={calendar(w).season}
          tick={w.town?.table.plan?.joined ? tableMemory(w, 'bridge')?.servedAt : w.tick}
        />
      )}
      {(lakeside || supper) && (
        <img
          className="painting"
          onLoad={(e) => e.currentTarget.classList.add('visible-painting')}
          onError={(e) => {
            e.currentTarget.hidden = true
          }}
          src={lakeside ? '/art/lotus.webp' : '/art/supper.webp'}
          alt={
            lakeside
              ? 'Grandma offers a brimming bowl of lotus seeds on a bench beneath the willows.'
              : 'Grandma and her grandson sit shoulder to shoulder at a crowded table overlooking the lake.'
          }
        />
      )}
      <article
        key={w.panel}
        role="dialog"
        aria-label="Courtyard"
        className={'sheet page-' + w.panel}
      >
        {!introduction && (
          <button className="cross" onClick={back} aria-label="Back">
            <Icon name="close" />
          </button>
        )}
        <Page w={w} />
      </article>
    </div>
  )
}
