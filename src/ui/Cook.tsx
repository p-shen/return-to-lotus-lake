import { methods, minute, time, countLabel } from '../content'
import { act, panel } from '../game/session'
import {
  canTeach,
  cookFee,
  cookProblem,
  foodFor,
  kitchenMethods,
  kitchenName,
  kitchenTime,
} from '../sim/cook'
import { recorded } from '../sim/menu'
import { nearby } from '../sim/map'
import { cookSpot } from '../sim/people'
import { spendable } from '../sim/purchase'
import type { World } from '../sim/model'
import { Portrait } from './People'

function note(w: World) {
  const c = w.town!.cook
  if (c.completed >= 3)
    return '“My neighbors tried the class yesterday. Everyone got to take a warm parcel home. I’m thinking about a Saturday group.”'
  if (c.completed)
    return '“I kept a page for the questions my students might ask. The first one is always how to keep breakfast warm on the ferry.”'
  if (c.learned.length > 1)
    return '“Two methods already. I’ll put them on facing pages so I can see the difference.”'
  return '“I’m putting together a cooking class for my neighbors. I’d love to learn how your courtyard works.”'
}
export function CookButton({ w }: { w: World }) {
  if (!w.town) return null
  const cook = w.town.cook
  const active = w.jobs.find((j) => j.id === cook.duty?.job)
  return cook.hired ? (
    <button className="soft" onClick={() => panel('cook')}>
      {active ? 'Cook · ready at ' + time(active.ready) : 'Ask the cook'}
    </button>
  ) : (
    <p className="note">
      Looking for help with batches? Meet the morning cook at the bookbindery before 14:00.
    </p>
  )
}
export function MeetCook({ w }: { w: World }) {
  if (!w.town || cookSpot(w).location !== nearby(w)?.id) return null
  const morning = w.panel === 'bindery'
  const hired = w.town.cook.hired
  return (
    <div className="person-row line">
      <Portrait frame={2} />
      <div>
        <h3>Morning cook</h3>
        <p>
          {morning
            ? note(w)
            : '“I spend afternoons planning my cooking class. Find me back at the bindery in the morning.”'}
        </p>
        {hired ? (
          <CookButton w={w} />
        ) : (
          morning && (
            <>
              <p>
                06:00 to 14:00 · {cookFee} coins per batch. Teach a recipe and call for it from
                anywhere through the ledger. No charge until you order.
              </p>
              {w.service ? (
                <p>Come back between services to talk about the job.</p>
              ) : (
                <button onClick={() => act({ type: 'hireCook' })}>Hire the cook</button>
              )}
            </>
          )
        )}
      </div>
    </div>
  )
}
export function Cook({ w }: { w: World }) {
  const c = w.town!.cook
  const active = w.jobs.find((j) => j.id === c.duty?.job)
  return (
    <>
      <div className="person-row">
        <Portrait frame={2} />
        <div>
          <p className="kicker">06:00 to 14:00 · {c.completed} finished</p>
          <h2>Morning cook</h2>
        </div>
      </div>
      <p>{note(w)}</p>
      <p>
        Pay {cookFee} coins up front for one batch. Uses your ingredients, equipment and shelf. The
        chalkboard stays as you set it.
      </p>
      <p className="notice">
        {active
          ? 'Working until ' +
            time(active.ready) +
            ' · ' +
            (active.pan ? 'Pan-fried tuanzi' : methods[active.method].name)
          : countLabel(spendable(w), 'coin') + ' available after reservations'}
      </p>
      {!canTeach(w) && (
        <p className="note">
          Teach new methods before 14:00 at the counter or bookbindery, between batches and
          services.
        </p>
      )}
      {kitchenMethods
        .filter((m) => recorded(w, foodFor(m)))
        .map((m) => {
          const trained = c.learned.includes(m)
          const issue = cookProblem(w, m)
          const duration = kitchenTime(m)
          return (
            <div className="line" key={m}>
              <div className="row">
                <div>
                  <h3>{kitchenName(m)}</h3>
                  <small>
                    {countLabel(methods[foodFor(m)].yield, m === 'pearJar' ? 'jar' : 'portion')} ·{' '}
                    {duration} min
                    {trained ? ' · Trained' : ''}
                  </small>
                </div>
                {trained ? (
                  <button
                    disabled={!!issue}
                    aria-label={'Make ' + kitchenName(m) + ' for ' + cookFee + ' coins'}
                    onClick={() => act({ type: 'assignCook', method: m })}
                  >
                    Make · {cookFee} coins
                  </button>
                ) : (
                  <button
                    className="soft"
                    disabled={!canTeach(w)}
                    aria-label={'Teach ' + kitchenName(m)}
                    onClick={() => act({ type: 'teachCook', method: m })}
                  >
                    Teach
                  </button>
                )}
              </div>
              {trained && !active && (
                <small>{issue || 'Ready at ' + time(w.tick + duration * minute)}</small>
              )}
            </div>
          )
        })}
      <button className="soft" onClick={() => panel('')}>
        Back to the day
      </button>
    </>
  )
}
