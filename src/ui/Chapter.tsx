import { Door } from './Room'
import { Promenade, SideVisit, HomeVisit, Discovery } from './Pastimes'
import { characterArt } from '../square/characters/assets'
import { CourtVisit, CourtReply, Ferry } from './Courts'
import { isCourt, isPier } from '../sim/courts'
import { StreetVisit, StreetReply } from './StreetVisit'
import { hours, shopOpen } from '../sim/townLife'
import { isStop } from '../sim/streets'
import { StoryOffers, Stories, Tale } from '../tales/Stories'
import { Inventory, Character } from './Notebook'
import { RecipeBook } from './RecipeBook'
import { Guide } from './Guide'
import { AfterVisit, Terrace, QuietBench, StopBy } from './Routines'
import { Cook } from './Cook'
import { Table, SeasonPicture } from './Table'
import { tableMemory } from '../sim/table'
import { calendar } from '../sim/calendar'
import { GrowingUp, FamilyRoom } from './GrowingUp'
import { Company } from './People'
import { Workshop } from './Workshop'
import { Shopfront, ShopReply, Merchant, Improvements } from './Improvements'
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
  if (w.panel === 'discovery') return <Discovery w={w} />
  if (w.panel === 'binderHome' || w.panel === 'boatHome') return <HomeVisit w={w} id={w.panel} />
  if (w.panel === 'gallery') return <Promenade w={w} />
  if (isCourt(w.panel)) return <CourtVisit w={w} id={w.panel} />
  if (isPier(w.panel)) return <Ferry w={w} pier={w.panel} />
  if (isStop(w.panel)) return <StreetVisit w={w} where={w.panel} />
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
    case 'tale':
      return <Tale w={w} />
    case 'stories':
      return <Stories w={w} />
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
    case 'quay':
      return (
        <>
          <Merchant w={w} />
          <button className="soft" onClick={() => panel('')}>
            Walk on
          </button>
        </>
      )
    case 'joinery':
    case 'roastery':
    case 'noodleHouse':
      return (
        <>
          <Shopfront w={w} id={w.panel} />
          {w.panel === 'noodleHouse' && <CourtVisit w={w} id="gallery" />}
        </>
      )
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
    case 'inventory':
      return <Inventory w={w} />
    case 'character':
      return <Character w={w} />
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

// A visit started before closing can finish afterwards. Leave its reply and
// personal appointments on the sheet without offering another transaction.
function AfterHours({ w, site }: { w: World; site: NonNullable<ReturnType<typeof nearby>> }) {
  const id = site.id
  return (
    <>
      <p className="kicker">
        <Icon name="shop" /> Closed · Hours {hours(id)}
      </p>
      {id === 'quay' ? <Merchant w={w} /> : <h2>{site.name}</h2>}
      {id === 'bindery' && <StopBy w={w} />}
      {(id === 'joinery' || id === 'noodleHouse' || id === 'roastery') && (
        <ShopReply w={w} id={id} />
      )}
      {id === 'noodleHouse' && <CourtReply w={w} id="gallery" />}
      {isCourt(id) && <CourtReply w={w} id={id} />}
      {isStop(id) && <StreetReply w={w} where={id} />}
      <button className="soft" onClick={() => panel('')}>
        {w.town?.room ? 'Look around' : 'Walk on'}
      </button>
    </>
  )
}

export function Chapter({ w }: { w: World }) {
  const site = w.town && nearby(w)
  const closed = site && w.panel === site.id && !shopOpen(w, site.id)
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
          src={lakeside ? characterArt('lotus') : characterArt('supper')}
          alt={
            lakeside
              ? 'Grandma offers a brimming bowl of lotus seeds on a bench beneath the willows.'
              : 'Grandma and her grandson sit shoulder to shoulder at a crowded table overlooking the lake.'
          }
        />
      )}
      <article
        key={w.panel + (w.town?.tales.active?.page ?? '')}
        role="dialog"
        aria-label="Courtyard"
        className={'sheet page-' + w.panel}
      >
        {!introduction && w.panel !== 'tale' && (
          <button className="cross" onClick={back} aria-label="Back">
            <Icon name="close" />
          </button>
        )}
        {w.town && !closed && <Door w={w} prompt />}
        {w.town && <StoryOffers w={w} />}
        {closed ? <AfterHours w={w} site={site} /> : <Page w={w} />}
        {w.town && <SideVisit w={w} memoriesOnly={!!closed} />}
      </article>
    </div>
  )
}
