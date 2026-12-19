import { useState } from 'react'
import { Deliveries } from './Delivery'
import { Dish } from './Dish'
import { StopBy } from './Routines'
import { marketGoods, forSale, stockName, prices } from '../sim/cart'
import { calendar } from '../sim/calendar'
import { type Supply, supplies, night, minute, shelfCost, countLabel } from '../content'
import { act } from '../game/session'
import { spendable } from '../sim/economy'
import type { World } from '../sim/model'
import { Icon } from './Icons'

export function Garden({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">
        <Icon name="lotus" />
        Kitchen garden
      </p>
      <h2>Scallion beds</h2>
      <div className="garden-flow">
        <Icon name="sprout" /> Water & rest <Icon name="arrow" />
        <Dish method="scallion" /> 1 scallion + 1 flour <Icon name="arrow" />
        <Dish method="light" /> 4 light buns
      </div>
      <p>
        {countLabel(w.stock.seed, 'seed packet')} · {countLabel(w.stock.scallion, 'scallion')} in
        the pantry
      </p>
      {([0, 1] as const).map((i) => {
        const name = i === 0 ? 'North' : 'South'
        const state = w.beds[i]
        return (
          <div className="line" key={i}>
            <h3>{name} bed</h3>
            {state === 'mature' ? (
              <>
                <p>Ready to cut. Bring four scallions to the kitchen for a new bun.</p>
                <button
                  disabled={w.tick === night}
                  onClick={() => act({ type: 'bed', index: i, action: 'harvest' })}
                >
                  Harvest {name.toLowerCase()} bed
                </button>
              </>
            ) : state === 'empty' ? (
              <>
                <p>
                  {w.stock.seed
                    ? 'Plant one packet here.'
                    : 'Pick up seeds from the cart by the kitchen.'}
                </p>
                <button
                  disabled={!w.stock.seed || w.tick === night}
                  onClick={() => act({ type: 'bed', index: i, action: 'plant' })}
                >
                  Plant scallions · {name}
                </button>
              </>
            ) : state === 'planted' ? (
              <>
                <p>Water once to harvest tomorrow. Dry soil can wait.</p>
                <button
                  disabled={w.tick === night}
                  onClick={() => act({ type: 'bed', index: i, action: 'water' })}
                >
                  Water scallions · {name}
                </button>
              </>
            ) : (
              <p>Watered · Ready tomorrow morning</p>
            )}
          </div>
        )
      })}
    </>
  )
}

function Staple({ w, item }: { w: World; item: Supply }) {
  const [count, setCount] = useState(1)
  const s = supplies[item]
  const cost = s.price * count
  return (
    <div className="line row staple">
      <div>
        <b>{s.name}</b>
        <br />
        {s.unit} · {w.stock[item]} on hand
      </div>
      <div className="actions">
        {w.town && (
          <select
            aria-label={s.name + ' order size'}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}×
              </option>
            ))}
          </select>
        )}
        <button
          disabled={w.tick === night || spendable(w) < cost}
          onClick={() => {
            act({ type: 'buy', item, count })
            setCount(1)
          }}
        >
          Buy {s.name.toLowerCase()} · {cost}
        </button>
      </div>
    </div>
  )
}

export function Supplier({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">
        <Icon name="basket" />
        Supplier
      </p>
      <h2>The morning cart</h2>
      <p>
        {countLabel(spendable(w), 'coin')} available
        {w.shift && <> · {w.shift.wage} reserved for wages</>}
        {w.town ? (
          <>
            <br />
            Choose a quantity. The button shows the total cost.
          </>
        ) : (
          ' · Purchases go straight to the kitchen.'
        )}
      </p>
      <Deliveries w={w} />
      {(Object.keys(supplies) as Supply[]).map((item) => {
        if (!w.town && item === 'noodleKit') return null
        return <Staple key={item} item={item} w={w} />
      })}
      {!w.town && !w.shelf && (
        <details className="line">
          <summary>Fit an extra shelf with the supplier</summary>
          <p>“I kept the rack from my first cart. Hold it steady while I mark where it goes.”</p>
          <p>Room for one more batch. You can hire without it.</p>
          <button
            disabled={spendable(w) < shelfCost || !!w.service || w.tick + 10 * minute > night}
            onClick={() => act({ type: 'shelf' })}
          >
            Fit together · {shelfCost} coins · 10 min
          </button>
        </details>
      )}
      {w.town && (
        <>
          <StopBy w={w} />
          <div className="line">
            <p className="kicker">{calendar(w).season} · From local growers</p>
            <h3>Seasonal basket</h3>
            <p>
              “I can bring the filling when you’re busy. The cook can use your own harvest first.”
            </p>
          </div>
          {marketGoods
            .filter((item) => forSale(w, item))
            .map((item) => {
              const qty = item === 'scallion' ? w.stock.scallion : w.town!.cart[item]
              return (
                <div className="line row" key={item}>
                  <div>
                    <b>{stockName(item)}</b>
                    <br />
                    {item === 'scallion'
                      ? qty + ' on hand'
                      : qty + ' ' + (qty === 1 ? 'batch' : 'batches') + ' in the pantry'}
                  </div>
                  <button
                    disabled={w.tick === night || spendable(w) < prices[item]}
                    onClick={() => act({ type: 'market', item })}
                  >
                    Buy {stockName(item).toLowerCase()} · {prices[item]}
                  </button>
                </div>
              )
            })}
        </>
      )}
    </>
  )
}
