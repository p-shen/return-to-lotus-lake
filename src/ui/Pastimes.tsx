import { useSettings } from '../game/settings'
import { useState } from 'react'
import { act, panel, followGuide } from '../game/session'
import { calendar, gatherings } from '../sim/calendar'
import { stockName } from '../sim/cart'
import { type World } from '../sim/model'
import { village } from '../sim/map'
import { roles } from '../sim/people'
import { roomHost } from '../sim/roomDetails'
import {
  duration,
  findCorner,
  corners,
  townGrowth,
  pastimeProblem,
  menuPrice,
  marketMenu,
  availableHere,
  type Pastime,
} from '../sim/pastimes'
import { Vignette } from './TownMap'
import { Icon } from './Icons'

type Props = { w: World }
type Pair = [string, string]
type Moment = { title: string; actions: Pair; after: Pair }
function moment(w: World, id: Pastime): Moment {
  const { season, rain, snow } = calendar(w)
  const [snack, goods] = marketMenu[season]
  const marketName = stockName(goods)
  const growth = townGrowth(w)
  const sky = snow
    ? 'Snow gathers on the seats.'
    : rain
      ? 'The drops make a thousand little rings.'
      : 'Sunlight trembles on the boards.'
  const tune = growth.music ? 'Play the new bandstand' : 'Try a tune in the music room'
  const familiar = w.town!.pastimes[id]
  switch (id) {
    case 'fishing':
      return {
        title: 'Borrow the short rod',
        actions: ['Cast beside the lilies', 'Cast into the current'],
        after: [
          rain
            ? 'A little silver fish takes shelter under a leaf. It shakes free as you bring it close.'
            : 'A grass carp pulls the float sideways. You slip the hook free and watch it glide back into the green.',
          'The line goes taut. It’s a leaf with a perfect hole in the middle. Through it you can see the ferryman laughing.',
        ],
      }
    case 'ducks':
      return {
        title: 'The ducks know this bench',
        actions: ['Scatter a little grain', 'Wait by the rail'],
        after: [
          'The last duck paddles twice as fast as the others. You save the last few grains in the paper twist for her.',
          sky + ' Two small heads turn toward yours. Nobody moves.',
        ],
      }
    case 'browse':
      return {
        title: 'From the bookbinder’s shelves',
        actions: ['Leaf through a cookbook', 'Open a river atlas'],
        after: [
          'Someone has written “two more bowls” beside every soup in the book. You recognize Grandma’s handwriting.',
          'An inlet has been pencilled in east of the south ferry. Beside it, a drawing of a white egret.',
        ],
      }
    case 'tea':
      return {
        title: growth.tea ? 'The tea garden is open' : 'Tea by the water',
        actions: ['Smell the new leaves', 'Buy a cup for the café'],
        after: [
          'The host warms the cup with both hands before passing it over. It smells of cut grass.',
          'The host sets aside one serving for the café. Your tea stock goes up by one.',
        ],
      }
    case 'tasting':
      return {
        title: 'At the pear press',
        actions: ['Taste the first pressing', 'Try the toasted rice'],
        after: [
          'The brewer catches a drop on the end of a spoon. It tastes like biting into a cold pear.',
          'She offers you the crisp grains left in the pan. You both reach in for the last one.',
        ],
      }
    case 'music':
      return {
        title: tune,
        actions: ['Hum the ferry tune', 'Tap the breakfast rhythm'],
        after: [
          growth.music &&
          (w.day - w.town!.since >= 20 || !!w.town?.memories.hill || (familiar?.count ?? 0) > 1)
            ? 'From the new stage a child sings the missing third note. A window on the hill slides open.'
            : 'A string answers your three notes. “If we had a stage,” the musician says, looking out at the lane.',
          'You tap two quick beats and a slow one. Somewhere below, a pot lid answers in time.',
        ],
      }
    case 'market':
      return {
        title: 'The snack cart under the camphor',
        actions: ['Eat · ' + snack, 'Buy · ' + marketName],
        after: [
          'The vendor folds the paper into a neat little cup. You eat the last bite in the shade.',
          marketName +
            ' went straight into the café basket. “Enough for today,” the seller says, folding up the cloth.',
        ],
      }
    case 'books':
      return {
        title: 'The book stall on the corner',
        actions: ['Read a letter from the lake', 'Find a poem'],
        after: [
          'It’s addressed to whoever opens the book next. “When you get to the bend, look back. I’ll be waving.”',
          'A single line is underlined twice. “The moon floats all the way home in my pail.”',
        ],
      }
    case 'festival': {
      const choices: Record<typeof season, [string, string]> = {
        summer: [
          'Light a floating lantern',
          'A tiny flame drifts under the arch. The boatman tips his hat to let it pass.',
        ],
        autumn: [
          'Print a pear stamp',
          'Your golden pear joins a chain of small prints all the way across the bridge.',
        ],
        winter: [
          'Warm a bowl for a neighbor',
          'A pair of red mittens closes around the bowl. A quieter voice asks if there’s another.',
        ],
        spring: [
          'Weave a flower ring',
          'A child carefully counts your petals before adding a tiny white flower of her own.',
        ],
      }
      const [activity, result] = choices[season]
      return {
        title: gatherings[season],
        actions: [activity, 'Stay for the singing'],
        after: [
          result,
          'A woman on the far bank sings the second verse. The whole bridge turns to face her.',
        ],
      }
    }
    case 'binder':
    case 'wright': {
      const binder = id === 'binder',
        host =
          familiar?.day === w.day && familiar.home !== undefined
            ? familiar.home
            : roomHost(w, binder ? 'binderHome' : 'boatHome')
      const together = w.town!.people.bond?.who === id
      if (!host)
        return {
          title: 'By the front door',
          actions: ['Leave a little sketch', 'Read the note on the door'],
          after: [
            binder
              ? 'You draw a sparrow in the margin of a blank slip. It fits neatly between the shutters.'
              : 'You draw the ferry’s wake on a scrap of paper. A coil of rope holds it down.',
            '“Home after the evening walk. Come by after half past eight.”',
          ],
        }
      return {
        title: together ? 'A quiet moment together' : 'At home with the ' + roles[id].toLowerCase(),
        actions: [binder ? 'Fold a paper bird' : 'Try a model boat', 'Sit together'],
        after: [
          binder
            ? 'The second bird is lopsided. It gets the best spot at the window.'
            : 'You set a little boat in the basin. One breath carries it to the other side.',
          together
            ? 'Your hands find each other on the bench. The kettle goes on whistling.'
            : 'The floor is warm under your feet. A bicycle bell rings out in the lane.',
        ],
      }
    }
    case 'gardenSeat':
      return {
        title: 'A hidden patch of flowers',
        actions: ['Look under the leaves', 'Listen to the cinema'],
        after: [
          'There’s a tiny ceramic frog under the flowers, just where the rain falls from the awning.',
          'You can hear the film through the garden wall. Every few minutes the audience laughs before the joke.',
        ],
      }
    case 'outlook':
      return {
        title: 'Above the kiln',
        actions: ['Ring the smallest bell', 'Look over the roofs'],
        after: [
          'A high, clear note. The bell keeper on the hill answers with a low one.',
          sky + ' In the distance, a string of green roofs leads all the way to breakfast.',
        ],
      }
    case 'cove':
      return {
        title: 'Under the reeds',
        actions: ['Stand very still', 'Follow the waterline'],
        after: [
          'A white egret steps from its reflection. For a moment both birds look straight at you.',
          familiar && familiar.count > 1
            ? 'The old rope is still here. Someone has tied a fresh blue knot in it.'
            : 'An old mooring rope disappears under the reeds. Someone once kept a boat here.',
        ],
      }
  }
}

function Outing({ w, id }: Props & { id: Pastime }) {
  const old = w.town!.pastimes[id],
    done = old?.day === w.day
  const m = moment(w, id),
    problem = pastimeProblem(w, id, 0)
  const [cast, choose] = useState<0 | 1>()
  const reduced = useSettings((s) => s.reduced)
  const fish = id === 'fishing' && cast !== undefined
  if (!availableHere(w, id)) return null
  return (
    <section className="outing">
      <div className="row">
        <h3>{m.title}</h3>
        <small>{done ? 'Today' : duration[id] + ' min'}</small>
      </div>
      {done ? (
        <p role="status">{m.after[old.choice]}</p>
      ) : problem ? (
        <small>{problem}</small>
      ) : fish ? (
        <div>
          <div className="float-line" aria-hidden="true">
            <span style={reduced ? { animation: 'none' } : undefined} />
          </div>
          <p>
            {cast
              ? 'The line goes tight under the bridge.'
              : 'A silver ripple spreads between the leaves.'}
          </p>
          <button onClick={() => act({ type: 'pastime', id, choice: cast })}>Reel in gently</button>
          <button className="soft" onClick={() => choose(undefined)}>
            Try the other side
          </button>
        </div>
      ) : (
        <div className="actions">
          {([0, 1] as const).map((choice) => {
            const price = menuPrice(w, id, choice),
              why = pastimeProblem(w, id, choice)
            return (
              <button
                key={choice}
                disabled={!!why}
                title={why}
                className={choice ? 'soft' : ''}
                onClick={() =>
                  id === 'fishing' ? choose(choice) : act({ type: 'pastime', id, choice })
                }
              >
                {m.actions[choice]}
                {price > 0 && ' · ' + price + (price === 1 ? ' coin' : ' coins')}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
export function Promenade({ w }: Props) {
  return (
    <>
      <p className="kicker">
        <Icon name="bench" />
        South crossing
      </p>
      <h2>Willow promenade</h2>
      <Vignette w={w} id="gallery" />
      <p>
        The ferry slips past the willows. There’s a fishing rod by the bench and a twist of grain
        for the ducks.
      </p>
      <Outing w={w} id="fishing" />
      <Outing w={w} id="ducks" />
      <button className="soft" onClick={() => followGuide('noodleHouse')}>
        Join the neighbors at Lan’s <Icon name="arrow" />
      </button>
    </>
  )
}
export function SideVisit({ w, memoriesOnly }: Props & { memoriesOnly?: boolean }) {
  const id = (
    {
      bindery: 'browse',
      teaIsle: 'tea',
      hill: 'music',
      camphor: 'market',
      brewer: 'tasting',
      bridge: 'festival',
      binderHome: 'books',
    } as Partial<Record<World['panel'], Pastime>>
  )[w.panel]
  if (!id || (memoriesOnly && w.town?.pastimes[id]?.day !== w.day)) return null
  return <Outing w={w} id={id} />
}
export function Discovery({ w }: Props) {
  const spot = findCorner(w)
  return spot ? (
    <>
      <p className="kicker">
        <Icon name="lotus" />
        Off the path
      </p>
      <h2>{spot.name}</h2>
      <p>{spot.hint}</p>
      <Outing w={w} id={spot.id} />
      <button className="soft" onClick={() => panel('')}>
        Walk on
      </button>
    </>
  ) : null
}
export function HomeVisit({ w, id }: Props & { id: 'binderHome' | 'boatHome' }) {
  const who = id === 'binderHome' ? 'binder' : 'wright',
    place = village.find((p) => p.id === id)!
  const t = w.town!,
    here = roomHost(w, id),
    bond = t.people.bond
  const greeting =
    bond?.who === who
      ? bond.wedding
        ? '“I kept the kettle warm for you.”'
        : '“I was hoping you’d come.”'
      : t.people[who].visits || t.pastimes[who]?.home
        ? '“Good to see you again. Come in.”'
        : '“Mind the step. I keep meaning to fix it.”'
  return (
    <>
      <p className="kicker">
        <Icon name="home" />
        At the lake
      </p>
      <h2>{place.name}</h2>
      <Vignette w={w} id={id} />
      <p>{place.text}</p>
      {here ? (
        <>
          <blockquote>{greeting}</blockquote>
          <button onClick={() => act({ type: 'meet', who })}>
            Spend time with the {here.toLowerCase()}
          </button>
        </>
      ) : (
        <p>Out for the day. The lamp will be on by 20:30.</p>
      )}
      <Outing w={w} id={who} />
      <button className="soft" onClick={() => panel('')}>
        Walk on
      </button>
    </>
  )
}
export function TownNotes({ w }: Props) {
  const growth = townGrowth(w)
  return (
    <details className="town-notes">
      <summary>New around town · {Object.values(growth).filter(Boolean).length}/4</summary>
      {Object.entries({
        market: ['Camphor snack cart', 'The vendor rolls in after your first day here.'],
        books: ['The bookbinder’s stall', 'Browse at the bindery or make a friend there.'],
        tea: ['Island tea garden', 'Stay for tea on the island.'],
        music: ['Hillside bandstand', 'Make music in the room on the hill.'],
      }).map(([id, [name, hint]]) => (
        <p key={id}>
          <b>
            {growth[id as keyof typeof growth] ? '✓ ' : ''}
            {name}
          </b>{' '}
          · {growth[id as keyof typeof growth] ? 'Open' : hint}
        </p>
      ))}
      <h3>Off the path</h3>
      {corners.map((c) => (
        <p key={c.id}>{w.town!.pastimes[c.id] ? <b>✓ {c.name}</b> : c.hint}</p>
      ))}
    </details>
  )
}
