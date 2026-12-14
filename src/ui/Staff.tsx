import { CookButton } from './Cook'
import { recorded } from '../sim/menu'
import { drinks, methods, wage, time, minute } from '../content'
import { act, panel } from '../game/session'
import { starts } from '../sim/demand'
import type { World } from '../sim/model'

export function Staff({ w }: { w: World }) {
  const last = [...w.ledger].reverse().find((e) => e.kind === 'sale' && e.actor === 'player')
  return (
    <>
      <p className="kicker">Courtyard staff</p>
      <h2>{w.helper.hired ? 'A pair of steady hands' : 'Meet the assistant'}</h2>
      {!w.helper.hired ? (
        <>
          <blockquote>
            “I’ve been watching how you fold the parcels. Show me a ticket and I’ll take the next
            morning shift.”
          </blockquote>
          {last && (
            <p>
              Your example · {last.detail} · {last.delta} coins
            </p>
          )}
          <p>
            Agree to {wage} coins per shift. Set aside the wage when you open and pay it on closing,
            even if you close early.
          </p>
          <button onClick={() => act({ type: 'hire' })}>Show ticket and hire</button>
        </>
      ) : (
        <>
          <p>
            Ready for pickup, packing and payment. I’ll use your exact recipes. Please prepare the
            food before I start.
          </p>
          {drinks
            .filter((id) => recorded(w, id))
            .map((drink) => (
              <div className="row line" key={drink}>
                <span>
                  {methods[drink].name} · {methods[drink].duration} min
                </span>
                {w.helper[drink] ? (
                  <b>Trained</b>
                ) : (
                  <button className="soft" onClick={() => act({ type: 'train', drink })}>
                    Teach {methods[drink].name}
                  </button>
                )}
              </div>
            ))}
          <p>Drinks I haven’t learned will stay off the board during my shift.</p>
          <button onClick={() => panel('plan')}>Plan service</button>
          <CookButton w={w} />
        </>
      )}
    </>
  )
}

export function Cover({ w }: { w: World }) {
  const { coverage, duration } = w.plan
  const end = starts(w) + minute * (coverage === 'hour' ? 60 : duration)
  return (
    <>
      <label>
        Counter coverage
        <select
          aria-label="Counter coverage"
          value={coverage}
          onChange={(e) =>
            act({ type: 'coverage', coverage: e.target.value as World['plan']['coverage'] })
          }
        >
          <option value="self">I’ll serve</option>
          <option value="full">Assistant · full service</option>
          <option value="hour">Assistant · first hour</option>
        </select>
      </label>
      {coverage !== 'self' && (
        <p className="notice">
          Assistant until {time(end)} · {wage} coins reserved on opening. All listed items covered.
          Prepared food only.
        </p>
      )}
    </>
  )
}
