import { drinks, commissionFee, methods, shelfCost, night, countLabel } from '../content'
import { act, followGuide } from '../game/session'
import { canRecover } from '../sim/economy'
import { capacity } from '../sim/equipment'
import { spaces, holds, canWrap } from '../sim/production'
import type { World } from '../sim/model'

export function Commission({ w }: { w: World }) {
  if (w.cash === 0 && !w.service && canWrap(w) && w.commission === 'none')
    return (
      <p className="notice">
        You can wrap a pair of homemade jars for the afternoon ferry at no extra cost. Look under
        Town breakfasts.
      </p>
    )
  if (!canRecover(w) && ['none', 'paid'].includes(w.commission)) return null
  return (
    <div className="notice">
      <h3>Household commission</h3>
      <p>“We have the ingredients. Could you steam breakfast for us?”</p>
      <p>{commissionFee} coins on collection · Once per day · One steamer and shelf space</p>
      {w.commission === 'none' && (
        <button onClick={() => act({ type: 'commission' })}>Accept commission</button>
      )}
      {w.commission === 'accepted' && (
        <button disabled={w.tick === night} onClick={() => act({ type: 'prepare' })}>
          Prepare their breakfast
        </button>
      )}
      {w.commission === 'cooking' && <p>In the steamer. Return when it’s ready.</p>}
      {w.commission === 'ready' && (
        <button disabled={w.tick === night} onClick={() => act({ type: 'collect' })}>
          Hand over commission · +{commissionFee}
        </button>
      )}
    </div>
  )
}

export function Shelf({ w }: { w: World }) {
  return (
    <details className="line">
      <summary>
        Preparation shelf · {spaces(w)} of {capacity(w)} spaces free
      </summary>
      {w.lots.map((l) => {
        const held = holds(w)
          .filter((h) => h.lot === l.id)
          .reduce((n, h) => n + h.qty, 0)
        return (
          <p key={l.id}>
            <b>
              {l.pan
                ? 'Pan-fried tuanzi'
                : l.method === 'tuanzi'
                  ? 'Steamed tuanzi'
                  : methods[l.method].name}
            </b>{' '}
            · {countLabel(l.qty, l.method === 'pearJar' ? 'jar' : 'portion')} · {held} held ·{' '}
            {l.cart ? 'Cart filling · ' : ''}
            {l.cost / 100} cost each
            <br />
            {l.method === 'pearJar'
              ? w.day === l.born
                ? 'On display through tomorrow'
                : 'Returns to the pantry tonight'
              : w.day === l.born
                ? 'Fresh · use by tomorrow'
                : 'Stored · use today'}
          </p>
        )
      })}
      <p>
        {drinks
          .filter((id) => w.stock[id] > 0 || w.cups[id] > 0 || id === 'tea' || id === 'coffee')
          .map(
            (id) =>
              methods[id].name +
              ' × ' +
              w.stock[id] +
              (w.cups[id] ? ' + ' + w.cups[id] + ' brewed' : ''),
          )
          .join(' · ')}
      </p>
      {!w.shelf && (
        <>
          <p>One more batch slot · {shelfCost} coins. Optional for hiring.</p>
          {w.town?.lane.order === 'shelf' ? (
            <b>Paid · ready tomorrow</b>
          ) : (
            <button
              className="soft"
              disabled={!!w.service || w.tick === night}
              onClick={() => followGuide(w.town ? 'joinery' : 'supplier')}
            >
              {w.town ? 'Visit Uncle He at the joinery' : 'Ask the supplier about shelving'}
            </button>
          )}
        </>
      )}
    </details>
  )
}
