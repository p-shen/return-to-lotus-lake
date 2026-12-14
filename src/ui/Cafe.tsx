import { Bakery } from './Craft'
import { methods, time, minute, morningStart, morningEnd, night } from '../content'
import { act, panel } from '../game/session'
import { busy, freePortions, spaces } from '../sim/production'
import { ticketLines, total } from '../sim/service'
import { nextEvent, type World } from '../sim/world'
import { Icon } from './Icons'

export function Wait({ w }: { w: World }) {
  const target = nextEvent(w)
  if (!Number.isFinite(target)) return null
  return (
    <button className="soft" onClick={() => act({ type: 'wait' })}>
      <Icon name="clock" />
      Wait until {time(target)}
    </button>
  )
}
export function TicketCard({ w }: { w: World }) {
  const t = w.tickets[0]
  if (!t) return null
  const id = t.id
  return (
    <div className="ticket">
      <div className="row">
        <strong>{t.guest} pickup</strong>
        <strong>{total(t)} coins</strong>
      </div>
      <p>{ticketLines(t)}</p>
      <div className="actions">
        {!t.actor ? (
          <button onClick={() => act({ type: 'accept', id })}>Accept ticket</button>
        ) : t.food && !t.packed ? (
          <button onClick={() => act({ type: 'pack', id })}>
            Pack {t.qty} · {methods[t.food].name}
          </button>
        ) : t.cup === 'reserved' && t.drink ? (
          <button disabled={busy(w, t.drink)} onClick={() => act({ type: 'brew', id })}>
            Brew {methods[t.drink].name}
          </button>
        ) : t.cup === 'brewing' ? (
          <>
            <span>Brewing…</span>
            <Wait w={w} />
          </>
        ) : (
          <button onClick={() => act({ type: 'serve', id })}>Hand over · +{total(t)}</button>
        )}
        <button className="plain" onClick={() => act({ type: 'cancel', id })}>
          {t.actor ? 'Cancel ticket' : 'Decline'}
        </button>
      </div>
    </div>
  )
}

export function Counter({ w }: { w: World }) {
  const available = freePortions(w, 'tuanzi')
  const steam = busy(w, 'tuanzi')
  return (
    <>
      <p className="kicker">Family kitchen</p>
      <h2>Breakfast counter</h2>
      <div className="line">
        <h3>Grandma’s tuanzi</h3>
        <p>{w.stock.kit} kits · 4 portions per kit · 20 minutes</p>
        <button
          disabled={!w.stock.kit || steam || !spaces(w) || w.tick === night}
          onClick={() => act({ type: 'batch', method: 'tuanzi' })}
        >
          Steam 4 tuanzi
        </button>
      </div>
      <Bakery w={w} />
      <div className="line">
        <h3>Preparation shelf</h3>
        <p>
          {available} tuanzi free · {w.stock.tea} servings of tea · {spaces(w)} empty slots
        </p>
        {w.lots
          .filter((l) => l.method !== 'tuanzi')
          .map((l) => (
            <p key={l.id}>
              {methods[l.method].name} · {l.qty} left
            </p>
          ))}
        <Jobs w={w} />
      </div>
      <div className="actions">
        {!w.service ? (
          <button onClick={() => panel('plan')}>
            Plan service <Icon name="arrow" />
          </button>
        ) : (
          <button onClick={() => act({ type: 'close' })}>Close service</button>
        )}
        <Wait w={w} />
      </div>
    </>
  )
}
export function Jobs({ w }: { w: World }) {
  return w.jobs.map((j) => (
    <p key={j.id}>
      {methods[j.method].name} ·{' '}
      {j.ready > night
        ? 'Tomorrow after ' + Math.ceil((j.ready - night) / minute) + ' min'
        : 'ready at ' + time(j.ready)}
    </p>
  ))
}
export function Plan({ w }: { w: World }) {
  const start = Math.max(morningStart, w.tick)
  const canOpen =
    !w.openedToday &&
    start + 60 * minute <= morningEnd &&
    w.lots.some((l) => freePortions(w, l.method) > 0)
  return (
    <>
      <p className="kicker">Morning service</p>
      <h2>The chalkboard</h2>
      <p>Our regular likes to bring two portions home. Tea is for the walk.</p>
      <div className="line">
        <div className="row">
          Tuanzi · {freePortions(w, 'tuanzi')} ready <b>6 coins</b>
        </div>
        <div className="row">
          House tea · {w.stock.tea} available <b>3 coins</b>
        </div>
      </div>
      {canOpen ? (
        <button onClick={() => act({ type: 'open' })}>Open at {time(start)} · one hour</button>
      ) : (
        <p>
          {w.openedToday || start + 60 * minute > morningEnd
            ? 'Come back tomorrow morning.'
            : 'Steam a batch before opening.'}
        </p>
      )}
    </>
  )
}
