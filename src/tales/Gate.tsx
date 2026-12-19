import { act } from '../game/session'
import { minute, time } from '../content'
import { calendar } from '../sim/calendar'
import type { World } from '../sim/model'
import { gateProblem, titles } from '../sim/tales'
import type { SceneProps } from './types'

export function AtSupper({ w }: { w: World }) {
  const t = w.town!.tales
  if (!t.invitation) return null
  const first = t.invitation === w.day
  return (
    <section className="story-offer">
      <p className="kicker">{first ? titles.gate : 'At the far end of the table'}</p>
      {first && (
        <p>
          Somebody asks how early you get up. By the time the question gets to the other end of the
          table, six people have invited themselves over for breakfast.
        </p>
      )}
      {!!t.film.ending && (
        <p>
          The assistant folds her programme twice and slips it under Grandma’s wobbling chair. “Best
          seat in the house.”
        </p>
      )}
      {!!t.ferry.ending && (
        <p>
          {first
            ? 'Grandma passes you a sketch of your gate. Under it, in the bookbinder’s neat black hand, “I’ll come and get you.”'
            : 'The bookbinder shows a schoolchild how to fold a little paper shoe.'}
        </p>
      )}
      {!!t.bowl.ending && (
        <p>
          The youngest is painting birds in spilled tea. Mum guides one little finger through the
          fork of a tail. Her other hand holds her bowl.
        </p>
      )}
      {first && (
        <>
          <p>
            You count how many steamer loads you’ll need. Grandma turns your counting hand palm up.
            “Let me borrow your chopstick.” With the blunt end she traces a small square.
          </p>
          <blockquote>“Here’s your gate. We’re picking you up. We’ll eat on the way.”</blockquote>
          <b>Home · Tomorrow before 09:00</b>
          <p>Change the day at Home if you have plans.</p>
        </>
      )}
    </section>
  )
}

export function Appointment({ w }: { w: World }) {
  const t = w.town?.tales
  if (!t?.invitation) return null
  const issue = gateProblem(w, 10)
  return (
    <div className="story-offer">
      <h3>{t.walked ? 'The walking club' : 'A knock at the back gate'}</h3>
      {issue ? (
        <p>{issue}</p>
      ) : (
        <button onClick={() => act({ type: 'knock' })}>
          {t.walked ? 'Meet the walking club' : 'Unhook the gate'}
        </button>
      )}
      {!t.walked && (
        <>
          <p>
            Day {t.appointment <= w.day ? ' ' + w.day : t.appointment} · Before 09:00 · 10 or 30 min
          </p>
          {([1, 2] as const).map((days) => (
            <button
              key={days}
              disabled={w.day + days === t.appointment}
              className="soft"
              onClick={() => act({ type: 'appointment', days })}
            >
              Send word · {days === 1 ? 'Tomorrow' : 'In two days'}
            </button>
          ))}
        </>
      )}
    </div>
  )
}

const route = {
  summer: 'Grandma opens a green pod with her thumbnails and passes it down the line.',
  autumn: 'On the bare step by the water, Grandma shows you where she lost a sandal.',
  winter:
    'Footprints lead from the cold paving to a sunny patch of wall. The whole club is leaning against it.',
  spring: 'Grandma has been marking every tree in flower. Today she hands you the pencil.',
}
export function Gate({ w, beat, page, choose }: SceneProps) {
  const t = w.town!.tales
  const path = w.town!.routines.grandma?.choice
  const first = !beat && !page
  return (
    <>
      <div
        className="gate-view"
        role="img"
        aria-label="Looking back towards the breakfast courtyard"
        style={{
          backgroundImage:
            "url('/art/courtyard" +
            (calendar(w).season === 'summer' ? '' : '-' + calendar(w).season) +
            ".webp')",
        }}
      />
      {first ? (
        <>
          {t.promised ? (
            <>
              <p>
                The bookbinder puts his pencil away. Beyond the gate, Grandma and the others have
                stopped to inspect somebody’s extraordinary gourd. You tell him he could have waited
                with the others.
              </p>
              <blockquote>“I said I’d come and get you.”</blockquote>
            </>
          ) : (
            <>
              <p>
                The youngest has been tapping the gate with a spoon. Grandma calls down the lane.
              </p>
              <blockquote>“How long does it take to get a man out of his own kitchen?”</blockquote>
            </>
          )}
          <button onClick={() => choose(1)}>Step out onto the road</button>
        </>
      ) : (
        <>
          {!beat && (
            <p>
              Behind you, the gate rattles. You turn to fix it. Through the gap in the wall you see
              a hand reach over, lift the hook and drop it neatly into place.{' '}
              {w.service ? 'You hear the clink of cups.' : 'Swallows fuss in the tiles.'} Grandma
              waits at the bend.
            </p>
          )}
          <p>
            {path === 'second'
              ? 'The club has saved you a seat in the shade.'
              : path === 'first'
                ? 'Two by two, the walkers set off along the old footpath.'
                : 'Grandma offers you the map. “You pick the route.”'}{' '}
            {route[calendar(w).season]}
          </p>
          {w.preorder?.day === w.day && <b>Three portions promised this morning.</b>}
          {w.shift && <small>Paid cover until {time(w.shift.until)}</small>}
          <div className="actions">
            {([10, 30] as const).map((m) => (
              <button
                key={m}
                disabled={!!gateProblem(w, m)}
                onClick={() => choose(-1, m === 10 ? 1 : 2)}
              >
                {m === 10 ? 'Short way home' : 'Long way to the lake'} · {m} min ·{' '}
                {time(w.tick + m * minute)}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
