import { landing } from '../sim/lakeside'
import { prices } from '../sim/cart'
import { spendable } from '../sim/purchase'
import { characterArt } from '../square/characters/assets'
import { act, panel, followGuide } from '../game/session'
import type { World } from '../sim/model'
import {
  duration,
  joined,
  meal,
  sitting,
  timeProblem,
  sailTicks,
  type Court,
  type Pier,
} from '../sim/courts'
import { minute } from '../content'
import { Icon } from './Icons'
import { calendar } from '../sim/calendar'
import { village } from '../sim/map'

type Scene = { line: string; answers: [string, string]; results: [string, string]; after: string }
function scene(w: World, id: Court): Scene {
  const c = w.town!.courts
  const last = c[id]
  const phase = joined(w, id) ? last!.phase : sitting(id, w.tick)
  if (id === 'tailor')
    return {
      line: last
        ? '“There’s another hole. At this rate we’ll have a patchwork cinema.”'
        : 'The tailor beckons through the laundry. “Tall one! Catch that corner before the sheet goes in the soup.”',
      answers: ['Fold the blue corner', 'Mend the little tear'],
      results: [
        last?.returning
          ? 'You take a step toward each other, then another. This time your corners meet exactly.'
          : 'You meet in the middle, nose to nose. A blue triangle covers a tear in the sheet. “Look for that when the moon comes up.”',
        'She lets you choose the patch. You cut a fish from a scrap of red cloth. “Now we’ll see if it swims.”',
      ],
      after:
        '“Use my gate anytime.” The Linen gate beside her washing line now leads straight to the school. The film starts at 18:00.',
    }
  if (id === 'brewer')
    return {
      line: last
        ? '“This jar’s been asking after you.” She sets two little cups on the wall.'
        : 'From the doorway the brewer holds out a spoon. “Tell me what you taste before I tell you what went in.”',
      answers: ['Try the cloudy rice drink', 'Taste the clear one'],
      results: [
        '“Warm rice, then pear.” She glances toward her tree. “Careful. The regulars at the noodle house think it’s a secret.”',
        'It tastes like the brown edge of a rice crust. “I let one batch go a little too long. Now they won’t drink it any other way.”',
      ],
      after:
        'She draws back the curtain. The Pear gate below the jars now leads through to the family allotment.',
    }
  if (id === 'screen') {
    const patch =
      c.tailor?.choice === 0
        ? 'As the moon rises, a blue triangle takes a bite out of it. The tailor looks straight at you.'
        : c.tailor
          ? 'Your little red fish swims over the actor’s shoulder. Three children cheer.'
          : 'The moon rises on a sheet held up by two bamboo poles.'
    return phase === 0
      ? {
          line: 'A child has a tray of dried beans on her knees. “You do the rain. I’ll do the thunder.”',
          answers: ['Tip the tray slowly', 'Let it pour'],
          results: [
            'One bean rolls the whole length of the tray. “That’s the first drop,” she whispers.',
            'The actor runs off for a washing basin. The child forgets to bang her drum.',
          ],
          after: 'The whole lane comes back at 18:00. There’s room beside the tailor.',
        }
      : {
          line: patch,
          answers: ['Sit with the tailor', 'Join the sound crew'],
          results: [
            'She slips a needle into the hem and pulls the moon round again. “Better?” You shake your head. She unpicks the stitch.',
            'At the first roll of beans the crowd raises its umbrellas. It takes the actor a whole minute to get his voice back.',
          ],
          after: 'Down by the water, the last diners turn their stools to hear the music.',
        }
  }
  const helped = w.ledger.some((e) => e.day === w.day && e.kind === 'sale' && e.actor === 'helper')
  const food = {
    summer: 'a handful of sweet lotus seeds',
    autumn: 'the last pear from the courtyard',
    winter: 'a ladle of broth from the grass carp hotpot',
    spring: 'a plate of tender greens',
  }[calendar(w).season]
  if (phase === 0)
    return {
      line: 'A man unwraps two breakfasts. One goes straight back in his basket. “My mother likes hers hot. How early can you get away?”',
      answers: ['Sit by the basket', 'Sit with the rowers'],
      results: [
        'His mother comes to fetch him before the steam clears. “He’s asked you to supper, hasn’t he?” He has now.',
        'A rower lays a square of paper flat on the table and folds it into a boat in three quick moves. “I’ll show you on the ferry.”',
      ],
      after: 'Come back for lunch after 11:00 or supper after 18:00. Watch who saves you a seat.',
    }
  if (phase === 1)
    return {
      line: 'The lunch crowd is shouting across the table. Someone is trying to identify the secret ingredient in the rice drink.',
      answers: ['Try a cup with the family', 'Join the boat crew'],
      results: [
        c.brewer
          ? c.brewer.choice
            ? 'You pick out the toasted crust. Someone whistles. “She let you into the brew house!”'
            : '“It’s pear.” The brewer, halfway up the lane, turns at the sound of her secret.'
          : 'Your neighbor takes another sip. “If we guess wrong, will she bring us another pot?”',
        'They send a folded boat down the table from hand to hand. By the time it reaches you it’s full of sunflower seeds.',
      ],
      after: 'Supper starts at 18:00. Look for a space on the bench.',
    }
  return {
    line:
      (helped ? '“Your assistant said you’d be along.” ' : '') +
      (last?.choice === 0
        ? 'Two familiar faces move apart. A bowl is already waiting between them.'
        : last
          ? 'A rower hooks a stool out from under the table for you.'
          : 'Stools scrape along the boards. Someone near the end waves you over.'),
    answers: ['Sit with the family', 'Join the boat crew'],
    results: [
      'The old woman lays two scallions across your bowl. “He says you always give us the green ends.” She passes you ' +
        food +
        '.',
      c.passage?.choice === 0
        ? 'Your paper boat comes back to you, carefully dried. There’s a second set of initials beside yours.'
        : 'The rowers tap a rhythm on their bowls. Out on the water an oar answers, always one beat late.',
    ],
    after: 'When the music starts, everyone turns their stool toward the cinema.',
  }
}

function WalkOn() {
  return (
    <button className="soft" onClick={() => panel('')}>
      Walk on
    </button>
  )
}

export function CourtReply({ w, id }: { w: World; id: Court }) {
  const last = w.town?.courts[id]
  if (!last || !joined(w, id)) return null
  const story = scene(w, id)
  return (
    <div role="status">
      <blockquote>{story.results[last.choice]}</blockquote>
      <p>{story.after}</p>
    </div>
  )
}

export function CourtVisit({ w, id }: { w: World; id: Court }) {
  const c = w.town!.courts
  const last = c[id]
  const done = joined(w, id)
  const story = scene(w, id)
  const minutes = duration(id),
    problem = timeProblem(w, minutes * minute)
  const gallery = id === 'gallery'
  const time = done ? last!.phase : meal(w.tick)
  const hour = gallery
    ? ['Breakfast', 'Lunch', 'Supper'][time]
    : id === 'screen'
      ? sitting(id, w.tick)
        ? 'Evening film'
        : 'Rehearsal'
      : 'An open door'
  const repeat = last && (done ? last.returning : true)
  return (
    <div className="lane-visit">
      <p className="kicker">
        <Icon
          name={gallery ? 'table' : id === 'screen' ? 'film' : id === 'brewer' ? 'cup' : 'cloth'}
        />
        {hour}
      </p>
      <h2>{gallery ? 'A seat at Lan’s' : village.find((s) => s.id === id)!.name}</h2>
      <div
        className={'memory-view ' + id + (meal(w.tick) === 2 ? ' evening' : '')}
        style={{ backgroundImage: 'url(' + characterArt(id) + ')' }}
      />
      {done ? (
        <CourtReply w={w} id={id} />
      ) : (
        <>
          <p>{story.line}</p>
          {problem ? (
            <p className="note">{problem}</p>
          ) : (
            <>
              <small>
                {minutes} min {gallery && repeat ? ' · Your seat is saved' : ''}
              </small>
              <div className="actions">
                {story.answers.map((label, i) => (
                  <button
                    key={label}
                    className={i === 0 ? '' : 'soft'}
                    onClick={() => act({ type: 'joinNeighbors', where: id, choice: i ? 1 : 0 })}
                  >
                    {gallery && c.gallery?.choice === i && <Icon name="lotus" />}
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      <div className="actions">
        <WalkOn />
        {done && id === 'tailor' && (
          <button onClick={() => followGuide('screen')}>Through the gate to the cinema</button>
        )}
        {done && id === 'brewer' && (
          <button onClick={() => followGuide('allotment')}>Through the Pear gate</button>
        )}
      </div>
    </div>
  )
}

export function Ferry({ w, pier }: { w: World; pier: Pier }) {
  const c = w.town!.courts
  const last = c.passage
  const arrival =
    last && last.day === w.day && last.started + sailTicks === w.tick && last.from !== pier
  const reason = timeProblem(w, sailTicks)
  const pods = pier === 'northFerry' && landing(w)
  const north = pier === 'northFerry'
  const paper = last?.repeat
    ? 'There are two boats on the step when you land. This time, yours has made it all the way across.'
    : 'Your boat turns in a slow circle in the wake. “Next time,” says the rower, “pinch the bow a little tighter.”'
  const quiet = last?.repeat
    ? 'Without being asked, the rower rests the oars exactly where the music carries best.'
    : 'For three strokes you hear nothing but water. Then a whole table of people singing, just out of sight.'
  return (
    <div className="lane-visit">
      <p className="kicker">
        <Icon name="boat" />
        {north ? 'North' : 'South'} ferry · {north ? 'Breakfast courtyard' : 'Boatyard'}
      </p>
      <h2>{arrival ? 'Back on dry land' : north ? 'Across to the wharf' : 'Across to the café'}</h2>
      <div
        className="memory-view boat"
        style={{ backgroundImage: 'url(' + characterArt('ferry') + ')' }}
      />
      {arrival ? (
        <blockquote role="status">{last.choice ? quiet : paper}</blockquote>
      ) : (
        <p>
          {last?.choice === 0
            ? 'The rower holds up another square of paper. “Ready for a rematch?”'
            : 'The rower steadies the boat. “A seat by me or a little peace and quiet?”'}
        </p>
      )}
      {arrival && (
        <div className="actions">
          <button onClick={() => followGuide(north ? 'counter' : 'noodleHouse')}>
            {north ? 'Walk to breakfast' : 'Walk to Lan’s for a meal'} <Icon name="arrow" />
          </button>
        </div>
      )}
      {reason ? (
        <p className="note">{reason}</p>
      ) : (
        <>
          <small>{arrival ? 'Return crossing' : 'Crossing'} · 3 min · Free</small>
          <div className="actions">
            <button onClick={() => act({ type: 'board', choice: 0 })}>Fold a paper boat</button>
            <button className="soft" onClick={() => act({ type: 'board', choice: 1 })}>
              Listen to the oars
            </button>
          </div>
        </>
      )}
      {pods && (
        <div className="landing-sale">
          <p>
            {pods === 'unload'
              ? 'A basket thumps onto the planks. “Here, try one. Still cool from the lake.”'
              : pods === 'split'
                ? 'The seller bends a lotus head in two. “Push from underneath. See how they pop right out?”'
                : 'A little heap of shells has reached the leg of the stool. “Last basket. I’m off at two.”'}
          </p>
          <button
            className="soft"
            disabled={spendable(w) < prices.seeds}
            onClick={() => act({ type: 'market', item: 'seeds' })}
          >
            Buy lotus seeds · {prices.seeds} coins
          </button>
          <small role="status">
            {' '}
            {w.town!.cart.seeds + w.town!.land.basket.seeds} in stock
            {spendable(w) < prices.seeds ? ' · Not enough spare coins' : ''}
          </small>
        </div>
      )}
      <WalkOn />
    </div>
  )
}
