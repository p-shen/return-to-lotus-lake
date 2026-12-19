import { Appointment } from '../tales/Gate'
import { Tomorrow } from './Delivery'
import { CookButton } from './Cook'
import { JoinTable } from './Table'
import { FamilyButton } from './GrowingUp'
import { TownBook } from './People'
import { anyWork } from '../sim/processing'
import { NextChapter } from './Canal'
import { FamilyNotes, Invitation } from './Family'
import { minute, coins, time, lanterns, countLabel } from '../content'
import { act, panel } from '../game/session'
import { closeBooks, spendable } from '../sim/economy'
import type { Summary, World } from '../sim/model'
import { allSites } from '../sim/map'

const expense = (n: number) => (n ? '−' + n : '0')

function Result({ s }: { s: Summary }) {
  return (
    <div className="result">
      <div>
        <div className="row">
          Sales <b>{s.sales}</b>
        </div>
        <div className="row">
          Ingredients used <b>{expense(s.inputs / 100)}</b>
        </div>
        <div className="row">
          Wages paid <b>{expense(s.wages)}</b>
        </div>
        {s.loss > 0 && (
          <div className="row">
            Expired stock <b>−{coins(s.loss)}</b>
          </div>
        )}
        <div className="row subtotal">
          Operating result <b>{coins(s.operating)}</b>
        </div>
      </div>
      <div>
        <div className="row">
          Opening cash <b>{s.closing - s.cashChange}</b>
        </div>
        <div className="row">
          Stock bought <b>{expense(s.purchases)}</b>
        </div>
        <div className="row">
          Improvements <b>{expense(s.improvements)}</b>
        </div>
        <div className="row subtotal">
          Cash change{' '}
          <b>
            {s.cashChange > 0 ? '+' : ''}
            {s.cashChange}
          </b>
        </div>
      </div>
    </div>
  )
}

export function Ledger({ w }: { w: World }) {
  const assistant = w.ledger.filter(
    (e) => e.day === w.day && e.kind === 'sale' && e.actor === 'helper',
  )
  return (
    <>
      <p className="kicker">
        Day {w.day} · {countLabel(w.cash, 'coin')}
      </p>
      <h2>Shop ledger</h2>
      <Result s={closeBooks(w)} />
      {w.shift && (
        <p className="notice">
          {w.shift.wage} reserved until {time(w.shift.until)} · {spendable(w)} spendable
        </p>
      )}
      <p className="note">
        Buying supplies changes cash today. Their cost follows each portion until it sells or
        expires.
      </p>
      {assistant.length > 0 && (
        <div className="line">
          <b>Assistant report</b> · {assistant.length} paid ·{' '}
          {assistant.reduce((s, e) => s + e.delta, 0)} coins
        </div>
      )}
      <CookButton w={w} />
      <button className="soft" onClick={() => panel('recipes')}>
        Recipe book
      </button>
      <FamilyNotes w={w} />
      <TownBook w={w} />
      <h3>Recent entries</h3>
      <p className="note">Each entry shows who handled it and where you were at the time.</p>
      {!w.ledger.length && <p>Your first sale or purchase will appear here.</p>}
      <div className="entries">
        {w.ledger
          .slice()
          .reverse()
          .map((e) => (
            <section className="line" key={e.key}>
              <div className="row">
                <b>{e.detail}</b>
                <span>
                  {e.delta > 0 ? '+' : ''}
                  {countLabel(e.delta, 'coin')}
                </span>
              </div>
              <small>
                Day {e.day} · {time(e.tick)} ·{' '}
                {e.actor === 'cook' ? 'Cook' : e.actor === 'helper' ? 'Assistant' : 'You'} ·{' '}
                {allSites.find((p) => p.id === e.playerZone)?.name ??
                  (e.playerZone === 'town'
                    ? 'Lotus Lake'
                    : e.playerZone === 'market'
                      ? 'Market lane'
                      : e.playerZone === 'canal'
                        ? 'Canal lane'
                        : e.playerZone === 'lane'
                          ? 'Waterside lane'
                          : 'Courtyard')}
                {e.cost ? ' · Cost ' + coins(e.cost) : ''}
              </small>
            </section>
          ))}
      </div>
      {!!w.visits.length && (
        <details>
          <summary>Today’s visitors</summary>
          {w.visits.map((v) => (
            <div className="row" key={v.at}>
              <b>
                {time(v.at)} · {v.name}
              </b>
              {v.reason}
            </div>
          ))}
        </details>
      )}
      {!!w.history.length && (
        <details>
          <summary>Daily records</summary>
          {w.history
            .slice()
            .reverse()
            .map((s) => (
              <div key={s.day} className="line">
                <b>
                  Day {s.day} · {s.closing} at close
                </b>
                <Result s={s} />
              </div>
            ))}
        </details>
      )}
    </>
  )
}

export function Home({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">
        Day {w.day} · {time(w.tick)}
      </p>
      <h2>{w.tick < 660 * minute ? 'At home' : 'Home for the evening'}</h2>
      <Invitation w={w} />
      <Appointment w={w} />
      <NextChapter w={w} />
      <FamilyButton w={w} />
      <JoinTable w={w} />
      <TownBook w={w} />
      <Result s={closeBooks(w)} />
      {w.service && (
        <p>
          Resting closes the counter and releases {countLabel(w.tickets.length, 'unfinished order')}
          . {w.shift ? 'Your assistant will receive the full ' + w.shift.wage + ' coins.' : ''}
        </p>
      )}
      {w.preorder && (
        <p>
          {w.preorder.day === w.day
            ? 'Resting now will miss the household pickup.'
            : 'Tomorrow morning · 3 portions promised to the household.'}
        </p>
      )}
      <Tomorrow w={w} />
      {w.lots.some((l) => l.method !== 'pearJar' && l.born < w.day) && (
        <p>Stored portions from yesterday expire tonight.</p>
      )}
      {w.lots.some((l) => l.method === 'pearJar' && l.born < w.day) && (
        <p>Unsold jars from yesterday return to the pantry tonight.</p>
      )}
      {anyWork(w) && <p>Running batches will pick up at 06:00 tomorrow.</p>}
      <div className="actions">
        <button onClick={() => act({ type: 'rest' })}>Rest until morning</button>
        <button className="soft" onClick={() => panel('')}>
          {w.tick < 660 * minute ? 'Back to the day' : 'Stay up'}
        </button>
        {w.town && !w.service && w.preorder?.day !== w.day && w.tick < 360 * minute && (
          <button className="soft" onClick={() => act({ type: 'lunch' })}>
            Wait for lunch · 12:00
          </button>
        )}
        {!w.service && w.preorder?.day !== w.day && w.tick < lanterns && (
          <button className="soft" onClick={() => act({ type: 'dusk' })}>
            Wait for lanterns · {time(lanterns)}
          </button>
        )}
      </div>
    </>
  )
}
