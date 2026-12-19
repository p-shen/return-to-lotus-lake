import { characterArt } from '../square/characters/assets'
import { minute, night } from '../content'
import { act, panel } from '../game/session'
import { memories, reminder, keepsake } from '../keepsakes'
import { mayGrow, mayVisit, nextOuting, stages, type Child } from '../sim/family'
import { townPlaces } from '../sim/map'
import type { World } from '../sim/model'
import { roles } from '../sim/people'
import { Portrait } from './People'

const frameAt = [4, 5, 6, 7, 3] as const
function Figure({
  frame,
  original = false,
  x,
  height,
  flip = false,
  front = false,
}: {
  frame: number
  original?: boolean
  x: number
  height: number
  flip?: boolean
  front?: boolean
}) {
  const second = frame >= 4
  const atlas = original ? 'townspeople' : 'neighbors'
  const cell = 512
  return (
    <span
      className="figure"
      style={{
        left: x + '%',
        height: height + '%',
        bottom: front ? '10%' : '15%',
        transform: 'translateX(-50%)' + (flip ? ' scaleX(-1)' : ''),
        aspectRatio: '384 / ' + cell,
      }}
    >
      <span>
        <img
          src={characterArt(atlas)}
          alt=""
          onError={(e) => {
            e.currentTarget.hidden = true
          }}
          style={{
            left: -(frame % 4) * 100 + '%',
            top: second ? (-(1024 - cell) / cell) * 100 + '%' : 0,
          }}
        />
      </span>
    </span>
  )
}
export function FamilyRoom({ w }: { w: World }) {
  const bond = w.town!.people.bond!
  const c = w.town!.family.child
  return (
    <div className="family-room" aria-hidden="true">
      {c?.stage === 0 ? (
        <Figure frame={4} x={21} height={54} />
      ) : (
        <Figure frame={0} original x={c ? 15 : 21} height={54} />
      )}
      <Figure
        frame={bond.who === 'binder' ? 0 : 1}
        flip
        x={c && c.stage > 0 ? 44 : 38}
        height={52}
      />
      {!!c && c.stage > 0 && (
        <Figure frame={frameAt[c.stage]} height={[0, 36, 40, 46, 51][c.stage]} x={29} front />
      )}
    </div>
  )
}

function OutingNote({ c }: { c: Child }) {
  const destination = nextOuting(c)
  if (!destination) return null
  const place = townPlaces.find((p) => p.id === destination)!
  return (
    <p className="notice">
      Take a walk together · Visit the {place.name.toLowerCase()} across the canal whenever you
      like.
    </p>
  )
}
export function FamilyButton({ w }: { w: World }) {
  const bond = w.town?.people.bond
  if (!bond?.wedding) return null
  const c = w.town!.family.child
  return (
    <div className="line">
      <button onClick={() => act({ type: 'familyTime' })}>
        Family time · {c ? stages[c.stage] : 'Our home'}
      </button>
      {c && <OutingNote c={c} />}
    </div>
  )
}
export function GrowingNotes({ w }: { w: World }) {
  const bond = w.town?.people.bond
  const c = w.town?.family.child
  if (!bond?.wedding) return null
  return (
    <>
      <p>
        <b>Day {bond.wedding} · Our wedding</b>
        <br />
        Two cups at home with the {roles[bond.who].toLowerCase()}.
      </p>
      {c && (
        <>
          <h3>Growing up by the lake · {stages[c.stage]}</h3>
          <p>We welcomed our child on day {c.since}.</p>
          {c.moments.map((m, i) => (
            <p key={i}>
              <b>
                {stages[i]} · {keepsake(c, i)}
              </b>
              <br />
              {m.outing
                ? memories[i].walks[m.choice === 'first' ? 0 : 1]
                : memories[i].answers[m.choice === 'first' ? 0 : 1]}
            </p>
          ))}
          <OutingNote c={c} />
        </>
      )}
    </>
  )
}
function TimeNotice({ w, minutes = 20 }: { w: World; minutes?: number }) {
  return w.tick + minutes * minute <= night ? (
    <p className="note">
      Allow {minutes} minutes.{w.service ? ' The counter keeps running while you’re together.' : ''}
    </p>
  ) : (
    <p className="notice">It’s late. There’s time for this another day.</p>
  )
}
export function FamilyWalk({ w }: { w: World }) {
  const c = w.town?.family.child
  if (!c || nextOuting(c) !== w.panel) return null
  return (
    <div className="person-row line">
      <Portrait frame={frameAt[c.stage]} />
      <div>
        <p className="kicker">A walk together · {stages[c.stage]}</p>
        <h3>{keepsake(c, c.stage)}</h3>
        <TimeNotice w={w} minutes={25} />
        <button disabled={w.tick + 25 * minute > night} onClick={() => act({ type: 'familyWalk' })}>
          Go together · 25 min
        </button>
      </div>
    </div>
  )
}

function AtOurWindow({ c, w }: { c: Child; w: World }) {
  const { step } = w.town!.family
  const memory = memories[c.stage]
  const moment = c.moments[c.stage]
  const choice = moment?.choice === 'first' ? 0 : 1
  const late = w.tick + 20 * minute > night
  if (step === 'outing')
    return (
      <>
        <div className="person-row">
          <Portrait frame={frameAt[c.stage]} />
          <h2>{keepsake(c, c.stage)}</h2>
        </div>
        <blockquote>{memory.walks[choice]}</blockquote>
        <p className="note">Saved in your family notebook.</p>
      </>
    )
  if (step === 'visit')
    return (
      <>
        <h2>{keepsake(c, c.stage)}</h2>
        <blockquote>{memory.return[choice]}</blockquote>
      </>
    )
  return (
    <>
      <h2>{memory.title}</h2>
      {!moment ? (
        <>
          <p>{memory.question}</p>
          {c.stage > 0 && <blockquote>{reminder(c)}</blockquote>}
          <TimeNotice w={w} />
          {memory.choices.map((text, i) => (
            <button
              disabled={late}
              key={text}
              onClick={() => act({ type: 'childMoment', choice: i === 0 ? 'first' : 'second' })}
            >
              {text}
            </button>
          ))}
        </>
      ) : (
        <>
          <blockquote>
            {step === 'moment'
              ? memory.answers[choice]
              : moment.outing
                ? memory.walks[choice]
                : memory.answers[choice]}
          </blockquote>
          <OutingNote c={c} />
          {step === 'home' && mayVisit(w, c) && (
            <>
              <TimeNotice w={w} />
              <button disabled={late} onClick={() => act({ type: 'visitChild' })}>
                Spend time together · 20 min
              </button>
            </>
          )}
          {mayGrow(w, c) && step === 'home' ? (
            <div className="line">
              <p>Stay here as long as you like, or talk about the next stage together.</p>
              <button className="soft" onClick={() => act({ type: 'talkAboutGrowing' })}>
                Talk about growing up
              </button>
            </div>
          ) : (
            moment.outing &&
            c.stage < 4 && (
              <p className="note">
                Another day, you can decide whether to move on to{' '}
                {stages[c.stage + 1].toLowerCase()}.
              </p>
            )
          )}
        </>
      )}
    </>
  )
}

export function GrowingUp({ w }: { w: World }) {
  const { step, child: c } = w.town!.family
  const partner = roles[w.town!.people.bond!.who].toLowerCase()
  const confirm = step === 'confirm'
  return (
    <>
      <p className="kicker">
        {step === 'outing' ? 'Out together' : 'Our home'} · {c ? stages[c.stage] : 'Two cups'}
      </p>
      {confirm ? (
        <>
          <h2>{c ? 'A new page · ' + stages[c.stage + 1] : 'A third place at home'}</h2>
          <p>
            {c
              ? 'Keep your memories and begin the next stage together. You can stay here for as many seasons as you like. Once you move on, this stage becomes a memory.'
              : 'Welcome a baby into the family? This is a permanent choice. Your child will grow up only when you choose. You and the ' +
                partner +
                ' can also keep your home just as it is.'}
          </p>
          <button onClick={() => act({ type: 'confirmGrowth' })}>
            {c ? 'Begin the next stage' : 'Welcome a child'}
          </button>
        </>
      ) : c ? (
        <AtOurWindow c={c} w={w} />
      ) : (
        <>
          <h2>The room behind the courtyard</h2>
          <p>
            Every morning there are two cups on the sill. One for you and one for the {partner}.
          </p>
          <blockquote>
            “I like our life here. Some days I wonder what it would be like to raise a child by this
            window.”
          </blockquote>
          <p>There’s no hurry. The decision is yours.</p>
          <button onClick={() => act({ type: 'talkAboutGrowing' })}>Talk about a child</button>
        </>
      )}
      <button className="soft" onClick={() => panel(confirm ? 'home' : '')}>
        {confirm ? 'Leave it for now' : step === 'outing' ? 'Back to the lane' : 'Back to the day'}
      </button>
    </>
  )
}
