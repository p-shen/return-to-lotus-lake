import { Deliveries } from './Delivery'
import { Dish } from './Dish'
import { StopBy } from './Routines'
import { marketGoods, forSale, stockName, prices } from '../sim/cart'
import { calendar } from '../sim/calendar'
import { type Supply, supplies, night, countLabel } from '../content'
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
      <Dish method="scallion" />
      <h2>Scallion beds</h2>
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

export function Supplier({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">
        <Icon name="basket" />
        Supplier
      </p>
      <h2>The morning cart</h2>
      <p>{countLabel(spendable(w), 'coin')} available · Purchases go straight to the kitchen.</p>
      <Deliveries w={w} />
      {(Object.keys(supplies) as Supply[]).map((item) => {
        if (!w.town && item === 'noodleKit') return null
        const s = supplies[item]
        return (
          <div key={item} className="line row">
            <div>
              <b>{s.name}</b>
              <br />
              {s.unit} · {w.stock[item]} on hand
            </div>
            <button
              disabled={w.tick === night || spendable(w) < s.price}
              onClick={() => act({ type: 'buy', item, count: 1 })}
            >
              Buy {s.name.toLowerCase()} · {s.price}
            </button>
          </div>
        )
      })}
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
