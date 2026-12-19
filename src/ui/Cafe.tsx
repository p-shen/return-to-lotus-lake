import { Dish } from './Dish'
import { Commission, Shelf } from './Shelf'
import { Household } from './Plan'
import { Bakery } from './Craft'
import { foodStock, possible, quickBreakfast, breakfastHours } from '../sim/notebook'
import { slots } from '../sim/equipment'
import { processes } from '../sim/processing'
import { methods, familyTable, skillet, time, minute, night, countLabel } from '../content'
import { act, panel } from '../game/session'
import { busy, spaces } from '../sim/production'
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
      <p className="ticket-order">
        {t.food && <Dish method={t.food} />}
        {t.drink && <Dish method={t.drink} />}
        <span>{ticketLines(t)}</span>
      </p>
      {t.preorder && <small>Three for the guest visit · already held</small>}
      {!t.preorder && t.guest === 'Household' && t.qty === 3 && (
        <small>One more for our holiday guest.</small>
      )}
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
          <button onClick={() => act({ type: 'accept', id })}>
            <Icon name="check" />
            Accept ticket
          </button>
        ) : t.food && !t.packed ? (
          <button onClick={() => act({ type: 'pack', id })}>
            Pack {t.qty} · {methods[t.food].name}
          </button>
        ) : t.cup === 'reserved' && t.drink ? (
          <button disabled={busy(w, t.drink)} onClick={() => act({ type: 'brew', id })}>
            {t.drink === 'espresso' ? 'Pull a shot' : 'Brew ' + methods[t.drink].name}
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
  const steam = busy(w, 'tuanzi')
  const stock = foodStock(w, 'tuanzi')
  const quick = quickBreakfast(w)
  return (
    <>
      <p className="kicker">
        <Icon name="pot" /> Family kitchen
      </p>
      <h2>Breakfast counter</h2>
      <Commission w={w} />
      {w.town && (
        <button className="soft" onClick={() => panel('specialties')}>
          Town breakfasts, bakes & preserves
        </button>
      )}
      {w.town && (
        <button className="soft" onClick={() => panel('workshop')}>
          Workshop
        </button>
      )}
      {w.town && !w.service && (
        <button className="soft" onClick={() => panel('improve')}>
          Improvements
        </button>
      )}
      {!w.service && w.successful >= 2 && (
        <button className="soft" onClick={() => panel('staff')}>
          {w.helper.hired ? 'Staff & training' : 'Meet the assistant'}
        </button>
      )}
      <div className="line">
        <Dish method="tuanzi" />
        <h3>Grandma’s tuanzi</h3>
        <p>{familyTable.tuanzi}</p>
        <p className="supply-line">
          <b>{stock.free} ready</b>
          {stock.held > 0 && ' · ' + stock.held + ' held'}
          {stock.cooking > 0 && ' · ' + stock.cooking + ' cooking'} ·{' '}
          {countLabel(w.stock.kit, 'kit')} · Can make {possible(w, 'tuanzi')}
        </p>
        <button
          disabled={!w.stock.kit || steam || !spaces(w) || w.tick === night}
          onClick={() => act({ type: 'batch', method: 'tuanzi' })}
        >
          Steam 4 tuanzi · {methods.tuanzi.duration} min
        </button>
        <button
          className="soft"
          disabled={!w.stock.kit || slots(w, 'tuanzi', true) <= 0 || !spaces(w) || w.tick === night}
          onClick={() => act({ type: 'panFry' })}
        >
          Pan-fry 4 tuanzi · {skillet.duration} min
        </button>
      </div>
      <div className="line actions">
        {!w.service ? (
          <>
            {quick && (
              <button onClick={() => act({ type: 'open' })}>
                <Icon name="shop" />
                Serve breakfast · {breakfastHours(w)}
              </button>
            )}
            <button className={quick ? 'soft' : ''} onClick={() => panel('plan')}>
              Plan service <Icon name="arrow" />
            </button>
            {quick && (
              <small>
                One hour at regular prices. You serve. Wait for a ticket, then follow the order.
              </small>
            )}
          </>
        ) : (
          <button onClick={() => act({ type: 'close' })}>Close service</button>
        )}
        <Wait w={w} />
      </div>
      <Jobs w={w} />
      {w.household.request && <Household w={w} />}
      <Bakery w={w} />
      <Shelf w={w} />
      {!w.household.request && <Household w={w} />}
    </>
  )
}
export function Jobs({ w }: { w: World }) {
  const active = [
    ...w.jobs.map((j) => ({
      ...j,
      name:
        (j.id === w.town?.cook.duty?.job ? 'Cook · ' : '') +
        (j.pan ? 'Pan-fried tuanzi' : methods[j.method].name),
    })),
    ...(w.town?.craft.jobs ?? []).map((j) => ({ ...j, name: processes[j.method].name })),
  ]
  return active
    .sort((a, b) => a.ready - b.ready)
    .map((j) => (
      <p key={j.id}>
        {j.name} ·{' '}
        {j.ready > night
          ? 'Tomorrow after ' + Math.ceil((j.ready - night) / minute) + ' min'
          : 'ready at ' + time(j.ready)}
      </p>
    ))
}
