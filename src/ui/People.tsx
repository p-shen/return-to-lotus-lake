import { characterArt } from '../square/characters/assets'
import { LocalSchedule } from './Routines'
import { minute, night } from '../content'
import { act, panel } from '../game/session'
import { outdoors } from '../sim/streets'
import { scheduledResident } from '../sim/townLife'
import { nearby, townPlaces, village } from '../sim/map'
import {
  canAsk,
  canMeetHere,
  roles,
  residents,
  meetingMinutes,
  whereabouts,
  type Person,
  type Intention,
} from '../sim/people'
import type { World } from '../sim/model'
import { answer, friendship, memory, projects } from '../visits'

export function Portrait({ frame }: { frame: number }) {
  const row = frame < 4 ? 0 : 1
  return (
    <span aria-hidden="true" className="portrait">
      <img
        alt=""
        src={characterArt('neighbors')}
        onError={(e) => {
          e.currentTarget.hidden = true
        }}
        style={{
          left: (-(frame % 4) * 400) / 3 + '%',
          top: row ? '-178%' : 0,
        }}
      />
    </span>
  )
}
const destination = (w: World, id: Person, tick = w.tick) =>
  townPlaces.find((s) => s.id === whereabouts(w, id, tick))!.name
function atPresent(w: World, who: Person) {
  const p = outdoors(w) && scheduledResident(w, roles[who])
  if (!p) return 'Now at ' + destination(w, who)
  return (p.moving ? 'On the way to ' : 'Now at ') + village.find((site) => site.id === p.id)!.name
}
export function TownBook({ w }: { w: World }) {
  if (!w.town) return null
  return (
    <details className="line">
      <summary>Neighbors & whereabouts</summary>
      {residents.map((who, i) => (
        <div className="person-row line" key={who}>
          <Portrait frame={i} />
          <div>
            <h3>
              {roles[who]} · {friendship(w, who)}
            </h3>
            <p>
              <b>{atPresent(w, who)}</b> · {memory(w, who)}
            </p>
            <small>
              Morning · {destination(w, who, 0)}
              <br />
              From noon · {destination(w, who, 360 * minute)}
              <br />
              From 17:00 · {destination(w, who, 660 * minute)}
            </small>
          </div>
        </div>
      ))}
      <LocalSchedule w={w} />
    </details>
  )
}
export function Neighbors({ w }: { w: World }) {
  if (!w.town) return null
  const site = nearby(w)?.id
  return residents.map((who, i) => {
    if (!canMeetHere(w, who, site)) return null
    return (
      <div key={who} className="person-row line">
        <Portrait frame={i} />
        <div>
          <p className="kicker">{friendship(w, who)}</p>
          <h3>{roles[who]}</h3>
          <button onClick={() => act({ type: 'meet', who })}>
            Talk to the {roles[who].toLowerCase()}
          </button>
        </div>
      </div>
    )
  })
}
const intentions = {
  date: 'Ask on a date',
  part: 'Return to friendship',
  marry: 'Talk about marriage',
}
const confirms = {
  date: 'Yes, ask on a date',
  part: 'End dating and stay friends',
  marry: 'Make our vows and marry',
}
function Greeting({ w, who }: { w: World; who: Person }) {
  const { bond } = w.town!.people
  const f = w.town!.people[who]
  const project = projects[who]
  const couple = bond?.who === who
  const choice = f.visits === 1 || (couple && bond.dates === 1)
  const activity =
    f.visits === 0
      ? project.firstButton
      : f.visits === 2
        ? project.finishButton
        : couple
          ? bond.wedding
            ? 'Spend time together'
            : 'Go on a date'
          : 'Spend time as friends'
  const options =
    f.visits === 1 ? project.options : ['Walk the quiet towpath', 'Visit the busy market']
  const enough = w.tick + minute * meetingMinutes('spend') <= night
  const meeting = f.last !== w.day
  const opportunities = (['date', 'marry', 'part'] as Intention[]).filter((what) =>
    canAsk(w, who, what),
  )
  const greeting =
    f.visits === 0
      ? project.introduction
      : f.visits === 1
        ? project.question
        : f.visits === 2
          ? '“I’ve been waiting to show you. I kept your idea.”'
          : couple && bond.wedding
            ? '“' + project.work + '”'
            : couple && bond.dates === 1
              ? '“We’ve got a little time. Where shall we go?”'
              : '“I’m glad you stopped by. I was just thinking about the day we finished it.”'
  return (
    <>
      <blockquote>
        {meeting ? greeting : '“You’re back. It was good to have a little time together today.”'}
      </blockquote>
      {f.visits === 3 && <p>{memory(w, who)}</p>}
      {couple && bond.preference && (
        <p className="note">
          {bond.preference === 'second'
            ? 'Our first walk through the busy market.'
            : 'Our quiet walk along the towpath.'}
        </p>
      )}
      {!meeting || !enough ? (
        <p className="notice">
          Come back another day. I’ll be at the {destination(w, who, 0).toLowerCase()} in the
          morning.
        </p>
      ) : (
        <>
          <p className="note">
            Your choice advances the day by 20 minutes. The counter keeps its schedule.
          </p>
          {choice ? (
            options.map((option, i) => (
              <button
                key={option}
                onClick={() => act({ type: 'spendTime', reply: i === 0 ? 'first' : 'second' })}
              >
                {option}
              </button>
            ))
          ) : (
            <button onClick={() => act({ type: 'spendTime' })}>{activity} · 20 min</button>
          )}
        </>
      )}
      {opportunities.length > 0 && (
        <div className="line">
          {opportunities.map((what) => (
            <button key={what} className="soft" onClick={() => act({ type: 'intention', what })}>
              {intentions[what]}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
export function Company({ w }: { w: World }) {
  const scene = w.town?.people.encounter
  if (!scene) return null
  const { who, step } = scene
  const confirm = step === 'date' || step === 'marry' || step === 'part' ? step : null
  return (
    <>
      <div className="person-row">
        <Portrait frame={who === 'binder' ? 0 : 1} />
        <div>
          <p className="kicker">
            {roles[who]} · {friendship(w, who)}
          </p>
          <h2>
            {confirm
              ? intentions[confirm]
              : step === 'wedding'
                ? 'Two cups at home'
                : projects[who].title}
          </h2>
        </div>
      </div>
      {step === 'hello' ? (
        <Greeting w={w} who={who} />
      ) : (
        <>
          <blockquote>{answer(w)}</blockquote>
          {confirm && (
            <>
              {confirm === 'marry' && (
                <p>
                  Share a home permanently. Both of you keep your own work. Children are a separate
                  choice.
                </p>
              )}
              <button onClick={() => act({ type: 'confirmIntention' })}>
                {confirms[confirm]} · {meetingMinutes(confirm)} min
              </button>
            </>
          )}
          {(step === 'first' || step === 'decided') && <p>{memory(w, who)}</p>}
        </>
      )}
      <button className="soft" onClick={() => panel('')}>
        {confirm ? 'Leave it for now' : 'Back to the lane'}
      </button>
    </>
  )
}
