import { methods } from '../content'
import { calendar } from '../sim/calendar'
import { Dish } from '../ui/Dish'
import type { SceneProps } from './types'

function Swallow() {
  return (
    <path
      d="M0 0Q-9-11-33-12Q-16-8-7 4Q-16 4-23 13Q-11 7-3 8Q-4 17-7 21L2 10L12 15L5 6Q8 2 13 1L7 0Q3-4 0 0Z"
      stroke="none"
    />
  )
}

function Crossing({ stage }: { stage: number }) {
  const morning = stage === 3
  return (
    <>
      <rect width="360" height="120" fill={morning ? '#ffefcd' : '#f9d09a'} />
      <circle cx="262" cy="34" r="22" fill="#fff6cf" />
      <path fill="#b3b48d" d="M0 45Q23 27 42 39T97 38T162 39T242 43L360 27V69H0Z" />
      <path fill="#529d91" d="M0 44Q59 63 114 46T240 47T360 38V59H0Z" />
      <path fill={morning ? '#91c2b7' : '#8db3a4'} d="M0 56H360V120H0Z" />
      <path
        stroke="#f5dda0"
        strokeWidth="3"
        d="M232 59h64m-55 7h34m-17 8h39m-65 9h48m-22 9h46m-61 7h31m-53 10h63"
      />
      <path
        stroke="#fff0cb"
        strokeWidth="2"
        d="M5 71h54m-16 18h92m30-25h33m-92 39h51m150-27h44m-66 31h38"
      />
      <g
        transform={
          [
            'translate(82 22)',
            'translate(220 23) scale(.72)',
            'translate(298 27) scale(.56)',
            'translate(279 13) scale(-1.25 1.25)',
          ][stage]
        }
        stroke="#614332"
        strokeWidth="1.7"
      >
        <path d="M-7 65Q65 72 170 63Q84 83-7 65Z" fill="#517c74" stroke="none" />
        <path d="M37 47V23H120V48M52 23v26m43-27v26" fill="#eab46c" />
        <path d="M59 30h29v14H59zM101 30h13v14h-13z" fill="#634837" />
        <path d="M24 24Q40 22 51 9H107Q118 21 134 24Z" fill="#187d79" />
        <path d="M35 21h85M56 12l-7 8m22-8-4 8m17-8v8m13-8 6 8" stroke="#f3bd5e" />
        <path d="M2 35Q86 54 152 39L138 62H25Z" fill="#b77342" />
        <path d="M12 43Q68 59 148 46" stroke="#f2bb73" strokeWidth="3" />
        <path d="M102 51l42-4-6 12-35 1z" fill="#ffedc9" stroke="none" />
        {morning && (
          <g transform="translate(124 53) scale(.35)" fill="#4a422e">
            <Swallow />
          </g>
        )}
      </g>
      <path
        d="M0 0Q25 3 58 0Q40 7 30 6Q40 32 31 51Q35 20 25 9Q7 35 16 61Q-3 35 18 4H0Z"
        fill="#476c49"
      />
      <path d="M44 0Q59 9 52 38Q51 13 44 0M12 18Q25 24 18 41Z" fill="#859b47" />
    </>
  )
}

// All props are read from the saved visit, including which of the two basket repairs the player saw.
function Basket({ blue, contents }: { blue: boolean; contents?: 'spoon' | 'spares' }) {
  return (
    <g stroke="#784a29" strokeWidth="2">
      <path d="M-49 5C-53-73 53-73 49 5" fill="none" strokeWidth="8" />
      <path
        d="M-49 5C-53-73 53-73 49 5"
        fill="none"
        stroke="#efb457"
        strokeWidth="4"
        strokeDasharray="3 2"
      />
      <ellipse rx="62" ry="16" fill="#88532a" />
      {contents && <Spoon transform="translate(19 10) rotate(19) scale(.8)" />}
      {contents === 'spares' && (
        <>
          <path d="M0 5L-12-37Q-28-49-13-57Q-1-62 0-41L9 5Z" fill="#f6c378" />
          <Spoon transform="translate(-23 10) rotate(-25) scale(.69)" />
        </>
      )}
      <path d="M-62 0C-54 21 54 21 62 0L50 34Q0 52-50 34Z" fill="#d99645" />
      <path
        d="M-49 13Q0 31 49 13M-45 23Q0 40 45 23M-41 32Q0 47 41 32"
        fill="none"
        stroke="#ffcf7d"
        strokeWidth="4"
        strokeDasharray="7 3"
      />
      {blue && (
        <>
          <path d="M-58 3Q0 25 57 3L44 23Q0 35-45 22Z" fill="#1d7e83" stroke="#395463" />
          <path
            d="M-42 15q6-4 12 1t12 1t12 1l5 5 4-6 5 5q6-6 12-2t12-2t10-3"
            fill="none"
            stroke="#fff4d7"
          />
        </>
      )}
    </g>
  )
}

function Spoon({ transform }: { transform: string }) {
  return (
    <g transform={transform} stroke="#476477" strokeWidth="2">
      <path fill="#fff9dd" d="M-4 1L-5-39C-24-72 23-75 5-39L4 1Q0 6-4 1Z" />
      <ellipse cy="-52" rx="6" ry="8" fill="#94bbc2" stroke="none" />
    </g>
  )
}

function Sketch({ fourth }: { fourth: boolean }) {
  return (
    <g transform="translate(181 60) rotate(-3)" strokeWidth="2" stroke="#5b6960" fill="none">
      <path d="M-104-53H104V53H-104Z" fill="#fff7db" stroke="#ad7a40" />
      <path d="M-58-5H52V3H-55ZM-49 4v22m94-22v24M-56-16q10 17 21 0ZM-22-16q10 17 20 0ZM11-16q10 17 20 0Z" />
      <path d="M-47-20q-5-5 0-12m34 11q-5-8 1-14" stroke="#c97945" />
      <path d="M-61 30h-17m18 6h-16" stroke="#ad673f" strokeWidth="5" />
      {[
        [-69, -6],
        [-29, -16],
        [41, -11],
        [72, -2],
      ]
        .slice(0, fourth ? 4 : 3)
        .map(([x, y], i) => (
          <g
            key={i}
            transform={'translate(' + x + ' ' + y + ')'}
            stroke={i === 3 ? '#396e9d' : '#504b48'}
          >
            <circle cy="-14" r="9" fill="#ffdaae" />
            <path d="M-10-15q3-18 18-4l-2 4-9-3Z" fill="#554b35" />
            <path d="M-4-13h.5m6 0h.5M-2-9h4M-1-5V9L-7 17M0 9L6 17M-9 4L0 0 9 4" />
          </g>
        ))}
      {fourth && <path d="M85-11V21H56m4 1v14m25-13v12M73 27h-7m7 7h-7" stroke="#396e9d" />}
    </g>
  )
}

function China({ lid, meal }: { lid: number; meal: boolean }) {
  return (
    <g transform="translate(156 61)" stroke="#365f71" strokeWidth="2" fill="#fffeed">
      <path d="M-24 39V49Q0 56 24 49V39Z" />
      <path d="M-68 0Q-60 47 0 46Q60 47 68 0Z" />
      <path d="M-63 12Q0 39 63 12M-55 23Q0 45 55 23" strokeWidth="3" fill="none" />
      <ellipse rx="68" ry="17" />
      {meal && (
        <g stroke="none">
          <ellipse rx="59" ry="13" fill="#e8b765" />
          <path
            d="M-53-1c10-14 32 12 50-2s-55-6-43 6 36-6 50 2m-37 4q15-7 30 0"
            fill="none"
            stroke="#fff7d2"
            strokeWidth="4"
          />
          <path
            d="M14-10l11-3 8 7-11 9-11-5Zm19 2l13-1 6 8-15 5-9-7ZM17 4l10-3 7 6-14 5Z"
            fill="#88472b"
          />
        </g>
      )}
      {lid !== 3 && !meal && (
        <g
          transform={['', 'translate(-22 -28) rotate(-12)', 'translate(22 -26) rotate(14)'][lid]}
          stroke="#85512d"
          fill="#d69248"
        >
          <ellipse rx="71" ry="17" />
          <ellipse cy="-6" rx="71" ry="17" fill="#f1be6f" />
          <ellipse cy="-6" rx="59" ry="13" fill="none" />
          <path d="M-17-6v-12q18-5 34 0v12q-16 4-34 0" fill="#c7863d" />
        </g>
      )}
    </g>
  )
}

function Picture({ w, beat, page, detail }: SceneProps) {
  const blue = w.town?.routines.regular?.choice === 'second'
  const lake = beat === 2 || (beat === 3 && page === 2)
  const drawing = (beat === 0 && page === 2) || (beat === 3 && page === 1 && detail === 2)
  const packed = (beat === 1 && page === 3) || (beat === 3 && page === 1)
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 120"
      style={{ width: '100%', display: 'block', borderRadius: '1rem', marginBottom: '.8rem' }}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="360" height="120" fill="#edc58d" />
      <path d="M0 28H360M0 89H360" stroke="#ae6c34" strokeWidth="2" opacity=".4" />
      <path
        d="M5 15Q89 7 140 14T329 12M23 82Q93 68 193 81T359 74M2 104Q127 98 156 110M24 44Q98 40 212 50T340 46"
        stroke="#ffda97"
        strokeWidth="3"
        fill="none"
      />
      <ellipse cx="164" cy="97" rx="93" ry="11" fill="#7e4127" opacity=".25" />
      {lake ? (
        <Crossing stage={beat === 3 ? 3 : page} />
      ) : drawing ? (
        <Sketch fourth={beat === 3} />
      ) : beat === 0 ? (
        <>
          <g transform="translate(127 65)">
            <Basket blue={blue} />
          </g>
          <g
            transform={page === 0 ? 'translate(222 60)' : 'translate(271 42) rotate(15)'}
            stroke="#884b30"
            strokeWidth="2"
          >
            <circle r="16" fill="#e3ad42" />
            <circle r="5" fill="#edc58d" />
            <circle r="12" fill="none" stroke="#ffe29e" />
            {[0, 1].map((i) => (
              <g key={i} transform={i ? 'translate(35 19)' : 'translate(4 35)'}>
                <circle r="11" fill={i ? '#ca643a' : '#3f8683'} />
                <path d="M-3 0h.1m6 0h.1" stroke="#fff1cf" strokeWidth="4" />
              </g>
            ))}
          </g>
        </>
      ) : packed ? (
        <>
          <g transform="translate(179 67)">
            <Basket blue={blue} contents={beat === 1 ? 'spoon' : 'spares'} />
          </g>
          <Spoon transform="translate(292 96) rotate(-20)" />
        </>
      ) : beat === 3 && page >= 3 ? (
        <>
          <g
            transform="translate(194 59) scale(2.1)"
            fill="#873e19"
            opacity={page === 3 ? 0.83 : 0.12}
          >
            <Swallow />
          </g>
          <path stroke="#844127" strokeWidth="5" d="M225 63l109-54M231 69l116-45" />
          <circle cx="199" cy="96" r={page === 3 ? 4 : 1} fill="#a06225" />
        </>
      ) : (
        <>
          <China lid={page} meal={beat === 3} />
          <Spoon
            transform={
              beat === 1 && page === 2
                ? 'translate(317 81) rotate(-68)'
                : 'translate(279 89) rotate(25)'
            }
          />
          {beat === 3 && (
            <>
              <Spoon transform="translate(38 87) rotate(38)" />
              <path d="M20 75l9 4m-4 9 6-2m4 9 1-4" stroke="#994e25" strokeWidth="3" />
            </>
          )}
        </>
      )}
    </svg>
  )
}

const guests = [
  {
    name: 'Supplier',
    spare:
      'He rolls a wheel up to the table. “Listen. No squeak.” You both finish breakfast before the cart outside gives a small, indignant creak.',
    home: 'He unwraps a little stack of sesame cakes. “My dad taught me. He used to give me one at every stop.” He breaks one in two. “It was a very short route.”',
  },
  {
    name: 'Grandma',
    spare:
      'Grandma brings a second pair of reading glasses. She lets you try them on. Half the courtyard disappears. “There. Now you can’t see a thing that needs doing.”',
    home: 'Grandma has made a small dish of pickled radish. “A friend on the walking route taught me. Every morning we get to her gate and somebody asks for another taste.”',
  },
  {
    name: 'Household regular',
    spare:
      'There’s a brush tucked behind each ear. She hands you one. By the time the dishes are cleared, two swallows are chasing each other round the rim of a saucer.',
    home: 'She unfolds a cloth full of little scallion pancakes. “The eldest showed me how to make these. You can tell which ones I made.” She picks out the two that look like maps.',
  },
]

export function Bowl(props: SceneProps) {
  const { w, beat, page, choose, ending, detail, dish } = props
  const rain = calendar(w).rain
  const spare = detail === 1
  if (beat === 4) {
    const guest = guests[detail - 1]
    return (
      <>
        {dish && (
          <div className="row">
            <Dish method={dish} />
            <strong>{methods[dish].name} · One portion to share</strong>
          </div>
        )}
        {page === 0 ? (
          <>
            <p>
              {rain ? 'You tuck the table under the eaves. ' : ''}
              {ending === 1
                ? 'There’s a spare spoon at every place. Who’s bringing the next surprise?'
                : 'The youngest pulls up a fourth chair. Who’s joining you for breakfast?'}
            </p>
            {guests.map((person, i) => (
              <button key={person.name} onClick={() => choose(1, i + 1)}>
                {person.name}
              </button>
            ))}
          </>
        ) : (
          <>
            <h3>{guest.name}</h3>
            <p>{ending === 1 ? guest.spare : guest.home}</p>
            <button onClick={() => choose(-1)}>Clear the table</button>
          </>
        )}
      </>
    )
  }

  function step(action: string, text: string, reply?: string) {
    return (
      <>
        <p>{text}</p>
        {reply && <blockquote>{reply}</blockquote>}
        <button onClick={() => choose(page + 1)}>{action}</button>
      </>
    )
  }
  function finish(action: string, text: string) {
    return (
      <>
        <p>{text}</p>
        <button onClick={() => (beat === 3 ? choose(-1, detail, detail) : choose(-1))}>
          {action}
        </button>
      </>
    )
  }
  function visit() {
    if (beat === 0) {
      if (page === 0)
        return step(
          'Slide the payment back',
          'The youngest sets a little basket on the counter. Inside lie two buttons and a coin with a hole through it.',
          '“How much for my mum to be first?”',
        )
      if (page === 1)
        return step(
          'Lift the basket',
          '“Your mum’s already first. I can hear her unhook the gate before I’ve even got the sign turned round.”',
          '“I know. I meant at home.”',
        )
      return (
        <>
          <p>
            {w.town?.routines.regular?.choice === 'second'
              ? 'A short, wobbly wave stands out among the careful stitches in the blue lining. “That’s mine.”'
              : 'The youngest takes hold of the mended handle. “I carried it all the way from the landing without swapping hands.”'}
          </p>
          {finish(
            'Ask to borrow the drawing',
            'Inside is a drawing of three people at a table. Two bowls have steam coming off them. Under the third chair a pair of slippers points towards the kitchen.',
          )}
        </>
      )
    }
    if (beat === 1) {
      if (page === 0)
        return step(
          'Lift the lid',
          'The cook is planning a class on getting breakfast home hot. Her wooden lid settles over a bowl with a little sigh. “Four minutes to your house? Easy.”',
          'The child turns the bowl round and gives it to you. “You be Mum.”',
        )
      if (page === 1)
        return step(
          'Lift the lid',
          '“Can you cut mine up?” You put the lid down to divide a scrap of paper with a chopstick.',
        )
      if (page === 2)
        return step(
          'Lift the lid',
          '“Where’s my spoon?” You set down the lid again. A white handle peeks out from under the child’s bottom.',
        )
      return finish(
        'Take the basket',
        'The child opens their mouth. The cook studies her beautiful lid for a moment, puts it under the bench and slips a second spoon into the little basket.',
      )
    }
    if (beat === 2) {
      if (page === 0)
        return step(
          '“What would you like for breakfast?”',
          'The regular is following a green-roofed boat with her finger. You sit down beside her on the landing.',
        )
      if (page === 1)
        return step(
          'Follow her gaze',
          '“Flat rice noodles. Plenty of stewed beef, all over to one side. I like a mouthful of plain broth first.” The boat starts round the bend. She stays where she is.',
        )
      return finish(
        'Save her a seat',
        '“Do you see that bit of white paint on the stern? There’s a word under there. Save me the seat by the water one morning. I’ll show you when he comes back.”',
      )
    }
    if (page === 0)
      return (
        <>
          <p>
            {rain ? 'Under the eaves, the' : 'The'} family unpacks breakfast for the children. She
            tucks her feet under the chair by the water. You set down her flat rice noodles in light
            beef-bone broth, stewed beef to one side. The youngest lays a spoon in front of her with
            both hands.
          </p>
          <p>A second spoon hits the paving. You’re already halfway out of your chair.</p>
          <button onClick={() => choose(1, 1)}>Sit back down</button>
          <button className="soft" onClick={() => choose(1, 2)}>
            Take the next table
          </button>
        </>
      )
    if (page === 1)
      return spare
        ? step(
            'Look out across the water',
            'The youngest catches your eye. Out of the little basket comes a spare. Then a second spare. Then, for reasons nobody can explain, the long wooden paddle for the rice pot.',
            'She has to put her bowl down to laugh. The eldest says, quite seriously, “We didn’t know what might fall.”',
          )
        : step(
            'Look out across the water',
            'You fetch a clean spoon and sit with the children. The youngest smooths out the drawing and adds a fourth chair. Then a pair of shoes under it, pointing towards the table.',
            '“You can eat here too.” The eldest nudges half a tuanzi onto your side of the paper.',
          )
    if (page === 2)
      return step(
        'Watch her chopstick',
        'The green roof comes back. The old lettering shows through the whitewash.',
        '“Swallow,” she says. “I painted the name. My first paid job. I stood on a crate to do the tail.”',
      )
    if (page === 3)
      return step(
        'Let her finish',
        'She dips a chopstick in the last of the broth. In three strokes a little bird flies across the tabletop. The youngest leans over it, chin almost in the puddle. “Do it again.”',
        '“After I’ve eaten.”',
      )
    return (
      <>
        {finish(
          'Finish breakfast',
          'She fishes out the slice of beef she’s been saving. By the time she finishes it the bird has dried. The youngest has a finger poised over the table, ready for the first stroke.',
        )}
        <p className="note">
          First bowl mornings · Share a dish with a neighbor before opening.{' '}
          {spare
            ? 'Everyone brings a spare.'
            : 'Someone brings a dish from home for the fourth chair.'}
        </p>
      </>
    )
  }

  return (
    <>
      <Picture {...props} />
      {visit()}
    </>
  )
}
