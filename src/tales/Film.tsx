import type { SceneProps } from './types'

function Duck({ collared = false }: { collared?: boolean }) {
  return (
    <g stroke="#543c30" strokeWidth="2" strokeLinejoin="round">
      <path
        fill="#fff9d9"
        d="M-18 6Q-8 0 3 4C3-3-6-4-4-15C-1-32 24-25 21-10Q20-3 15-2C33 24-7 31-21 15L-27 4Z"
      />
      <path fill="#eca753" d="M14-11Q21-11 28-14Q26-4 15-7Z" />
      <circle cx="11" cy="-15" r="2" />
      {collared && <path fill="#187d79" d="M0-2L11 1L18-3L22 4L16 8L11 3L5 9Z" />}
      <path
        fill="#e3ce9f"
        d={collared ? 'M-13 13Q-10 4 8 4Q3 18-13 13' : 'M-15 7Q-10 14 4 9Q-1 23-15 7'}
      />
    </g>
  )
}

function Chair({ x }: { x: number }) {
  return (
    <g transform={'translate(' + x + ' 48)'} stroke="#75442d" strokeWidth="4" fill="none">
      <path d="M0 0V51M24 0V52M0 4H24M0 14H24M0 28H24L34 36H9ZM9 36V57M34 36L36 51" />
    </g>
  )
}

type Frame = 'clerk' | 'cue' | 'duck' | 'collar' | 'plate' | 'calls' | 'basket' | 'echo' | 'chairs'

function Screen({ frame }: { frame: Frame }) {
  const label = {
    clerk: 'A clerk in a white shirt reaches for the bamboo steamer.',
    cue: 'A shadow with puffed cheeks swells across the clerk’s shirt.',
    duck: 'A duck peers over the steamer rim.',
    collar: 'The duck straightens his collar.',
    plate: 'An empty plate under the lid.',
    calls: 'A pair of carved wooden duck calls.',
    basket: 'A woven basket with the lid cracked open.',
    echo: 'Across the water, a duck answers from the reeds.',
    chairs: 'A pencil sketch of two rather crooked chairs.',
  }[frame]
  const cover = frame === 'clerk' || frame === 'cue'
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 480 165"
      style={{ display: 'block', width: '100%', borderRadius: '1rem', marginBottom: '0.8rem' }}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="film-dusk" x2="0" y2="1">
          <stop stopColor="#223554" />
          <stop offset=".65" stopColor="#da9171" />
          <stop offset=".66" stopColor="#547d79" />
          <stop offset="1" stopColor="#173c46" />
        </linearGradient>
        <radialGradient id="film-lamp">
          <stop stopColor="#fffbd6" />
          <stop offset="1" stopColor="#e8bb76" />
        </radialGradient>
      </defs>
      <path fill="url(#film-dusk)" d="M0 0H480V165H0Z" />
      <circle cx="402" cy="42" r="20" fill="#ffe2a2" />
      <path
        fill="#214552"
        d="M0 106V72Q16 53 53 72T107 65L277 80Q354 62 361 73T418 76Q444 58 480 65V112Z"
      />
      <path
        fill="#172f39"
        d="M0 112V93L25 76H13Q43 72 64 55Q70 66 109 75H97L130 112ZM480 113H323L353 85H340Q360 82 383 67Q397 80 420 83H407V97H480Z"
      />
      <path
        fill="#ffc369"
        d="M45 85H55V98H45ZM58 85H69V98H58ZM372 91H378V101H372ZM381 91H389V101H381Z"
      />
      <path
        fill="none"
        stroke="#edba7b"
        opacity=".65"
        strokeWidth="2"
        d="M39 116H89M62 121H76M32 130H66M176 136H288M185 145H236M261 141H301M363 115H390M376 120H398M349 129H374M384 129H430M399 138H422"
      />
      <path
        d="M0 42Q29 21 122 9Q52 7 0 25ZM0 0H96Q43 6 0 15M480 0H407Q469 20 480 44"
        fill="#152e34"
      />
      {[10, 31, 53, 75, 444, 463, 481].map((x, i) => (
        <path
          key={x}
          transform={'translate(' + x + ' ' + (i > 3 ? 2 : 25 - i * 4) + ')'}
          d="M0 0Q4 14-9 41L-8 22L-17 31L-2 5L-18 15L-10 3Z"
          fill="#125655"
        />
      ))}
      <g stroke="#412c2a" strokeWidth="4">
        <path d="M126 21V137M353 21V137M84 26Q237 16 397 27" fill="none" />
        <path fill="url(#film-lamp)" d="M139 22Q241 28 341 22L343 117Q251 113 137 117Z" />
      </g>
      <path
        fill="none"
        stroke="#187d79"
        strokeDasharray="4 5"
        opacity=".52"
        d="M143 32Q240 37 337 31M143 110Q239 106 337 110"
      />
      {cover && (
        <g stroke="#573e33" strokeWidth="2">
          <path fill="#fffce5" d="M164 110V83L180 73H203L234 86L263 82L266 93L229 101L213 95V110" />
          <path fill="#d99761" d="M175 51H208V64L213 69L206 70L204 80H185L176 69Z" />
          <path
            fill="#46332d"
            d="M181 73L173 62Q161 40 196 43Q222 41 211 53L190 55L188 63Q176 56 181 73Z"
          />
          <path d="M181 71L195 81L205 77L207 88L196 83L190 91Z" fill="#e87b72" />
          <path d="M200 61H202M195 83V109M263 82Q275 75 283 84V89H264" fill="#d99761" />
          {frame === 'cue' && (
            <path
              fill="#694a40"
              opacity=".51"
              stroke="none"
              d="M173 110Q185 103 185 99Q168 87 179 79Q173 66 190 74Q204 73 205 84C225 82 223 102 203 101L215 110Z"
            />
          )}
        </g>
      )}
      {(frame === 'duck' || frame === 'collar') && (
        <g transform="translate(240 70)">
          <Duck collared={frame === 'collar'} />
        </g>
      )}
      {frame === 'plate' && (
        <g stroke="#42525a" fill="#fff8d6" strokeWidth="2">
          <path d="M184 90Q192 109 240 106Q286 109 296 90" />
          <ellipse cx="240" cy="90" rx="56" ry="9" />
          <ellipse cx="240" cy="90" rx="38" ry="5" />
        </g>
      )}
      {(cover || frame === 'duck' || frame === 'collar' || frame === 'basket') && (
        <g
          transform={cover ? 'translate(274 97) scale(.75)' : 'translate(240 93)'}
          stroke="#754229"
          strokeWidth="2"
          fill="#cf8442"
        >
          {frame === 'basket' && <path d="M-35 0C-39-71 39-71 35 0" strokeWidth="5" fill="none" />}
          <path d="M-43-6Q0-1 43-6L39 11Q0 17-39 11Z" />
          <path
            d="M-39 3Q0 9 39 3"
            fill="none"
            stroke="#fce19d"
            strokeDasharray="5 3"
            strokeWidth="6"
          />
          {(cover || frame === 'basket') && (
            <g transform={cover ? '' : 'rotate(-10 -42 -6)'}>
              <path d="M-46-6Q-45-17 0-17Q45-17 46-6Q0 0-46-6Z" />
              <path d="M-8-17V-22H8V-17" fill="none" />
            </g>
          )}
        </g>
      )}
      {frame === 'calls' &&
        [181, 236].map((x) => (
          <g
            key={x}
            transform={'translate(' + x + ' 70) rotate(-28)'}
            stroke="#714525"
            strokeWidth="2"
          >
            <path d="M0-5H24Q36-18 53-13V13Q36 18 24 5H0Z" fill="#ad612e" />
            <path d="M25-6V6M32-11V11" stroke="#ffd176" strokeWidth="4" />
            <ellipse cx="53" rx="4" ry="13" fill="#49271d" />
          </g>
        ))}
      {frame === 'chairs' && (
        <>
          <Chair x={199} />
          <Chair x={252} />
        </>
      )}
      {frame === 'echo' && (
        <>
          <g transform="translate(237 75) scale(-1 1)">
            <Duck />
          </g>
          <path stroke="#733f2b" strokeWidth="3" d="M197 66H175M200 55L185 47M200 78L185 87" />
        </>
      )}
      <g fill="#112733">
        <path d="M-4 119Q64 142 155 124L129 146H19ZM318 132Q375 136 427 118L407 143H333Z" />
        <path d="M22 129Q24 98 62 107Q85 107 92 133Z" />
      </g>
      <path
        fill="none"
        stroke="#c88d58"
        strokeWidth="3"
        d="M0 122Q64 142 152 126M322 133Q375 136 423 121"
      />
      <path
        d="M0 163L10 141L15 158L21 153L38 165ZM480 165H402L381 146L421 161L403 110L438 158L424 124L446 145L456 92L460 151L480 111Z"
        fill="#152e32"
      />
      <g fill="#f9a54d" stroke="#593126" strokeWidth="2">
        <path d="M105 23V43M372 25V44" />
        <ellipse cx="105" cy="48" rx="8" ry="12" />
        <ellipse cx="372" cy="48" rx="8" ry="12" />
      </g>
    </svg>
  )
}

const audience = [
  {
    name: 'Supplier',
    basket: [
      'He wraps both hands around the handle. “There. Can you feel his heart?”',
      'The supplier tucks a corner of his coat round the basket. “Long way home for a little fellow.”',
    ],
    boat: [
      'A squeaking wheel answers from the steps. “I’ve been meaning to oil that,” the supplier says.',
      'Two sharp knocks come back. “My cart,” he says. “The children know which board’s loose.”',
    ],
  },
  {
    name: 'Boatwright',
    basket: [
      'She puts one palm under the base and tips it very gently to port. “He’s got his sea legs.”',
      'She leans down and whispers her name into the gap. “In case we meet again on the water.”',
    ],
    boat: [
      'Three small voices on the steps answer in unison. The boatwright looks pleased. “The apprentices.”',
      'A dozen little taps run along the bank. She taught the children to drum with the hollow ends of the reeds.',
    ],
  },
  {
    name: 'Bookbinder',
    basket: [
      'He slips his programme under the handle. “I’d be very grateful for a footprint.”',
      'He holds up the page he was reading. “It seems only fair to start again from the beginning.”',
    ],
    boat: [
      'The girl on the steps answers with a quack twice as long. “A footnote,” says the bookbinder.',
      'Someone on the steps snaps a book shut. The bookbinder winces. “That had better be one of the stitched ones.”',
    ],
  },
]

type Cue = [label: string, next: number, detail?: number, ending?: number]

export function Film({ w, beat, page, choose, ending, detail }: SceneProps) {
  function shot(frame: Frame, copy: React.ReactNode, ...cues: Cue[]) {
    return (
      <>
        <div aria-live="polite" aria-atomic="true">
          <Screen frame={frame} />
          {copy}
        </div>
        <div className="actions">
          {cues.map(([label, next, value, result], i) => (
            <button
              key={label}
              className={i ? 'soft' : undefined}
              onClick={() => choose(next, value, result)}
            >
              {label}
            </button>
          ))}
        </div>
      </>
    )
  }
  if (beat === 0) {
    if (page === 0)
      return shot(
        'clerk',
        <>
          <p>
            A little square of light on the bindery wall. A clerk in a good white shirt is about to
            lift a bamboo steamer lid.
          </p>
          <p>
            “Your grandma laughs five seconds too soon. By the third showing, half the landing was
            laughing with her.”
          </p>
        </>,
        ['Advance one frame', 1],
      )
    if (page === 1)
      return shot(
        'duck',
        <>
          <p>
            Out comes a duck. The assistant lays three programmes side by side on the workbench.
            Under the clerk’s name, a little hill of pencil strokes. A stroke for every laugh. Under
            the duck, nothing.
          </p>
          <blockquote>
            “It’s the best duck I’ve ever seen. He straightens his collar exactly like the clerk.
            Watch.”
          </blockquote>
        </>,
        ['Watch the duck', 2],
      )
    return shot(
      'collar',
      <>
        <p>
          <em>He does.</em>
        </p>
        <p>
          The assistant has a second reel in a paper sleeve. It’s the first thing she’s ever shot
          herself. On the label, in tiny writing, <em>In case they like the duck.</em>
        </p>
      </>,
      ['Offer to help at the next show', -1],
    )
  }
  if (beat === 1) {
    if (page === 0)
      return shot(
        'clerk',
        <>
          <p>
            {w.town?.routines.assistant?.choice === 'second'
              ? 'A sheet hangs across the white wall of the shed.'
              : 'Grandma has saved two seats in front with a bag of sunflower seeds.'}{' '}
            The assistant gives you the little wooden clapper she uses to cue the sound effects.
          </p>
          <blockquote>“I’ll teach you my job this time.”</blockquote>
          <p>She takes her programme down to the front. Grandma scoots over.</p>
        </>,
        ['Stand at the edge of the sheet', 1],
      )
    if (page === 1)
      return shot(
        'cue',
        <>
          <p>
            From here you can see both sides. On one side, the clerk reaches for the lid. On the
            other, a girl in rolled-up trousers draws an enormous breath. Her shadow swells across
            his spotless shirt.
          </p>
          <p>
            <strong>His hand touches the lid.</strong>
          </p>
        </>,
        ['Tap the clapper', 2, 1],
        ['Let the film run', 2, 2],
      )
    return shot(
      'duck',
      <>
        <p>
          {detail === 1
            ? 'Clack! The girl delivers a splendid quack.'
            : 'The girl leans round the sheet and whispers, “How much longer?”'}{' '}
          By the time the duck appears Grandma has folded in half.
        </p>
        <p>
          Beside her the assistant is laughing too hard to hold her pencil. The girl looks at you.
        </p>
        <blockquote>“She’s never sat out there before.”</blockquote>
      </>,
      ['Stay for the credits', -1],
    )
  }
  if (beat === 2) {
    if (page === 0)
      return shot(
        'clerk',
        <p>
          The assistant lets you and the girl see the film in the paper sleeve. The same white
          shirt, borrowed from the bookbinder. The same lid.
        </p>,
        ['Lift the lid', 1],
      )
    if (page === 1)
      return shot(
        'plate',
        <>
          <p>Underneath it, an empty plate. The end.</p>
          <p>“I thought everyone would know he’d got out,” says the assistant.</p>
          <p>
            The girl picks up the real lid from the workbench. Checks the underside. “Where did he
            go?”
          </p>
          <p>“Well. Out.”</p>
          <p>“Give me two duck calls. I’m going to put one in the crowd.”</p>
        </>,
        ['Find two duck calls', 2],
      )
    return shot(
      'calls',
      <p>
        The girl wants to stay behind the sheet. She signs her name across the bottom of the
        programme in letters twice as big as the title. The assistant gives her the clapper. Your
        job is to put a second duck call somewhere in the audience.
      </p>,
      ['Pocket the second call', -1],
    )
  }
  if (beat === 3) {
    if (page === 0)
      return shot(
        'calls',
        <>
          <p>
            The boats knock softly against the steps. Grandma divides the last of the sunflower
            seeds into two exactly equal piles. She gives the girl her half.
          </p>
          <p>
            The assistant waits for you to take your place.{' '}
            <strong>Where do you hide the call?</strong>
          </p>
        </>,
        ['In Grandma’s basket', 1, 1],
        ['On the farthest boat', 1, 2],
      )
    if (page === 1)
      return detail === 1
        ? shot(
            'basket',
            <p>
              You slip the call into the basket and show Grandma how it works. On screen the lid
              goes up. The girl quacks. Grandma opens her basket a finger’s width and answers.
            </p>,
            ['Watch the steps', 2],
          )
        : shot(
            'plate',
            <p>
              You take the last place in the last boat. The lid goes up. The girl quacks into the
              empty dark.
            </p>,
            ['Give one small, lonely quack', 2],
          )
    if (page === 2)
      return detail === 1
        ? shot(
            'basket',
            <>
              <p>Someone on the steps gets up to help her catch it.</p>
              <p>Grandma hands him the basket.</p>
              <blockquote>“Mind his collar.”</blockquote>
            </>,
            ['Find the assistant', 3],
          )
        : shot(
            'echo',
            <>
              <p>
                You pass the call up the line. The second boat answers. Then the third. The girl
                leans out from behind the sheet and holds up both hands for silence.
              </p>
              <p>
                From the reeds comes one last, indignant <em>quack.</em>
              </p>
              <p>
                The assistant gets out her pencil. Under the girl’s name she writes,{' '}
                <em>Also appearing, one local duck.</em>
              </p>
            </>,
            ['Wait for the lights', 3],
          )
    return shot(
      'chairs',
      <>
        <p>
          Afterwards the assistant holds tomorrow’s programme up to the light. Where the tally marks
          used to go she’s drawn two chairs.
        </p>
        <blockquote>“You want the one with the bad leg? Or the one with the worse leg?”</blockquote>
        <p className="note">
          Night shows ·{' '}
          {detail === 1
            ? 'Next time, choose which neighbor gets the basket.'
            : 'Next time, take a friend out in the moored boat.'}
        </p>
      </>,
      ['Save two seats', -1, detail, detail],
    )
  }

  const basket = ending === 1
  if (page === 0)
    return shot(
      basket ? 'basket' : 'calls',
      <>
        <p>
          A volunteer threads the projector. The assistant lifts a hand. The girl draws a very deep
          breath.
        </p>
        <p>{basket ? 'Who gets the basket tonight?' : 'Who’s coming out to the moored boat?'}</p>
      </>,
      ...audience.map((friend, i): Cue => [friend.name, 1, i + 1]),
    )
  const guest = audience[(detail - 1) % audience.length]
  if (page === 1)
    return basket
      ? shot(
          'basket',
          <p>
            The {guest.name.toLowerCase()} settles the basket on both knees. The girl quacks. You
            have the other call.
          </p>,
          ['Quack under the handle', 2],
          ['Whisper a sleepy quack', 2, detail + 3],
        )
      : shot(
          'calls',
          <p>
            The {guest.name.toLowerCase()} steadies the boat while you climb in. The audience on the
            steps goes quiet.
          </p>,
          ['Send a long quack', 2],
          ['Tap twice on the gunwale', 2, detail + 3],
        )
  const second = detail > audience.length
  return shot(
    basket ? 'basket' : 'calls',
    <>
      <p className="kicker">
        {guest.name} ·{' '}
        {basket
          ? second
            ? 'A sleepy quack'
            : 'A quack under the handle'
          : second
            ? 'Knock, knock'
            : 'Quaaaack'}
      </p>
      <p>{(basket ? guest.basket : guest.boat)[second ? 1 : 0]}</p>
    </>,
    ['Walk back from the show', -1],
  )
}
