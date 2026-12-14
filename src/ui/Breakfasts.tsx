import { methods, specialties, specialInputs, supplies, type Special } from '../content'
import { act, panel } from '../game/session'
import type { World } from '../sim/model'
import { unavailable } from '../sim/production'

const directions = {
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
    steps: ['Lay out three bowls', 'Portion the kit', 'Record and assemble'],
    notes: [
      'Make room for three orders.',
      'Share one kit equally among the three bowls.',
      'Three portions are ready for the assembly bench.',
    ],
    visitor: 'The net mender stops in for a bowl after the first ferry.',
  },
}

function Worktop({ method, stage }: { method: Special; stage: number }) {
  // The kit is intentionally abstract while the family preparation is open.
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
      {method === 'youtiao'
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
              transform={'translate(' + (stage ? x : 170) + ' ' + (stage ? 80 : 94 - i * 12) + ')'}
            >
              <circle r="47" cy="5" fill="#704f31" opacity=".25" />
              <circle r="45" fill="#fffddf" stroke="#40756d" strokeWidth="3" />
              <circle r="35" fill="#efdfbd" stroke="#78a794" strokeWidth="2" />
              {stage === 2 && (
                <g transform="rotate(-6)">
                  <rect
                    x="-21"
                    y="-20"
                    width="42"
                    height="40"
                    rx="4"
                    fill="#fffbeb"
                    stroke="#b28662"
                    strokeWidth="2"
                  />
                  <path d="M0 -20V20M-21 0H21" stroke="#ad5127" strokeWidth="2" />
                  <circle r="5" fill="#ad5127" />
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
          Uses one {supplies[specialInputs[method]].name.toLowerCase()} on confirmation. The clock
          waits for you.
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
      <h2>Town breakfasts</h2>
      <p>Offer one specialty alongside tuanzi and buns. Choose again before each service.</p>
      {specialties.map((method) => {
        const m = methods[method]
        const input = specialInputs[method]
        const known = learned.includes(method)
        const reason =
          !known && w.service ? 'Learn a new recipe between services.' : unavailable(w, method)
        return (
          <div className="line" key={method}>
            <p className="kicker">
              {m.station} · {known ? 'Recorded' : 'New'}
            </p>
            <h3>
              {m.name} · {m.price} coins each
            </h3>
            <p>{directions[method].visitor}</p>
            <p>
              1 {supplies[input].name.toLowerCase()} ({w.stock[input]} left) · {m.yield} portions ·{' '}
              {m.duration} min
            </p>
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
      <button className="soft" onClick={() => panel('counter')}>
        Back to counter
      </button>
    </>
  )
}
