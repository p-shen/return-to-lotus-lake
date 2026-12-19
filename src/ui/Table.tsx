import { AtSupper } from '../tales/Gate'
import { act, panel } from '../game/session'
import { familyTable, lanterns, time } from '../content'
import { memories } from '../keepsakes'
import { calendar, dateLabel, gatherings, seasons, seasonNames, type Season } from '../sim/calendar'
import { cropNames } from '../sim/land'
import { residents, roles, type Person } from '../sim/people'
import {
  attended,
  offerings,
  seatsOpen,
  mayInvite,
  partnerAtTable,
  shareMinutes,
  tableMemory,
  type TableMemory,
} from '../sim/table'
import type { World } from '../sim/model'

const stories = {
  summer: {
    intro:
      'The last lantern needs two pairs of hands. Grandma keeps a place for you beside the basket of seedpods.',
    listen:
      '“See the lights all the way to the landing? We went down there this morning. I’ve walked that road for years and never realized how many people know my name.”',
    stories:
      'You tell the table about your first morning back. Grandma interrupts to put the apron on you again. Someone ties the strings in an enormous bow.',
    offering:
      'You pass a handful of fresh lotus seeds down the table. The empty husks find their way back to you.',
    home: 'Grandma shows you her drawings of the boats. She’s used up the back of every old menu in the house.',
  },
  autumn: {
    intro:
      'Each time the table fills up, the neighbors bring another plank and lay it across two stools. The end has almost reached the bridge.',
    listen:
      '“They used to put me at the end so I could jump up for the kettle. This year I’m sitting right in the middle. They’ll have to pass it to me.”',
    stories:
      'You tell them about the breakfast basket with room for an extra guest. Three households start comparing the size of their baskets. Someone adds another plank.',
    offering:
      'The pears are sliced thin enough for everyone to get a piece. Grandma keeps one of the pips.',
    home: 'A pear rolls across the table. Grandma catches it in her sleeve, then shows you a letter from a friend who moved upriver.',
  },
  winter: {
    intro:
      'The wind drives everyone indoors. Wet scarves hang from the rafters. A friend of Grandma’s has brought a second pot.',
    listen:
      '“I promised we’d walk every morning. Yesterday we got as far as the end of the lane. Then we stood there talking until it was time for lunch.”',
    stories:
      'You describe the day you trusted someone else with the kettle. Grandma’s friend laughs. “I was with her. We had to sit where she could hear it.”',
    offering:
      'The lotus root goes into the pot. A child holds a slice up to the light and counts the little windows.',
    home: 'Grandma and her friend have been trading songs from opposite sides of the stove. They agree on exactly one verse.',
  },
  spring: {
    intro:
      'The first tea goes to the oldest walker. She hands the cup straight to a girl who has just learned to whistle.',
    listen:
      '“I signed us up to lead the walk. Don’t worry. I’ve already told them you might be a little late if a boat comes in hungry.”',
    stories:
      'You sketch the garden on the back of an old menu. By the time it comes back around, every neighbor has added something.',
    offering:
      'One handful of herbs perfumes the whole table. A neighbor asks where you found them.',
    home: 'Grandma’s walking group has marked every tree in flower along the canal. You agree to add the ones on your side of the lake.',
  },
} as const
const partners = {
  binder:
    'Your husband slips a new page into the family notebook. “We’re going to need a thicker spine.”',
  wright:
    'Your wife has brought the low folding stool she uses at the yard. There’s always room for one more.',
}
const friends = {
  binder:
    'The bookbinder hands around a book of ferry stories. Everyone tries to find someone they know.',
  wright:
    'The boatwright has brought her sketch for the next ferry. Three people offer to be the first passenger.',
}
function afterDusk(season: Season, tick?: number) {
  // Earlier notebooks used one print per season and recorded only the date.
  return tick === undefined ? season === 'summer' || season === 'winter' : tick >= lanterns
}

function AtTheTable({ w, meal, home = false }: { w: World; meal: TableMemory; home?: boolean }) {
  const day = { ...w, day: meal.day }
  const { season } = calendar(day)
  const story = stories[season]
  const listening =
    season === 'summer' && !afterDusk(season, meal.servedAt)
      ? '“Hold that end for me. We’ll carry these down to the landing tonight. Last year it took an hour. I had to stop and say hello at every door.”'
      : story.listen
  return (
    <>
      <p>
        {w.panel !== 'table' && (
          <b>
            {dateLabel(day)}
            {meal.servedAt !== undefined && ' · ' + time(meal.servedAt)}
            <br />
          </b>
        )}
        A hotpot of {meal.pot} and seasonal vegetables.
      </p>
      <blockquote>
        {home
          ? meal.choice === 'listen'
            ? story.home
            : 'You tell Grandma about the courtyard. “I like hearing about the place from this side of the counter,” she says.'
          : meal.choice === 'listen'
            ? listening
            : story.stories}
      </blockquote>
      {meal.bring && <p>{story.offering}</p>}
      {meal.guest && <p>{friends[meal.guest]}</p>}
      {meal.partner && <p>{partners[meal.partner]}</p>}
      {meal.child !== null && <p>{memories[meal.child].gathering}</p>}
    </>
  )
}
export function SeasonPicture({ season, tick }: { season: Season; tick?: number }) {
  const dusk = afterDusk(season, tick)
  return (
    <div
      className={'season-scene season-' + season + (dusk ? ' dusk' : ' daylight')}
      role="img"
      aria-label={
        gatherings[season] +
        ' with Grandma and the neighbors ' +
        (dusk ? 'after dusk' : 'in daylight')
      }
    />
  )
}

export function JoinTable({ w }: { w: World }) {
  if (!w.town || (w.panel !== 'home' && w.panel !== 'bridge')) return null
  const { festival, season } = calendar(w)
  const bridge = w.panel === 'bridge'
  if (bridge && !festival)
    return (
      <p>
        Come on the last two days of {season} for {gatherings[season].toLowerCase()}.
      </p>
    )
  if (attended(w, w.panel))
    return (
      <p>
        {bridge
          ? 'You’ve already celebrated together this season.'
          : 'You’ve already shared a meal at home today.'}{' '}
        See your family notebook.
      </p>
    )
  if (!seatsOpen(w, w.panel)) return <p>The neighbors have put the bowls away for the night.</p>
  return (
    <div className={bridge ? 'notice' : 'home-table'}>
      {bridge && <h3>{gatherings[season]}</h3>}
      <button className={bridge ? '' : 'soft'} onClick={() => act({ type: 'joinTable' })}>
        {bridge ? 'Join the gathering' : 'Share a meal at home'} · {shareMinutes} min
      </button>
    </div>
  )
}
export function TableNotes({ w }: { w: World }) {
  const t = w.town?.table
  if (!t) return null
  const count = Object.keys(t.holidays).length
  return (
    <>
      {t.home && (
        <details>
          <summary>Last meal at home · {t.home.pot}</summary>
          <AtTheTable w={w} meal={t.home} home />
        </details>
      )}
      {count > 0 && (
        <h3>{count === 4 ? 'Four seasons at the table' : 'Gatherings at the bridge'}</h3>
      )}
      {seasons.map((season) => {
        const m = t.holidays[season]
        if (!m) return null
        const { year } = calendar({ ...w, day: m.day })
        return (
          <details key={season} className="table-entry">
            <summary>
              <SeasonPicture season={season} tick={m.servedAt} /> {gatherings[season]} · Year {year}{' '}
              · {m.pot}
            </summary>
            <AtTheTable w={w} meal={m} />
          </details>
        )
      })}
    </>
  )
}
export function Table({ w }: { w: World }) {
  const { plan } = w.town!.table
  if (!plan) return null
  const { season, year } = calendar(w)
  const home = plan.place === 'home'
  const story = stories[season]
  const crop = offerings[season]
  const qty = w.town!.land.basket[crop]
  const guests = residents.filter((who) => mayInvite(w, who))
  const partner = partnerAtTable(w)
  return (
    <>
      <p className="kicker">
        {seasonNames[season]} · Year {year} · {home ? 'Home' : 'Stone bridge'}
      </p>
      <h2>{home ? 'An extra bowl' : gatherings[season]}</h2>
      {plan.joined ? (
        <>
          <AtTheTable w={w} meal={tableMemory(w, plan.place)!} home={home} />
          {!home && <AtSupper w={w} />}
        </>
      ) : (
        <>
          <p>
            {home
              ? 'Grandma has brought vegetables from her friends’ gardens. “Which pot shall we put on?”'
              : story.intro}
          </p>
          {partner && (
            <p>
              Your {partner === 'binder' ? 'husband' : 'wife'}{' '}
              {w.town!.family.child ? 'and your child will join you.' : 'will join you.'}
            </p>
          )}
          <label>
            Hotpot with seasonal vegetables
            <select
              value={plan.pot}
              onChange={(e) => act({ type: 'pot', pot: e.target.value as typeof plan.pot })}
            >
              {familyTable.pots.map((p) => (
                <option value={p} key={p}>
                  {p[0].toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </label>
          {guests.length > 0 && (
            <label>
              Invite a guest
              <select
                value={plan.guest ?? ''}
                onChange={(e) =>
                  act({ type: 'invite', who: (e.target.value || null) as Person | null })
                }
              >
                <option value="">Keep the table as it is</option>
                {guests.map((g) => (
                  <option value={g} key={g}>
                    {roles[g]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {qty > 0 ? (
            <label className="offer">
              <input
                type="checkbox"
                checked={plan.bring}
                onChange={() => act({ type: 'contribute' })}
              />
              Bring {cropNames[crop].toLowerCase()} · 1 of {qty} from your basket
            </label>
          ) : (
            <p className="note">Come as you are. There’s enough for everyone.</p>
          )}
          <p className="note">
            The meal takes {shareMinutes} minutes.
            {w.service ? ' Service continues while you eat.' : ''} No charge.
          </p>
          <button onClick={() => act({ type: 'shareTable', choice: 'listen' })}>
            Listen to Grandma
          </button>
          <button onClick={() => act({ type: 'shareTable', choice: 'stories' })}>
            Tell a story
          </button>
        </>
      )}
      <button className="soft" onClick={() => panel('')}>
        {plan.joined ? 'Put the bowls away' : 'Another time'}
      </button>
    </>
  )
}
