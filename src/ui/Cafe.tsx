import { Household } from './Plan'
import { Bakery } from './Craft'
import { methods, time, minute, night } from '../content'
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
        <strong>
          {t.guest} · {t.preorder ? 'Reserved pickup' : t.dine ? 'Dine in' : 'Takeaway'}
        </strong>
        <strong>{total(t)} coins</strong>
      </div>
      <p>{ticketLines(t)}</p>
      {t.preorder && <small>Three for the guest visit · already held</small>}
      {t.actor && (
        <small>
          {t.food ? (t.packed ? 'Packed' : 'Held') + ' · ' : ''}
          {t.drink
            ? t.cup === 'ready'
              ? 'Cup ready'
              : t.cup === 'brewing'
                ? 'At the kettle'
                : 'Needs brewing'
            : 'No drink'}
        </small>
      )}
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
      {!w.service && w.successful >= 2 && (
        <button className="soft" onClick={() => panel('staff')}>
          {w.helper.hired ? 'Staff & training' : 'Meet the assistant'}
        </button>
      )}
      {w.household.request && <Household w={w} />}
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
      {!w.household.request && <Household w={w} />}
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
