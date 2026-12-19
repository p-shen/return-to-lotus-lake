import { characterArt } from '../square/characters/assets'
import { minute, night } from '../content'
import { act, panel } from '../game/session'
import { allSites } from '../sim/map'
import { grandmaPlace, localPlace, locals, visitLength, type Local } from '../sim/routines'
import { calendar } from '../sim/calendar'
import { seats } from '../sim/equipment'
import type { World } from '../sim/model'

export const stories = {
  grandma: {
    name: 'Grandma',
    frame: 1,
    heading: 'The walking club',
    greeting:
      '“We’re drawing a map of our morning walks. They’ve given me the job of choosing where to stop.”',
    options: ['Follow the old footpath', 'Look for a place to sit'],
    first: [
      'Grandma takes you down a path just wide enough for two. “I wore my apron the first time I came this way. I still thought someone might call me back.”',
      'You try every seat along the water. “That’s the one.” Grandma points to a patch of shade with a view of the ferry.',
    ],
    next: [
      '“We took the footpath again. I’ve learnt which doors open early and who has the best stories before breakfast.”',
      '“Three of us squeezed onto that seat yesterday. Now we’ve promised to meet there every week.”',
    ],
    last: [
      'Grandma unrolls the map. Beside the footpath she’s drawn you in your apron. Up ahead, a little group of women is waiting.',
      'Right in the middle of the map is a bench. A fourth figure fills the space between two friends. “That’s your place.”',
    ],
    again: '“They’ve put me in charge of the next walk, too. Bring comfortable shoes.”',
  },
  assistant: {
    name: 'Assistant',
    frame: 2,
    heading: 'The night show',
    greeting: '“I’m trying to put on a film by the water. Here, will you look at my programme?”',
    options: ['Read the first page', 'Find a white wall'],
    first: [
      'The plan is for a tiny outdoor cinema. The first film is a reel of the village as it was thirty years ago.',
      'The white end wall of a shed faces the water. “We could watch from the boats!”',
    ],
    next: [
      '“I spotted Grandma in the old reel. I’m going to ask her which year the bridge was built.”',
      '“People have offered their boats. We’ll put out chairs as well for anyone who gets seasick.”',
    ],
    last: [
      'At the first screening, Grandma shouts her own name. She can still pick out her friends in the crowd.',
      'A row of tiny lights bobs on the water. Someone on shore starts the applause and the people in the boats join in.',
    ],
    again: '“I’ve got a comedy for the next screening. Let’s see who laughs first.”',
  },
  supplier: {
    name: 'Supplier',
    frame: 4,
    heading: 'What the wheels remember',
    greeting:
      '“Someone at the school has asked me to draw my route. I can push this cart in my sleep, but give me a pencil…”',
    options: ['Mark the steepest stretch', 'Draw the first stop'],
    first: [
      'You draw the slope up to the stone bridge. He adds a little pair of hands to the back of the cart. “Somebody always helps there.”',
      'A little square for the courtyard. He leans over and adds a plume of steam from the roof.',
    ],
    next: [
      'The slope has sprouted names. “Every person who’s given me a push. I keep thinking of more.”',
      '“Your steamer’s the landmark now.” He shows you a much larger cloud above the courtyard.',
    ],
    last: [
      'The class has drawn a route of its own. It passes the bridge just as the cart is due. “Look at all those little hands.”',
      'The schoolchildren have put steam over every house on the route. “They know somebody makes breakfast in each one.”',
    ],
    again: '“They’ve sent me a new drawing of the bridge. It’s flatter than I remember.”',
  },
  regular: {
    name: 'Household regular',
    frame: 3,
    heading: 'The mended handle',
    greeting: '“This one has carried so many breakfasts. I want to mend it before my next trip.”',
    options: ['Count the baskets', 'Unwind the old string'],
    first: [
      'You count three, each smaller than the last. The little basket once held a single breakfast on the way to school.',
      'Under the string is a strip of faded blue cloth. “From a school uniform. That’s how old the basket is.”',
    ],
    next: [
      'A new handle has been woven onto the little basket. “The youngest wants to come with me to collect breakfast.”',
      'The old cloth now lines the basket. A child has stitched one bright blue wave across it.',
    ],
    last: [
      '“I thought I’d be carrying both. Halfway home, a little hand took mine and wouldn’t give it back.”',
      'She shows you the basket. Blue waves run all the way around the lining. “Each of us did one.”',
    ],
    again: '“The handle is holding up. Now everyone wants a little basket of their own.”',
  },
} as const
const seasons = {
  summer: 'Grandma passes around a bowl heaped with fresh lotus seeds.',
  autumn: 'The water has drawn back. Grandma can see the step where she left a sandal last summer.',
  winter:
    'Grandma warms her hands on a covered cup and points out the lowest mark the water has left.',
  spring: 'Grandma has brought the first sketch of the flowering trees along the towpath.',
}
function face(who: Local) {
  return (
    <span className="portrait cast-face" aria-hidden="true">
      <img
        src={characterArt('townspeople')}
        alt=""
        style={{
          left: (-(stories[who].frame % 4) * 400) / 3 + '%',
          top: who === 'supplier' ? '-178%' : 0,
        }}
      />
    </span>
  )
}
function place(w: World, who: Local) {
  const p = localPlace(w, who)
  return allSites.find((s) => s.id === p?.location)?.name
}

function scene(w: World, who: Local) {
  const m = w.town!.routines[who]
  const story = stories[who]
  if (!m) return story.greeting
  const i = m.choice === 'first' ? 0 : 1
  return m.visits === 1
    ? story.first[i]
    : m.visits === 2
      ? story.next[i]
      : m.visits === 3
        ? story.last[i]
        : story.again
}
export function LocalSchedule({ w }: { w: World }) {
  if (!w.town) return null
  const grandma = grandmaPlace(w, 500 * minute).location
  return (
    <>
      {locals.map((who) => {
        const m = w.town!.routines[who]
        return (
          <div key={who} className="person-row line">
            {face(who)}
            <div>
              <h3>
                {stories[who].name} · {place(w, who) ?? 'Later today'}
              </h3>
              <small>
                {who === 'grandma'
                  ? 'Bridge before 09:00 · Bench until 11:30 · ' +
                    (seats(w) ? 'Courtyard tables' : 'Bookbindery for tea') +
                    ' until 13:00 · ' +
                    (grandma === 'bindery' ? 'Bookbindery' : 'Family allotment') +
                    ' until 17:00 · Bench after 17:00'
                  : who === 'assistant'
                    ? 'Reading at the bookbindery after 17:00'
                    : who === 'regular'
                      ? 'At the boat landing from 17:00'
                      : 'At the cart in the courtyard'}
              </small>
              {m && (
                <p>
                  {stories[who].heading} ·{' '}
                  {m.visits === 4 ? stories[who].last[m.choice === 'first' ? 0 : 1] : scene(w, who)}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}
export function StopBy({ w }: { w: World }) {
  if (!w.town) return null
  const site = w.panel === 'inspect' ? 'bench' : w.panel
  return locals.map((who) => {
    if (localPlace(w, who)?.location !== site) return null
    const m = w.town!.routines[who]
    const story = stories[who]
    const late = w.tick + visitLength * minute > night
    const already = m?.day === w.day
    return (
      <div key={who} className="line">
        <div className="person-row">
          {face(who)}
          <div>
            <p className="kicker">{story.name}</p>
            <h3>{story.heading}</h3>
          </div>
        </div>
        {who === 'grandma' && <p>{seasons[calendar(w).season]}</p>}
        {already ? (
          <p>{scene(w, who)}</p>
        ) : late ? (
          <p>Come back another day.</p>
        ) : m ? (
          <button onClick={() => act({ type: 'visitNeighbor', who })}>
            Spend time with {who === 'grandma' ? 'Grandma' : 'the ' + story.name.toLowerCase()} ·{' '}
            {visitLength} min
          </button>
        ) : (
          <>
            <p>{story.greeting}</p>
            <p className="note">
              Take {visitLength} minutes together.
              {w.service ? ' Service continues while you’re away.' : ''}
            </p>
            {story.options.map((s, i) => (
              <button
                className={i ? 'soft' : ''}
                key={s}
                onClick={() => act({ type: 'visitNeighbor', who, choice: i ? 'second' : 'first' })}
              >
                {s}
              </button>
            ))}
          </>
        )}
      </div>
    )
  })
}
export function AfterVisit({ w }: { w: World }) {
  const who = w.town!.visiting!
  const story = stories[who]
  return (
    <>
      <div className="person-row">
        {face(who)}
        <div>
          <p className="kicker">{story.name} · A little time together</p>
          <h2>{story.heading}</h2>
        </div>
      </div>
      <blockquote>{scene(w, who)}</blockquote>
      {who === 'supplier' && w.town!.routines.supplier!.visits === 1 && (
        <p>
          “I go right past your kitchen. Stop by the cart if you’d like to leave a standing order
          for the mornings.”
        </p>
      )}
      {who === 'grandma' && w.shift && (
        <p>“Hear the kettle? Your assistant has it. We can sit here a little longer.”</p>
      )}
      <button onClick={() => panel('')}>Back to the day</button>
    </>
  )
}
export function QuietBench({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">By the lake</p>
      <h2>Lakeside bench</h2>
      {localPlace(w, 'grandma')?.location !== 'bench' && (
        <p>
          Grandma’s spending time at the {place(w, 'grandma')?.toLowerCase()}. She’ll be back here
          at {w.tick < 180 * minute ? '09:00' : '17:00'}.
        </p>
      )}
      <StopBy w={w} />
      <button className="soft" onClick={() => panel('')}>
        Back to the lake
      </button>
    </>
  )
}
export function Terrace({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">By the kitchen</p>
      <h2>Courtyard tables</h2>
      {seats(w) === 0 ? (
        <p>Rain on the tables. Customers will take breakfast home.</p>
      ) : (
        <>
          <p>
            Four seats · {w.seats.length} in use · {w.tickets.filter((t) => t.dine).length} waiting
            at the counter
          </p>
          {w.seats.map((s) => (
            <p key={s.seat}>
              {s.guest} ·{' '}
              {w.tick - s.at >= 20 * minute ? 'Clearing the place' : 'Having a quiet moment'}
            </p>
          ))}
          <p className="note">
            Diners collect their orders at the counter. Each seat clears on its own.
          </p>
        </>
      )}
      <StopBy w={w} />
      <button className="soft" onClick={() => panel('')}>
        Back to the courtyard
      </button>
    </>
  )
}
