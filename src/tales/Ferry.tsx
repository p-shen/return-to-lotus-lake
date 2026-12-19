import { useRef, type ReactNode } from 'react'
import { calendar } from '../sim/calendar'
import { shoreline } from '../sim/land'
import type { SceneProps } from './types'

const paper = '#fff1cd'
const ink = '#493e31'
const cinnabar = '#ac482b'
const gold = '#f6bb4c'

function Shoe({
  x,
  y,
  folded = false,
  worn = false,
}: {
  x: number
  y: number
  folded?: boolean
  worn?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`} strokeWidth="2">
      <path
        d="M-17 1 Q-16 -12 0 -5 L14 -9 L16 4 Q9 10 -10 8 Q-17 8 -17 1Z"
        fill={folded ? paper : gold}
      />
      <path
        d={folded ? 'M-14 3 L0 -4 L6 6 L14 -8' : 'M-16 2 Q-5 6 15 1M-9 -5L-6 -1'}
        fill="none"
        stroke="#946130"
      />
      {worn && <circle cx="10" cy="-3" r="3" fill={ink} stroke="none" />}
    </g>
  )
}

function Cart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-8)`}>
      <path d="M-40 -25 H25 L20 -3 H-30Z" fill="#bd6734" />
      <path d="M-34 -14H20 M-31 -4H52" fill="none" />
      <circle r="14" fill={paper} />
      <path d="M-13 0H13 M0 -13V13 M-9 -9 9 9M-9 9 9 -9" />
      <circle r="4" fill={gold} />
    </g>
  )
}

function Boat({ x, y, guests = [] }: { x: number; y: number; guests?: number[] }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {guests.map((guest, i) => (
        <g key={guest} transform={`translate(${(i - (guests.length - 1) / 2) * 21} 0)`}>
          <circle cy="-26" r="7" fill="#e8ad74" />
          <path
            d="M-9 -5V-14Q0 -25 9 -14V-5"
            fill={['', '#517d70', '#536c89', cinnabar, '#92ac59'][guest]}
          />
          <path d="M-8 -26Q-6 -41 9 -30L6 -25L0 -29Z" fill={guest === 3 ? '#bdafa0' : ink} />
        </g>
      ))}
      <path d="M-65 -16Q-25 -2 66 -16L44 4Q7 9 -46 5Z" fill="#187d79" />
      <path d="M-60 -13 Q0 2 62 -13" fill="none" stroke={paper} />
    </g>
  )
}

// The left and right halves share a pair of ruts at the seam.
function Rubbing({ beat, page }: { beat: number; page: number }) {
  const joining = beat === 4
  return (
    <>
      {[0, 1].map((side) => {
        if (!joining && side !== beat - 2) return null
        const angle = joining ? (side ? [180, 90, 0, 0][page] : 0) : side ? -7 : 5
        return (
          <g
            key={side}
            transform={`translate(${joining ? 160 + side * 160 : 240} 79) rotate(${angle})`}
          >
            <rect x="-80" y="-68" width="160" height="136" stroke="#b29664" fill="#fff9e6" />
            {[0, 1].map((track) => (
              <g key={track} opacity={joining || track < page ? 1 : 0.08}>
                {[-4, 0, 5].map((offset) => (
                  <path
                    key={offset}
                    d={
                      side
                        ? track
                          ? 'M-80 24 Q64 24 64 -68'
                          : 'M-80 -16 Q24 -16 24 -68'
                        : track
                          ? 'M-80 24H80'
                          : 'M-80 -16H80'
                    }
                    transform={`translate(${side ? offset : 0} ${offset})`}
                    fill="none"
                    stroke="#514c48"
                    strokeDasharray={offset ? '1 3 3 2' : undefined}
                    strokeWidth={offset ? 3 : 5}
                    opacity={offset ? 0.45 : 0.75}
                  />
                ))}
              </g>
            ))}
          </g>
        )
      })}
      {joining && page === 2 && <Boat x={330} y={79} />}
      {joining && page === 3 && <Cart x={327} y={82} />}
      {!joining && page < 2 && (
        <g transform={`translate(271 ${page ? 98 : 65}) rotate(-23)`}>
          <path d="M0 0L24 -9H140V9H24Z" fill="#eb9d39" />
          <path d="M0 0L24 -9V9Z" fill={paper} />
          <path d="M0 0L8 -3V3Z" fill={ink} />
          <path d="M28 -4H136" stroke={paper} />
        </g>
      )}
    </>
  )
}

function Rack({ page }: { page: number }) {
  const count = page < 2 ? 0 : Math.max(0, 6 - Math.abs(8 - page))
  return (
    <>
      <rect x="20" y="12" width="440" height="69" rx="6" fill="#92512c" />
      <path d="M23 22Q173 14 457 24M20 75Q222 67 460 74" stroke="#cd8449" fill="none" />
      <path d="M24 96H246L237 145H31Z" fill="#638582" />
      <rect
        x="29"
        y="92"
        width="212"
        height="41"
        rx="10"
        fill={page >= 15 ? cinnabar : ink}
        stroke="#c79754"
      />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <path
            d={`M${60 + 62 * i} 30v15q-2 9 -10 1`}
            fill="none"
            stroke="#f2c164"
            strokeWidth="5"
          />
          <path
            d="M-16 3Q-15 -7 0 -4L14 -8V5Q-11 10 -16 3"
            transform={`translate(${50 + i * 62} 59) rotate(-12)`}
            stroke="none"
            fill="#61381f"
          />
          {page >= 1 && page < 15 && (
            <Shoe
              x={i < count ? 50 + 62 * i : 48 + 34 * i}
              y={i < count ? 51 : 114}
              worn={i === 5}
            />
          )}
        </g>
      ))}
      <path d="M451 62 L414 95 H381" strokeWidth="8" fill="none" />
      {page >= 16 ? (
        <Shoe x={374} y={101} folded />
      ) : (
        page >= 2 && page <= 14 && <Cart x={292 + count * 13} y={128} />
      )}
    </>
  )
}

function Foldout({
  house,
  boatBack,
  guests,
  walker,
}: {
  house: boolean
  boatBack: boolean
  guests: number[]
  walker: boolean
}) {
  return (
    <>
      <path d="M0 0H480V158H0Z" fill="#304f58" stroke="none" />
      <circle cx="305" cy="29" r="17" fill="#ffe8a8" stroke="none" />
      <path d="M0 85Q118 54 222 79T480 63V158H0Z" stroke="none" fill="#359391" />
      <path
        d="M179 126h48m36 -29h33m-5 27h95m-80 -13h38m34 -17h99m-349 49h38m52 -61h34"
        fill="none"
        stroke="#e3cf98"
      />
      <path d="M0 115L71 105V115H96V125H126V136H158V158H0Z" fill="#bea777" />
      <path d="M357 62V29H439V62Z" fill="#d8ad76" />
      <path d="M345 27Q360 25 365 9H427Q434 25 451 27Q405 34 345 27Z" fill="#187d79" />
      <path d="M363 9H429M349 27Q401 32 448 27" stroke="#f3bf61" strokeWidth="2.4" fill="none" />
      <path
        d="M374 12L369 24M387 12L385 24M400 12V24M413 12L416 24M424 12L430 24"
        stroke="#61ad9c"
      />
      <path d="M357 30H438V40Q423 47 410 40Q392 47 379 40Q366 47 357 40Z" fill="#d8606a" />
      <path d="M376 60V36H409V60ZM392 36V60M376 48H409" fill={house ? gold : '#916a4b'} />
      {house && (
        <path
          d="M410 65Q350 69 331 53T215 60Q180 81 144 65T39 109"
          stroke={gold}
          strokeDasharray="4 7"
          fill="none"
        />
      )}
      {walker && (
        <g
          transform={`translate(${guests.length ? 110 : 47} ${guests.length ? 117 : 96})`}
          stroke={ink}
        >
          <circle cy="-37" r="7" fill="#eab674" />
          <path d="M-8 -10V-25Q0 -35 8 -25V-10Z" fill="#ce7241" />
          <path d="M-4 -10L-9 5 M4 -10L10 4" strokeWidth="5" />
        </g>
      )}
      <Boat x={boatBack ? 177 : 375} y={boatBack ? 137 : 110} guests={guests} />
    </>
  )
}

function Tracing({ step, season }: { step: number; season?: string }) {
  return (
    <>
      <path
        d="M-12 67 Q91 13 172 92T322 142T495 134"
        stroke="#92c0b3"
        strokeWidth="58"
        fill="none"
      />
      <path
        d="M-13 60Q85 4 180 88T326 135T486 128"
        stroke="#f2efcb"
        fill="none"
        strokeDasharray="15 9 48 26"
      />
      <path
        d="M23 112L72 101H112L151 57L192 23L223 41L198 77L224 109L274 89L313 41L432 45"
        fill="none"
        stroke={cinnabar}
        strokeDasharray="5 7"
        strokeWidth="4"
      />
      <path d="M364 29V66H443V29ZM350 29L369 10H437L455 29Z" fill="#c08d4d" />
      <path d="M392 65V36H416V65Z" fill={paper} />
      {season && (
        <g transform="translate(67 50)">
          <circle
            r="34"
            fill={
              season === 'winter'
                ? '#ebf6ef'
                : season === 'spring'
                  ? '#a3bc72'
                  : season === 'autumn'
                    ? '#cf7a3e'
                    : '#639766'
            }
            stroke="none"
          />
          <path d="M0 66V-11M0 4L-17 -8M0 15L16 0" fill="none" />
        </g>
      )}
      {step === 0 && (
        <circle cx="405" cy="53" r="42" fill="none" stroke={cinnabar} strokeWidth="4" />
      )}
      {step === 1 && <Boat x={115} y={72} />}
      {step === 2 && (
        <g transform="translate(284 97) rotate(-7)">
          <rect x="-83" y="-43" width="166" height="86" rx="8" fill={paper} strokeDasharray="6 3" />
          <path d="M-67 -10Q-62 -31 -51 -15L-38 3L-68 10ZM-56 9L-55 13" fill={gold} />
          <Shoe x={40} y={0} />
          <path d="M-68 27H65" stroke="#b58256" />
        </g>
      )}
      {step >= 3 && <Cart x={step === 3 ? 124 : 318} y={step === 3 ? 100 : 45} />}
    </>
  )
}

const stops = ['Willow', 'Broken Jar', 'Upper Landing']
const guests = [
  {
    name: 'Boatwright',
    light:
      '“See that stripe below the lamp? That’s the gap under the boat shed door. I still try to hop across it.”',
    paper: 'The boatwright adds a woman carrying a long plank. “I’ve paid for two seats.”',
  },
  {
    name: 'Bookbinder',
    light:
      'You stop halfway across the bridge. A square of gold appears in the foldout. He puts his finger to it, as if he could warm his hand.',
    paper:
      'The bookbinder folds a boy small enough to fit in the crook of an arm. “He’s allowed to fall asleep on the way.”',
  },
  {
    name: 'Grandma',
    light:
      '“That window used to go dark as soon as the first steamer came off. The whole house would come down for breakfast.”',
    paper: 'Grandma makes a woman with her hair down. “I used to have a plait I could sit on.”',
  },
  {
    name: 'Household regular',
    light:
      '“When the lamp swings like that, somebody’s trying to get a kite off the roof. It’s been up there since my youngest was born.”',
    paper:
      'She draws a tiny basket on a woman’s arm. “Coming home it used to be full of little frogs.”',
  },
]
const seasons = {
  spring: [
    'Kite bend',
    'A red tail in the willows. You lift the branch. A child across the lane winds in the last of the string.',
  ],
  summer: [
    'Green shade',
    'A leaf as broad as a hat dips under the weight of a sparrow. At the gate you find a row of real hats drying.',
  ],
  autumn: [
    'Windfall',
    'A pear rolls through the gap under the gate. Two more follow. Someone on the other side is shaking the tree.',
  ],
  winter: [
    'The hollow step',
    'Your heel makes a hollow sound on the lowest step. You try another. A pair of boots on the far bank answers.',
  ],
}

export function Ferry({ w, beat, page, choose, ending, detail }: SceneProps) {
  const strokeStart = useRef<number | null>(null)
  const town = w.town!
  const { season } = calendar(w)
  function action(label: string, next: number, soft = false) {
    return (
      <button className={soft ? 'soft' : undefined} onClick={() => choose(next)}>
        {label}
      </button>
    )
  }
  function scene(art: ReactNode, text: ReactNode, actions: ReactNode) {
    const rubbing = (beat === 2 || beat === 3) && page < 2
    return (
      <>
        <svg
          aria-hidden="true"
          viewBox="0 0 480 158"
          fill={paper}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            display: 'block',
            width: '100%',
            borderRadius: '1rem',
            background: '#f1dcac',
            touchAction: rubbing ? 'pan-y' : 'auto',
            cursor: rubbing ? 'ew-resize' : 'auto',
          }}
          onPointerDown={(e) => {
            if (rubbing) {
              strokeStart.current = e.clientX
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          }}
          onPointerCancel={() => {
            strokeStart.current = null
          }}
          onPointerUp={(e) => {
            if (
              rubbing &&
              strokeStart.current !== null &&
              Math.abs(e.clientX - strokeStart.current) >= 40
            )
              choose(page + 1)
            strokeStart.current = null
          }}
        >
          {art}
        </svg>
        <div aria-live="polite">{text}</div>
        <div className="actions ferry-actions">{actions}</div>
      </>
    )
  }
  if (beat === 0) {
    const dusk = town.people.binder.choice === 'first'
    return scene(
      <Tracing step={page} />,
      [
        <p>
          A pupil has put a red ferry landing across the gate of your allotment.{' '}
          {dusk
            ? 'Unfold the dusk page. The red line runs through the heels of the bookbinder’s father, forever running for the last ferry.'
            : 'Inside the paper basket, among three breakfast slips, you find a fourth. A tracing, folded small.'}
        </p>,
        <>
          <p>At the window, a message shines through the tracing.</p>
          <blockquote>
            Grandad says he rode it. Our teacher says boats can’t go uphill. Please write back.
          </blockquote>
        </>,
        <>
          <p>
            Upper Landing. The old name of the field, printed on a bundle of tickets. Each has a
            crooked bell and a stamp in the shape of a shoe.
          </p>
          <blockquote>
            “My father used to tell me he’d missed the ferry because he was running the ferry. I was
            six. I’d kneel on a chair by the window. You could see the steps from our side.”
          </blockquote>
        </>,
      ][page],
      action(
        ['Hold it up to the light', 'Look through the unused tickets', 'Take the tracing'][page],
        page === 2 ? -1 : page + 1,
      ),
    )
  }
  if (beat === 1)
    return scene(
      <Tracing step={1} />,
      <>
        <p>
          Two places on the tracing have worn almost white. The boatwright hands you soft paper and
          the pencil stub from behind her ear.
        </p>
        <blockquote>
          “Take a rubbing at the lotus bank and another at the allotment gate. Bring me both. If
          it’s a boat, I get to name it.”
        </blockquote>
      </>,
      action('Pocket the pencil', -1),
    )
  if (beat === 2 || beat === 3) {
    const site =
      beat === 3
        ? 'You kneel at the allotment gate. Something has worn the stone sill smooth.'
        : shoreline(w).start === 'bank'
          ? 'The water has drawn back. The grooves run down the ramp to the very last step.'
          : 'The lake has swallowed the steps. Two grooves come out under the mooring post.'
    return scene(
      <Rubbing beat={beat} page={page} />,
      <p>
        {page === 2
          ? 'The two tracks stand out pale against the graphite. You lift the sheet by the corners.'
          : (page === 0 ? site : 'A line appears. The second lies a handspan away.') +
            ' Sweep across the paper or use the button below.'}
      </p>,
      action(
        ['Rub the first groove', 'Rub the second groove', 'Keep the rubbing'][page],
        page === 2 ? -1 : page + 1,
      ),
    )
  }
  if (beat === 4) {
    return scene(
      <Rubbing beat={beat} page={page} />,
      [
        <p>
          The boatwright flattens the bank rubbing with her palm. “You take the gate.” The tracks
          vanish at the seam.
        </p>,
        <p>
          One track almost touches. She slides a fingernail under the corner. “Another quarter
          turn.”
        </p>,
        <p>
          The grooves meet and turn sharply uphill. The boatwright lays a paper boat across the
          bend. Its nose goes through the garden wall.
        </p>,
        <>
          <p>
            A handcart makes the turn beautifully. In tiny letters along the shaft she writes{' '}
            <em>Water Buffalo</em>.
          </p>
          <blockquote>“I’m naming it anyway.”</blockquote>
        </>,
      ][page],
      <>
        {action(
          [
            'Turn the gate rubbing',
            'Turn it again',
            'Try a handcart',
            'Bring the bookbinder to the supplier’s cart',
          ][page],
          page === 3 ? -1 : page + 1,
        )}
        {page === 0 && action('Align both sheets', 2, true)}
      </>,
    )
  }
  if (beat === 5) {
    const art = <Rack page={page} />
    if (page === 0)
      return scene(
        art,
        <p>
          The paper fits the supplier’s wheels exactly. He sets the brake and lifts the seat. Six
          brass hooks. A little shoe pressed into the wood below each one.
        </p>,
        action('Open the biscuit tin', 1),
      )
    if (page === 1)
      return scene(
        art,
        <>
          <p>Six brass shoes slide to one end.</p>
          <blockquote>
            “My granddaughter put that bell in the right place, too. Look. That shoe with the hole
            in the heel was mine.”
          </blockquote>
        </>,
        action('Set the paper cart on the tracing', 2),
      )
    if (page < 14) {
      const outward = page < 8
      const count = 6 - Math.abs(8 - page)
      const stop = stops[Math.floor((outward ? count : count - 1) / 2)]
      return scene(
        art,
        <>
          <p>
            <strong>
              {outward ? 'To school' : 'Homeward'} · {stop} · {count} of 6 aboard
            </strong>
          </p>
          <p>
            {page === 2
              ? '“The school path went under that summer. Here, I’ll show you.” At the ferry steps, a small hand reaches up. Hang a shoe for each child who climbs aboard.'
              : page === 8
                ? '“Upper Landing!” The last voice is the supplier’s, half a beat ahead of the others. After school the caretaker takes them home. Drop a shoe into the tin at each goodbye.'
                : outward
                  ? [
                      '',
                      'The cart tips back. Another child scrambles up.',
                      '“Broken Jar!” A little girl waves both arms from the bend.',
                      'She reaches back to pull up her brother.',
                      'Two children on the gatepost. The smaller one jumps.',
                      'One left. He takes a very deep breath.',
                    ][count]
                  : [
                      '',
                      'One child left. He wants to ring the bell.',
                      'Two children stay aboard for Willow.',
                      'A little boy spots his sister waiting at the bend.',
                      'At Broken Jar, someone has hung a coat over the old pot.',
                      'The supplier runs a finger down the paper hill. “We’d race the water.”',
                    ][count]}
          </p>
        </>,
        <>
          {action(outward ? 'Hang a shoe' : 'Take a shoe down', page + 1)}
          {action(
            outward
              ? count
                ? 'Hang the rest'
                : 'Hang all six'
              : count === 6
                ? 'Take all six down'
                : 'Take the rest down',
            outward ? 8 : 14,
            true,
          )}
        </>,
      )
    }
    if (page === 14)
      return scene(
        art,
        <>
          <p>The last shoe drops into the tin. The supplier taps the empty rack.</p>
          <blockquote>“That’s when the caretaker could go and catch his own boat.”</blockquote>
        </>,
        action('Wait beside the bookbinder', 15),
      )
    if (page === 15)
      return scene(
        art,
        <>
          <p>The bookbinder takes his time shutting the lid.</p>
          <blockquote>“My father was the caretaker.”</blockquote>
        </>,
        action('Offer him the edge of your rubbing', 16),
      )
    return scene(
      art,
      <>
        <p>
          He tears off a strip, folds a seventh little shoe and hangs it on the end of the brake
          lever.
        </p>
        <blockquote>“There. Now it counts me.”</blockquote>
      </>,
      action('Stay a little while', -1),
    )
  }
  if (beat === 6) {
    if (page >= 7) {
      const windowWalk = page === 7
      return scene(
        <Tracing step={4} />,
        <>
          <p>
            In the school’s copy he writes,{' '}
            <em>Dear Class Three, your teacher is quite right about boats.</em> He turns the page.
            The handcart rolls uphill.
          </p>
          <p className="note">
            New walks · Follow the bell at the lotus bank in any season. At dusk,{' '}
            {windowWalk
              ? 'look for a light with a friend on the bridge.'
              : 'invite someone to the landing to add a passenger.'}
          </p>
        </>,
        <button onClick={() => choose(-1, 0, windowWalk ? 1 : 2)}>Send the school its copy</button>,
      )
    }
    const art = (
      <Foldout house={page === 2 || page === 3} boatBack={page === 5} guests={[]} walker={false} />
    )
    switch (page) {
      case 0:
        return scene(
          art,
          <p>
            Two copies of the route in black ink. One for the school. One for himself. Both run out
            of paper at the ferry steps.
          </p>,
          action('Add a strip of blank paper', 1),
        )
      case 1:
        return scene(
          art,
          <>
            <p>He lifts a little paper shoe out of his breast pocket.</p>
            <blockquote>
              “I sat there till somebody carried me to bed. I’d like to get him as far as the house,
              just once.”
            </blockquote>
            <p className="note">
              His copy will open a dusk outing · A window walk on the bridge or a paper ferry at the
              landing.
            </p>
          </>,
          <>
            {action('Draw from the window', 2)}
            {action('Make the last ferry wait', 4)}
          </>,
        )
      case 2:
        return scene(
          art,
          <p>
            You draw a lit window. Behind it he puts a table and two bowls. Draw backwards down the
            lane, through a gap in the hedge, all the way to the steps.
          </p>,
          action('Draw the garden latch', 3),
        )
      case 3:
        return scene(
          art,
          <>
            <p>
              “You’ve put the latch on the wrong side.” He reaches for the pencil. Halfway there, he
              changes his mind.
            </p>
            <blockquote>“Leave it. He always had to reach over.”</blockquote>
          </>,
          action('Turn to the school’s copy', 7),
        )
      case 4:
        return scene(
          art,
          <p>
            Cut a slit along the waterline. Thread a strip of blue paper through it with a little
            boat at the end.
          </p>,
          action('Pull the tab', 5),
        )
      case 5:
        return scene(
          art,
          <p>The boat comes back. The bookbinder holds out his hand.</p>,
          action('Give him the tab', 6),
        )
      default:
        return scene(
          art,
          <>
            <p>He pushes it away. Pulls it back. Pushes it away.</p>
            <blockquote>
              “Can you leave me that knife? I’d like to put a man on the steps.”
            </blockquote>
          </>,
          action('Turn to the school’s copy', 8),
        )
    }
  }
  if (beat === 7) {
    const [name, line] = seasons[season]
    return scene(
      <Tracing step={3 + page} season={season} />,
      page === 0 ? (
        <p>
          From the lotus bank, two faint tracks climb towards the garden. The children have added a
          stop in red pencil. <em>{name}.</em>
        </p>
      ) : (
        <p>{line}</p>
      ),
      page === 0 ? action('Follow the bell', 1) : action('Step through the allotment gate', -1),
    )
  }
  const windowWalk = ending === 1
  const passengers = town.tales.passengers
  const returning = passengers.includes(detail)
  const passengerList = windowWalk
    ? []
    : page === 2 && !returning
      ? [...passengers, detail]
      : passengers
  const art = (
    <Foldout
      house={windowWalk && page === 2}
      boatBack={!windowWalk && page === 2}
      guests={passengerList}
      walker={!windowWalk}
    />
  )
  if (page === 0)
    return scene(
      art,
      <p>
        {windowWalk
          ? 'A line of lights shivers on the water. Who will show you a window they remember?'
          : 'The paper ferry is waiting at the landing. ' +
            passengers.length +
            ' of 4 passengers aboard. Who will work the boat with you?'}
      </p>,
      guests.map(({ name }, index) => (
        <button key={name} onClick={() => choose(1, index + 1)}>
          {name}
          {!windowWalk && passengers.includes(index + 1) ? ' · aboard' : ''}
        </button>
      )),
    )
  const guest = guests[detail - 1]
  if (page === 1)
    return scene(
      art,
      <p>
        {guest.name} ·{' '}
        {windowWalk
          ? 'You lean on the stone parapet together. One by one the windows come on.'
          : passengers.length
            ? 'The little man on the steps is walking now, both hands in his pockets.'
            : 'The bookbinder kept the knife. A tiny man is waiting on the steps.'}
      </p>,
      action(
        windowWalk ? 'Look across the lake' : returning ? 'Pull the boat back' : 'Add a passenger',
        2,
      ),
    )
  return scene(
    art,
    <p>
      {windowWalk
        ? guest.light
        : returning
          ? '“There I am.” Your friend works the tab slowly, taking everyone home.'
          : guest.paper}
    </p>,
    <button onClick={() => choose(-1, detail)}>Fold the map away</button>,
  )
}
