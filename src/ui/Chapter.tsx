import { Staff } from './Staff'
import { Garden, Supplier } from './Garden'
import { Trial } from './Craft'
import { act, back, panel } from '../game/session'
import { nearby, type World } from '../sim/world'
import { time } from '../content'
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
    case 'garden':
      return <Garden w={w} />
    case 'supplier':
      return <Supplier w={w} />
    case 'trial':
      return <Trial w={w} />
    case 'staff':
      return <Staff w={w} />
    case 'counter':
      return <Counter w={w} />
    case 'plan':
      return <Plan w={w} />
    case 'journal':
      return (
        <>
          <p className="kicker">
            Day {w.day} · {w.cash} coins
          </p>
          <h2>Shop ledger</h2>
          {!w.ledger.length && <p>Your first handover at the counter will go here.</p>}
          {w.ledger
            .slice()
            .reverse()
            .map((e) => (
              <div className="line" key={e.key}>
                <b>
                  Day {e.day} · {time(e.tick)} · {e.actor === 'helper' ? 'Assistant' : 'You'} ·{' '}
                  {e.playerZone === 'bench' ? 'Lakeside bench' : e.playerZone}
                </b>
                <p>{e.detail}</p>
                <p>
                  {e.delta} coins · Supplies {e.cost / 100}
                </p>
              </div>
            ))}
        </>
      )
    case 'home':
      return (
        <>
          <p className="kicker">
            Day {w.day} · {time(w.tick)}
          </p>
          <h2>Home for the evening</h2>
          <p>
            {w.service ? 'Resting will close the counter and release unfinished orders. ' : ''}Any
            unfinished batches will pick up tomorrow at 06:00.
          </p>
          <button onClick={() => act({ type: 'rest' })}>Rest until morning</button>
        </>
      )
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
  const introduction = w.panel === 'intro' || w.panel === 'ask'
  return (
    <div className={'shade ' + (introduction ? 'opening' : '')}>
      <article role="dialog" aria-label="Courtyard" className={'sheet page-' + w.panel}>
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
