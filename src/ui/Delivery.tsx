import { night, wage } from '../content'
import { act } from '../game/session'
import { basketNames, baskets, order, quoteDelivery } from '../sim/delivery'
import { closeService } from '../sim/service'
import type { World } from '../sim/model'

export function Tomorrow({ w }: { w: World }) {
  if (!w.town?.standing) return null
  // Preview the same release of unbrewed ingredients and wages that rest uses.
  const due = quoteDelivery(closeService(w))!
  return (
    <div className="notice">
      <h3>Morning delivery · {baskets[due.list].name}</h3>
      <p>
        {!due.price
          ? 'The pantry has enough. No charge tomorrow.'
          : due.skip
            ? 'Skipping tomorrow to keep ' +
              wage +
              ' coins for the assistant. The order stays in place.'
            : 'Tomorrow at 06:00 · ' + due.detail + ' · −' + due.price + ' coins'}
      </p>
      <button className="soft" onClick={() => act({ type: 'standing', list: null })}>
        Cancel standing order
      </button>
    </div>
  )
}

export function Deliveries({ w }: { w: World }) {
  if (!w.town?.routines.supplier) return null
  const assigned = w.town.standing
  return (
    <details className="line">
      <summary>Standing order · {assigned ? baskets[assigned].name : 'Off'}</summary>
      <p>“I pass the kitchen at six. I can fill in what’s missing, at the same prices as here.”</p>
      <p className="note">
        Choose one pantry list. After each rest, the cart will buy only what you need to reach those
        quantities. It skips the entire list if that would leave less than {wage} coins. Check
        tomorrow’s bill or cancel at Home.
      </p>
      {basketNames.map((list) => {
        const { price, detail } = order(list)
        return (
          <div className="line" key={list}>
            <b>{baskets[list].name}</b>
            <p>
              {detail} · up to {price} coins per morning
            </p>
            {assigned === list ? (
              <Tomorrow w={w} />
            ) : (
              <button
                className="soft"
                disabled={w.tick === night}
                onClick={() => act({ type: 'standing', list })}
              >
                {assigned ? 'Switch to ' : 'Start deliveries · '}
                {baskets[list].name}
              </button>
            )}
          </div>
        )
      })}
    </details>
  )
}
