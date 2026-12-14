import { Dish } from './Dish'
import { isCraftDrink, countLabel } from '../content'
import { act, panel } from '../game/session'
import type { World } from '../sim/model'
import { processList, processes, workshopProblem } from '../sim/processing'
import { cropNames } from '../sim/land'
import { spendable } from '../sim/purchase'
import { Basket } from './Land'

export function Workshop({ w }: { w: World }) {
  if (!w.town) return null
  const { records, guide, milled } = w.town.craft
  if (guide) {
    const { method, stage } = guide
    const spec = processes[method]
    const steps = [...spec.steps, 'Record and start']
    return (
      <>
        <p className="kicker">
          {spec.station} · Step {stage + 1} of {steps.length}
        </p>
        <h2>{spec.name}</h2>
        <div className="process-steps">
          {steps.map((label, i) => (
            <div key={i} data-stage={stage === i ? 'now' : stage > i ? 'done' : 'ahead'}>
              <span>{i < stage ? '✓' : i + 1}</span>
              {label}
            </div>
          ))}
        </div>
        <p aria-live="polite">{spec.note}</p>
        <p className="note">
          {spec.supplies} · {spec.cost} coins when you start · {spec.duration} min
        </p>
        <button
          onClick={() =>
            act(
              stage === spec.steps.length
                ? { type: 'process', method }
                : { type: 'guide', step: stage },
            )
          }
        >
          {steps[stage]}
        </button>
        <button className="soft" onClick={() => panel('workshop')}>
          Put it away
        </button>
      </>
    )
  }
  return (
    <>
      <p className="kicker">The workshop · {countLabel(spendable(w), 'coin')} available</p>
      <h2>Mill, tea & roaster</h2>
      <Basket w={w} />
      <p>
        {milled} bags of home-milled flour · {w.stock.flour - milled} from the cart
      </p>
      <p>
        After processing, choose your drink on the chalkboard. Teach the assistant each new method
        before a covered shift.
      </p>
      <div className="plot-grid">
        {processList.map((method) => {
          const p = processes[method],
            known = records.includes(method)
          const reason = workshopProblem(w, method)
          return (
            <div className="line" key={method}>
              {isCraftDrink(method) && <Dish method={method} />}
              <p className="kicker">
                {p.station} · {known ? 'Recorded' : 'New'}
              </p>
              <h3>{p.name}</h3>
              <p>{p.note}</p>
              <p>
                {p.inputs.map((id) => '1 × ' + cropNames[id] + ' · ')}
                {p.supplies} · {p.cost} coins
              </p>
              <p>
                {p.yield} {p.output} · {p.duration} min
              </p>
              <button
                disabled={!!reason}
                onClick={() => act({ type: known ? 'process' : 'study', method })}
              >
                {known ? 'Repeat' : 'Learn'} {p.name.toLowerCase()}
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
