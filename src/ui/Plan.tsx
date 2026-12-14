import { atOpening } from '../sim/world'
import { calendar } from '../sim/calendar'
import { installed } from '../sim/equipment'
import { Cover } from './Staff'
import { forecast } from '../sim/forecast'
import { act } from '../game/session'
import type { World } from '../sim/model'
import {
  items,
  openProblem,
  available,
  stockFor,
  priceOf,
  product,
  starts,
  covered,
  dueToday,
  guestReturns,
} from '../sim/demand'
import { amount, allot, freePortions } from '../sim/production'
import { recorded } from '../sim/menu'
import { isDrink, isCraftDrink, teas, coffees, methods, minute, time, coins } from '../content'
import { Icon } from './Icons'

export function Household({ w }: { w: World }) {
  const count = amount(allot(w, 'tuanzi', 3, true))
  if (!w.household.usual) return null
  return (
    <div className="line">
      <h3>The basket by the door</h3>
      <p>Usual breakfast · Two tuanzi for home. Sometimes a tea for the walk.</p>
      {w.preorder ? (
        <p>
          <b>
            Day {w.preorder.day} · 3 promised · {freePortions(w, 'tuanzi')} free
          </b>
          <br />
          Open in the morning for their 18-coin pickup.
        </p>
      ) : w.household.request ? (
        <>
          <blockquote>
            “We’ve a guest coming tonight. Could I collect three for breakfast tomorrow?”
          </blockquote>
          {count < 3 ? (
            <p>Set aside three fresh portions. Food made yesterday won’t keep until tomorrow.</p>
          ) : (
            w.service && <p>Close today’s service before making a promise.</p>
          )}
          <div className="actions">
            <button disabled={count < 3 || !!w.service} onClick={() => act({ type: 'promise' })}>
              Promise 3 · 18 coins
            </button>
            <button className="soft" onClick={() => act({ type: 'decline' })}>
              Maybe next time
            </button>
          </div>
        </>
      ) : (
        w.household.visited && <p>Three at home when their guest visits.</p>
      )}
    </div>
  )
}

function Estimate({ w }: { w: World }) {
  const { tickets, visits, sales, inputs, wages, operating, delayed, player } = forecast(w)
  const sign = operating > 0 ? '+' : operating < 0 ? '−' : ''
  return (
    <section className="estimate" aria-label="Service estimate">
      <div className="row">
        <b>
          Estimate · {tickets} {tickets === 1 ? 'ticket' : 'tickets'}
        </b>
        <b className={operating < 0 ? 'loss' : ''}>
          {sign}
          {coins(Math.abs(operating))} after costs
        </b>
      </div>
      <small>
        {sales} sales · {coins(inputs)} ingredients · {wages} wages
      </small>
      {delayed > 0 && (
        <p className="loss">
          {delayed} still waiting at close. Try a longer shift or a smaller menu.
        </p>
      )}
      {w.plan.coverage === 'hour' && player > 0 && (
        <p>
          Return for {player} {player === 1 ? 'ticket' : 'tickets'} after the first hour.
        </p>
      )}
      <details>
        <summary>Visitor preferences</summary>
        <small>
          Includes batches already cooking and the time your assistant needs. Assumes prompt service
          when you’re at the counter.
        </small>
        {visits.map((v) => (
          <div key={v.at} className="forecast-visit">
            <b>
              {time(v.at)} · {v.guest}
            </b>
            <small>{v.reason}</small>
            <span>{v.waiting ? 'Unfinished' : v.order || 'Would pass'}</span>
          </div>
        ))}
      </details>
    </section>
  )
}

const names = { tuanzi: 'Tuanzi', bun: 'Scallion bun', tea: 'Tea', coffee: 'Coffee' }
export function Plan({ w }: { w: World }) {
  const { board, period, duration } = w.plan
  const start = starts(w)
  const ready = atOpening(w)
  const issue = openProblem(ready)
  return (
    <>
      <p className="kicker">Service plan · Time paused</p>
      <h2>The chalkboard</h2>
      <div className="row choices">
        <label>
          Period
          <select
            aria-label="Service period"
            value={period}
            onChange={(e) =>
              act({
                type: 'period',
                period: e.target.value === 'morning' ? 'morning' : 'afternoon',
              })
            }
          >
            <option value="morning">Morning · 07–11</option>
            <option value="afternoon">Afternoon · 13–16</option>
          </select>
        </label>
        <label>
          Length
          <select
            aria-label="Service length"
            value={duration}
            onChange={(e) => act({ type: 'duration', minutes: Number(e.target.value) })}
          >
            {[1, 2, 3].map((h) => (
              <option key={h} value={h * 60}>
                {h} hour{h > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>
      {guestReturns(w) && !w.anchors.morning && (
        <p className="notice">
          The household’s holiday guest is back. They’d like three tuanzi at up to 6 coins each, or
          two if that’s what you have.
        </p>
      )}
      {calendar(w).festival && !w.anchors.afternoon && (
        <p className="notice">
          Holiday afternoon · Six more diners hope for tuanzi at 6 coins or less. When all four
          seats fill, they’ll take their food to the bridge.
        </p>
      )}
      {calendar(w).rain && (
        <p className="notice">
          {installed(w, 'canopy')
            ? 'Four covered seats · A traveler may stop in for morning tea.'
            : 'Rain · Takeaway only today. An awning would keep the tables open.'}
        </p>
      )}
      <div className="plan-grid">
        <div>
          {w.recipes.length > 1 && (
            <label>
              Bun on the menu
              <select
                value={w.plan.bun}
                onChange={(e) =>
                  act({ type: 'bun', method: e.target.value === 'light' ? 'light' : 'generous' })
                }
              >
                <option value="light">Light</option>
                <option value="generous">Generous</option>
              </select>
            </label>
          )}
          {w.town && w.town.learned.length > 1 && (
            <label>
              Today’s specialty
              <select
                value={w.plan.special}
                onChange={(e) =>
                  act({ type: 'special', method: e.target.value as typeof w.plan.special })
                }
              >
                {w.town.learned.map((id) => (
                  <option key={id} value={id}>
                    {methods[id].name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {(['tea', 'coffee'] as const).map((slot) => {
            const options = (slot === 'tea' ? teas : coffees).filter((id) => recorded(w, id))
            if (options.length === 1) return null
            return (
              <label key={slot}>
                {slot === 'tea' ? 'Tea' : 'Coffee'} on the menu
                <select
                  aria-label={(slot === 'tea' ? 'Tea' : 'Coffee') + ' on the menu'}
                  value={w.plan[slot]}
                  onChange={(e) =>
                    act({ type: 'drink', method: e.target.value as (typeof w.plan)[typeof slot] })
                  }
                >
                  {options.map((id) => (
                    <option key={id} value={id}>
                      {methods[id].name} · {stockFor(ready, id)}
                    </option>
                  ))}
                </select>
              </label>
            )
          })}
          <div className="board-head">
            <span>Item · at opening</span>
            <span>Offer</span>
            <span>Price</span>
          </div>
          {items(w).map((item) => {
            const m = product(w, item),
              line = board[item],
              now = stockFor(w, m),
              stock = stockFor(ready, m),
              listed = available(ready, m)
            const name = item === 'special' || isCraftDrink(m) ? methods[m].name : names[item]
            const unit = priceOf(w, m)
            const portions = isDrink(m) ? [] : allot(ready, m, listed)
            const margins = portions.map(
              (h) => unit * 100 - ready.lots.find((l) => l.id === h.lot)!.cost,
            )
            const min = margins.length ? Math.min(...margins) : unit * 100 - methods[m].cost
            const max = margins.length ? Math.max(...margins) : min
            const margin = coins(min) + (max > min ? '–' + coins(max) : '')
            return (
              <div key={item} className="board-row">
                <strong>
                  {name} · {stock}
                </strong>
                <select
                  aria-label={name + ' quantity'}
                  value={line.limit}
                  onChange={(e) => act({ type: 'menu', item, limit: Number(e.target.value) })}
                >
                  <option value="99">All</option>
                  <option value="0">Off</option>
                  {Array.from(
                    {
                      length: Math.max(8, Math.min(98, stock), line.limit === 99 ? 0 : line.limit),
                    },
                    (_, i) => (
                      <option value={i + 1} key={i}>
                        {i + 1}
                      </option>
                    ),
                  )}
                </select>
                <select
                  aria-label={name + ' price'}
                  value={line.price}
                  onChange={(e) => act({ type: 'menu', item, price: Number(e.target.value) })}
                >
                  {[-1, 0, 1].map((d) => (
                    <option key={d} value={d}>
                      {methods[m].price + d} · {['Low', 'Usual', 'High'][d + 1]}
                    </option>
                  ))}
                </select>
                <small>
                  {now !== stock && (
                    <>
                      {now} now · {stock} by {time(start)} ·{' '}
                    </>
                  )}
                  {!covered(ready, m)
                    ? 'Untrained · off board during shift'
                    : listed
                      ? listed +
                        ' listed · +' +
                        margin +
                        ' each before wages · ' +
                        (line.price > 0
                          ? 'Fewer buyers'
                          : line.price < 0
                            ? 'More affordable'
                            : 'Regular price')
                      : !stock
                        ? 'Sold out · off board'
                        : 'Off board'}
                </small>
              </div>
            )
          })}
        </div>
        <div className="totals">
          {w.helper.hired && <Cover w={w} />}
          {dueToday(w) && (
            <p className="notice">
              Household pickup · 3 tuanzi held for 18 coins, separate from the board.
            </p>
          )}
          {w.preorder?.day === w.day && !dueToday(w) && (
            <p className="notice">
              Opening in the afternoon will miss the household pickup. Switch to morning to serve
              their order.
            </p>
          )}
          {!issue && <Estimate w={ready} />}
          {issue ? (
            <p className="notice">{issue}</p>
          ) : (
            <button onClick={() => act({ type: 'open' })}>
              Open at {time(start)} · until {time(start + duration * minute)}
              <Icon name="arrow" />
            </button>
          )}
        </div>
      </div>
    </>
  )
}
