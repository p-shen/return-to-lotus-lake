import { Dish, Jar } from './Dish'
import { cartPremium } from '../sim/cart'
import { cropNames } from '../sim/land'
import {
  methods,
  isBake,
  fillings,
  familyTable,
  specialties,
  specialInputs,
  supplies,
  type Special,
} from '../content'
import { act, panel } from '../game/session'
import type { World } from '../sim/model'
import { unavailable } from '../sim/production'

function bakeNotes(ingredient: string, finish: string, visitor: string) {
  return {
    steps: ['Divide the dough', 'Add ' + ingredient, 'Record and bake'],
    notes: [
      'Four equal pieces bake together.',
      'Share the ' + ingredient + ' across all four.',
      finish,
    ],
    visitor,
  }
}
export const directions = {
  pearJar: {
    steps: ['Label both jars', 'Tie the covers', 'Record and wrap'],
    notes: [
      'The pear pieces show through the glass. Pick two jars you made in the workshop.',
      'Press the pear labels smooth. A square of cloth will keep the dust off on the ferry.',
      'Ready for the afternoon ferry. Any jars left on the shelf after tomorrow go back to the pantry.',
    ],
    visitor:
      'One passenger takes a jar home in the afternoon. A second visitor looks for one on holidays.',
  },
  pearTart: bakeNotes(
    'pear preserves',
    'The edges brown around the soft pieces of pear.',
    'The book club orders these in the afternoon.',
  ),
  beanPocket: bakeNotes(
    'beans',
    'The filling stays soft under the folded edge.',
    'A savory choice for the potter after work.',
  ),
  seedCake: bakeNotes(
    'lotus seeds',
    'A fine crumb around a mellow center.',
    'A café invention for a summer harvest.',
  ),
  rootCrisp: bakeNotes(
    'lotus roots',
    'The thin slices keep a little bite.',
    'A crisp afternoon snack from the autumn or winter pond.',
  ),
  youtiao: {
    steps: ['Pair the strips', 'Stretch the pairs', 'Record and fry'],
    notes: [
      'Set two strips together for each piece.',
      'Stretch each pair along the board.',
      'Four long pairs will puff up in the fryer.',
    ],
    visitor: 'The family at the ferry collects two pieces in the morning.',
  },
  noodles: {
    steps: ['Lay out three bowls', 'Add stewed beef and broth', 'Record and assemble'],
    notes: [
      familyTable.noodles,
      'Fit the broad, flat noodles into each bowl. Ladle in the light beef-bone broth.',
      'Stewed beef, flat noodles and a clear, mild broth. No chili heat.',
    ],
    visitor: 'The net mender stops in for a bowl after the first ferry.',
  },
}

function Worktop({ method, stage }: { method: Special; stage: number }) {
  const tint = {
    pearTart: '#e5a343',
    beanPocket: '#764536',
    seedCake: '#ffedaf',
    rootCrisp: '#cf8c63',
  } as const
  return (
    <svg viewBox="0 0 340 168" aria-hidden="true" className="worktop">
      <rect width="340" height="168" rx="18" fill="#c5894e" />
      <rect x="4" y="4" width="332" height="155" rx="16" fill="#f3cc8b" />
      {[18, 54, 90, 126].map((y) => (
        <path
          key={y}
          d={'M8 ' + y + 'q46 7 117 1t204 0'}
          stroke="#a56531"
          opacity=".21"
          fill="none"
          strokeWidth="1.5"
        />
      ))}
      {method === 'pearJar'
        ? [55, 175].map((x) => (
            <g key={x} transform={'translate(' + x + ' 29) scale(1.1)'}>
              <Jar stage={stage} />
            </g>
          ))
        : isBake(method)
          ? [54, 130, 206, 282].map((x, i) => (
              <g key={x} transform={'translate(' + (stage ? x : 170) + ' 84)'}>
                <ellipse
                  rx={stage ? 34 : 55}
                  ry={stage ? 32 : 48}
                  cy="4"
                  fill="#92501c"
                  opacity=".35"
                />
                <ellipse
                  rx={stage ? 34 : 55}
                  ry={stage ? 32 : 48}
                  fill="#fff1c0"
                  stroke="#c07e40"
                  strokeWidth="2.6"
                />
                {stage === 2 &&
                  Array.from({ length: 13 }, (_, k) => (
                    <ellipse
                      key={k}
                      rx="6"
                      ry="5"
                      fill={tint[method]}
                      stroke="#94622d"
                      strokeWidth=".7"
                      cx={5 * Math.sqrt(k) * Math.cos((i + k) * 2.4)}
                      cy={5 * Math.sqrt(k) * Math.sin((i + k) * 2.4)}
                    />
                  ))}
              </g>
            ))
          : method === 'youtiao'
            ? Array.from({ length: 4 }, (_, i) => {
                const length = stage === 2 ? 126 : 75
                return (
                  <g key={i} transform={'translate(' + (61 + i * 72) + ' 82) rotate(8)'}>
                    {[-1, 1].map((d) => (
                      <rect
                        key={d}
                        x={d * (stage ? 7 : 14) - 8}
                        y={-length / 2}
                        width="16"
                        height={length}
                        rx="8"
                        stroke="#bd8745"
                        strokeWidth="1.5"
                        fill="#fff5d6"
                      />
                    ))}
                  </g>
                )
              })
            : [65, 170, 275].map((x, i) => (
                <g
                  key={x}
                  transform={
                    'translate(' + (stage ? x : 170) + ' ' + (stage ? 80 : 94 - i * 12) + ')'
                  }
                >
                  <circle r="47" cy="5" fill="#704f31" opacity=".25" />
                  <circle r="45" fill="#fffddf" stroke="#40756d" strokeWidth="3" />
                  <circle r="35" fill="#efdfbd" stroke="#78a794" strokeWidth="2" />
                  {!!stage && (
                    <g transform={'rotate(' + (i * 21 - 19) + ')'}>
                      <circle r="34" fill={stage === 2 ? '#eac487' : '#f2e3bf'} />
                      {[-18, -10, -2, 6, 14].map((y) => (
                        <path
                          key={y}
                          d={'M-22 ' + y + 'c12 -10 30 12 44 0'}
                          stroke="#fff9df"
                          strokeWidth="6.3"
                          strokeLinecap="round"
                          fill="none"
                        />
                      ))}
                      {stage === 2 &&
                        [-11, 2, 14].map((x, k) => (
                          <path
                            key={x}
                            d="M-9 -5L-1 -9L10 -6L8 7L-7 6Z"
                            fill="#98603b"
                            stroke="#65391e"
                            strokeWidth="1.4"
                            transform={
                              'translate(' +
                              x +
                              ' ' +
                              (k === 1 ? 8 : -7) +
                              ') rotate(' +
                              k * 26 +
                              ')'
                            }
                          />
                        ))}
                    </g>
                  )}
                </g>
              ))}
    </svg>
  )
}

export function Breakfasts({ w }: { w: World }) {
  if (!w.town) return null
  const { lesson, learned } = w.town
  if (lesson) {
    const { method, stage } = lesson
    const m = methods[method]
    return (
      <>
        <p className="kicker">
          {m.station} · Step {stage + 1} of 3
        </p>
        <h2>{m.name}</h2>
        <Worktop method={method} stage={stage} />
        <p aria-live="polite">{directions[method].notes[stage]}</p>
        <p className="note">
          Uses{' '}
          {method === 'pearJar'
            ? 'two homemade jars'
            : 'one ' + supplies[specialInputs[method]].name.toLowerCase()}
          {isBake(method) ? ' and one portion of ' + cropNames[fillings[method]].toLowerCase() : ''}{' '}
          on confirmation. The clock waits for you.
        </p>
        <button
          onClick={() => act(stage === 2 ? { type: 'record' } : { type: 'practice', step: stage })}
        >
          {directions[method].steps[stage]}
          {stage === 2 ? ' · ' + m.duration + ' min' : ''}
        </button>
        <button className="soft" onClick={() => panel('specialties')}>
          Put it away
        </button>
      </>
    )
  }
  return (
    <>
      <p className="kicker">The recipe book</p>
      <h2>Town breakfasts, bakes & preserves</h2>
      <p>Offer one specialty alongside tuanzi and buns. Choose again before each service.</p>
      <div className="plot-grid">
        {specialties.map((method) => {
          const m = methods[method]
          const input = method === 'pearJar' ? null : specialInputs[method]
          const known = learned.includes(method)
          const reason =
            !known && w.service ? 'Learn a new recipe between services.' : unavailable(w, method)
          return (
            <div className="line" key={method}>
              <Dish method={method} />
              <p className="kicker">
                {m.station} · {known ? 'Recorded' : 'New'}
              </p>
              <h3>
                {m.name} · {m.price} coins each
              </h3>
              <p>{directions[method].visitor}</p>
              <p>
                {input ? (
                  <>
                    {isBake(method) ? '1 × ' + cropNames[fillings[method]] + ' + ' : ''}1{' '}
                    {supplies[input].name.toLowerCase()} ({w.stock[input]} left) · {m.yield}{' '}
                    portions
                  </>
                ) : (
                  <>Wrap two homemade jars ({w.town!.land.basket.preserves} in the pantry)</>
                )}{' '}
                · {m.duration} min
              </p>
              {isBake(method) && (
                <p className="note">
                  {w.town!.land.basket[fillings[method]]} from home ·{' '}
                  {w.town!.cart[fillings[method]]} from the cart
                  {!w.town!.land.basket[fillings[method]] &&
                    !!w.town!.cart[fillings[method]] &&
                    ' · +' + cartPremium(method) / 100 + ' cost per portion'}
                </p>
              )}
              <button
                disabled={!!reason}
                onClick={() => act(known ? { type: 'batch', method } : { type: 'learn', method })}
              >
                {known ? 'Repeat' : 'Learn'} {m.name.toLowerCase()}
              </button>
              {reason && <p className="note">{reason}</p>}
            </div>
          )
        })}
      </div>
      <button className="soft" onClick={() => panel('counter')}>
        Back to counter
      </button>
    </>
  )
}
