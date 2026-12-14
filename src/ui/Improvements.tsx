import { night } from '../content'
import { act, panel } from '../game/session'
import { fixtures, fixturesList, installed, missing } from '../sim/equipment'
import type { World } from '../sim/model'

export function Improvements({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">Courtyard improvements</p>
      <h2>Room to grow</h2>
      <p role="status">
        {w.cash} coins available. Each purchase is permanent for this save. Keep enough for staples
        and wages.
      </p>
      <div className="plot-grid">
        {fixturesList
          .filter((key) => key !== 'roaster' && key !== 'press')
          .map((key) => {
            const { name, price, benefit } = fixtures[key]
            const problem = missing(w, key)
            return (
              <div className="line" key={key}>
                <h3>{name}</h3>
                <p>{benefit}</p>
                {installed(w, key) ? (
                  <b>Installed</b>
                ) : (
                  <>
                    <button
                      className="soft"
                      onClick={() => act({ type: 'install', key })}
                      disabled={!!problem || w.tick === night}
                    >
                      Install {name.toLowerCase()} · {price}
                    </button>
                    {problem && <p className="note">{problem}</p>}
                  </>
                )}
              </div>
            )
          })}
      </div>
      <button onClick={() => panel('counter')}>Back to counter</button>
    </>
  )
}
