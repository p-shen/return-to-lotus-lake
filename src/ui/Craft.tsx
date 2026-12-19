import { Dish } from './Dish'
import { type Bun, filling, methods, time, minute, night, countLabel } from '../content'
import { act } from '../game/session'
import type { World } from '../sim/model'
import { possible, foodStock } from '../sim/notebook'
import { unavailable } from '../sim/production'

export function Bakery({ w }: { w: World }) {
  return (
    <div className="line">
      <Dish method="light" />
      <h3>Scallion buns · {foodStock(w, 'light').free + foodStock(w, 'generous').free} ready</h3>
      <p>
        {countLabel(w.stock.scallion, 'scallion')} · {w.stock.flour} flour · 4 buns in 25 min
      </p>
      <p>
        Can make {possible(w, 'light')} light or {possible(w, 'generous')} generous buns.
      </p>
      <div className="actions">
        {(['light', 'generous'] as const).map((method) => {
          const recipe = w.recipes.find((r) => r.method === method)
          return (
            <button
              key={method}
              className="soft"
              disabled={!!unavailable(w, method)}
              onClick={() => act(recipe ? { type: 'batch', method } : { type: 'trial', method })}
            >
              {recipe ? 'Repeat' : 'Try'} {method} · {filling[method].amount}
            </button>
          )
        })}
        {w.recipes.map(({ method }) => (
          <button
            key={'hand-' + method}
            className="soft"
            disabled={!!unavailable(w, method)}
            onClick={() => act({ type: 'trial', method })}
          >
            Fold {method} by hand
          </button>
        ))}
      </div>
      {unavailable(w, 'light') ? (
        <p>{unavailable(w, 'light')}</p>
      ) : (
        <p>One scallion for a mild filling, two for a stronger one. Use one flour per batch.</p>
      )}
    </div>
  )
}

function Dough({ method, stage }: { method: Bun; stage: number }) {
  // Each guide is also a focusable button. Completing a drag never depends on speed.
  const dots = Array.from({ length: filling[method].amount * 26 }, (_, i) => ({
    x: Math.cos(i * 2.4) * Math.sqrt((i + 1) % 26),
    y: Math.sin(i * 2.4) * Math.sqrt((i + 1) % 26),
  }))
  const guide = ['Spread filling', 'Fold left', 'Fold right'][stage]
  function perform() {
    if (stage === 0) act({ type: 'spread' })
    else if (stage < 3) act({ type: 'fold', side: stage === 1 ? 'left' : 'right' })
  }
  return (
    <div className="dough">
      <svg viewBox="0 0 360 184" aria-hidden="true">
        <defs>
          <radialGradient id="pastry" cx=".45" cy=".32" r=".72">
            <stop stopColor="#fff9de" />
            <stop offset=".78" stopColor="#fae1ae" />
            <stop offset="1" stopColor="#cc9249" />
          </radialGradient>
        </defs>
        <ellipse cx="180" cy="96" rx="141" ry="81" fill="#74401e" opacity=".24" />
        <ellipse
          cx="180"
          cy="91"
          rx="140"
          ry="80"
          fill="url(#pastry)"
          stroke="#187d79"
          strokeWidth="2"
        />
        {dots.map(({ x, y }, i) => (
          <g
            key={i}
            transform={`translate(${(stage ? 180 : 68) + x * (stage ? 15 : 4)} ${90 + y * (stage ? 10 : 4)}) rotate(${i * 17})`}
          >
            <rect
              x={-6}
              y={-3}
              width={12}
              height={6}
              rx={2}
              fill={['#658f30', '#95b64a', '#315941', '#9abc62'][i % 4]}
              stroke="#41612d"
            />
          </g>
        ))}
        {stage >= 2 && (
          <path
            d="M122 18Q184 31 195 91Q183 154 122 164Q68 92 122 18Z"
            fill="url(#pastry)"
            stroke="#ba8545"
            strokeWidth="2"
          />
        )}
        {stage === 3 && (
          <path
            d="M238 18Q177 31 166 91Q178 154 238 164Q292 92 238 18Z"
            fill="url(#pastry)"
            stroke="#ba8545"
            strokeWidth="2"
          />
        )}
        {stage === 1 || stage === 2 ? (
          <path
            d={stage === 1 ? 'M121 25V157' : 'M239 25V157'}
            fill="none"
            stroke="#ad3243"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        ) : null}
      </svg>
      {stage < 3 && (
        <button
          className={'guide step-' + stage}
          onClick={perform}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerUp={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            if (stage === 2 ? e.clientX < box.left - 10 : e.clientX > box.right + 10) perform()
          }}
          key={stage}
        >
          {guide}
        </button>
      )}
    </div>
  )
}

export function Trial({ w }: { w: World }) {
  if (!w.trial) return null
  const { stage, method } = w.trial
  const known = w.recipes.some((r) => r.method === method)
  const ready = w.tick + methods[method].duration * minute
  return (
    <>
      <p className="kicker">{known ? 'Folding by hand' : 'Recipe trial'} · Time paused</p>
      <h2>{methods[method].name}</h2>
      <p>
        {
          [
            'Spread the chopped scallions over the middle.',
            'Bring the left edge to the middle.',
            'Close the right edge over the first fold.',
            known
              ? 'The seam holds. The buns are ready for the oven.'
              : 'The seam holds. Keep this method in your recipe book.',
          ][stage]
        }
      </p>
      <Dough stage={stage} method={method} />
      <p>
        {filling[method].flavor} filling · {filling[method].amount} scallion
        {method === 'generous' ? 's' : ''} · 1 flour
      </p>
      {stage === 3 ? (
        <button onClick={() => act({ type: 'bake' })}>
          {known ? 'Bake 4 by hand' : 'Record and bake 4'} ·{' '}
          {ready > night ? 'ready tomorrow' : 'ready at ' + time(ready)}
        </button>
      ) : (
        <small>Click or drag the guide toward the center. Enter works too.</small>
      )}
    </>
  )
}
