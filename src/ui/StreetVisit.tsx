import { act, panel } from '../game/session'
import { village } from '../sim/map'
import { visitProblem, type World } from '../sim/world'
import { neighborhood, type LocalStop } from '../sim/streets'
import { Vignette } from './TownMap'

type Choice = [label: string, result: string, returnGreeting: string]
type Visit = [opening: string, first: Choice, second: Choice]
const visits: Record<LocalStop, Visit> = {
  camphor: [
    '“Sit here. He’s been thinking since I went to buy breakfast.”',
    [
      'Take the red pieces',
      'You move a horse. Before your fingers leave it, the old man takes it with his cannon. “I’ve had time to think,” he says.',
      'The red horse is waiting on your side of the board.',
    ],
    [
      'Sit on the quiet side',
      'The old man slips you a handful of melon seeds under the table. “Watch. He always moves the horse.”',
      'There’s a paper twist of melon seeds on your seat.',
    ],
  ],
  pavilion: [
    'A woman on a stepladder holds up two strings. “Can you tell me which one they’ll hear down at the school?”',
    [
      'Pull the long cord',
      'One low note rolls over the tiles. Far below, a whole row of small faces appears at a window.',
      'She’s put a red knot in the long cord so you can find it again.',
    ],
    [
      'Try the little brass bell',
      'The bell gives a tiny, perfect ping. A bird in the eaves answers. “Well,” she says, “that’s one.”',
      'She puts a finger to her lips. The little bird is back.',
    ],
  ],
  loom: [
    '“Tie the cloth where you want the white to stay.” The weaver holds one end taut for you.',
    [
      'Bind it in little knots',
      'You cut the string. A flock of crooked white stars comes out of the blue.',
      'A strip of your starry cotton holds back the weaver’s hair.',
    ],
    [
      'Fold it like a fan',
      'The weaver opens the cotton arm by arm. You each take a corner and make the blue waves run.',
      'Your waves are drying high enough for the whole lane to see.',
    ],
  ],
  kiln: [
    '“See these two? I meant them to match.” The potter lays one in each palm.',
    [
      'Choose the thumbprint',
      'Your thumb settles into the dent in the green glaze. “I’ll leave it in the next batch,” she decides.',
      'Every green cup now has a little hollow for a thumb.',
    ],
    [
      'Choose the tilted rim',
      'You drink from the low side. A drop runs down your chin. The potter laughs so hard she has to put down the other cup.',
      'She points at the blue cups. “High side this time.”',
    ],
  ],
  teaIsle: [
    'An old woman pours tea into a second cup. “He used to fish here. I still make too much.”',
    [
      'Stay for tea',
      'She leaves the fishing stool empty and pats the stone beside her. By the third pour you’re both sitting barefoot.',
      'She’s already made room for your shoes beside hers.',
    ],
    [
      'Watch the float together',
      'It dips. Both of you grab the rod. The hook comes up with one beautiful, perfectly round lotus leaf.',
      'She holds up a pressed lotus leaf. “Our big catch.”',
    ],
  ],
  nets: [
    '“I can do the knots with my eyes shut. It’s finding the hole.” The mender squints through the mesh.',
    [
      'Lift it to the light',
      'A gap the size of a dinner plate opens above your head. He whistles. “That explains Tuesday.”',
      'He’s left the sunny end of the bench for you.',
    ],
    [
      'Try a knot',
      'He puts your hands back where they started. By the fifth try he lets go. You finish a whole row.',
      'He runs a finger along your row. Every knot held.',
    ],
  ],
  cottage: [
    'A cook slides the window open. “You run the breakfast place. Settle this for us. Which bit of rice is best?”',
    [
      'The golden crust',
      'A wooden spatula scrapes the pot clean. Someone inside groans. “That’s three votes to one.”',
      'A golden shard is cooling on the sill. The cook winks.',
    ],
    [
      'The soft middle',
      '“Finally!” A boy comes running with a bowl. He has made a little well for the broth in the middle of yours.',
      'The boy gives you a secret salute with his rice spoon.',
    ],
  ],
  bamboo: [
    'The kite maker lets out a length of line. “I can’t see what she’s doing from under here.”',
    [
      'Take the reel',
      'The frame pulls so hard you have to run. Behind you he calls, “I meant the other way!”',
      'He hands you the reel. “I’ve cleared the path.”',
    ],
    [
      'Watch the tail',
      'You point to the heavy side. He snips off a ribbon and the kite climbs straight up, light as a sigh.',
      'He’s saved the little ribbon and tied it round his scissors.',
    ],
  ],
  hill: [
    'Four notes drift through the window. The same four again. A voice calls down. “How would you finish it?”',
    [
      'Hum a fifth note',
      'You pitch it too high. Upstairs a string squeaks, then finds you. The two of you try it again.',
      'The tune goes up at the end now, just where you put it.',
    ],
    [
      'Leave a rest',
      'In the gap, someone shuts a door. A dog barks twice. Upstairs the player taps out the rhythm on the sill.',
      'Two taps on the sill greet you before you can knock.',
    ],
  ],
  school: [
    '“I ran out of blue.” A child holds out a red pencil. “What lives in this part of the lake?”',
    [
      'Draw a carp',
      'You give the carp a long red tail. The child draws a tiny boat beside it. “So they know how big he is.”',
      'Your carp has eaten the boat. A pencil mast pokes out of its mouth.',
    ],
    [
      'Draw a heron',
      'You get as far as the legs before the child takes over. The heron ends up wearing a pair of bright red boots.',
      'Your heron has a matching red umbrella now.',
    ],
  ],
}

function echo(w: World, where: LocalStop) {
  const m = w.town!.memories
  if (where === 'bamboo' && m.school)
    return m.school.choice
      ? 'A paper heron in red boots is taking shape on the bench.'
      : 'You know that long red tail. The schoolhouse carp is going to fly.'
  if (where === 'school' && m.bamboo)
    return 'A little paper kite flies in the corner of the drawing, just above the bamboo grove.'
  if (where === 'teaIsle' && m.kiln)
    return m.kiln.choice
      ? 'The blue cup dips on one side. You turn the high rim toward you.'
      : 'Your thumb slips straight into a familiar dent in the green glaze.'
  if (where === 'kiln' && m.teaIsle)
    return 'The potter is wrapping two cups in newspaper for the woman on the island.'
  if (where === 'cottage' && m.nets)
    return 'Through the window you spot a familiar fishing net spread across the back fence.'
  if (where === 'hill' && m.pavilion)
    return m.pavilion.choice
      ? 'The first note is the tiny ping of the pavilion bell.'
      : 'A low bell sounds from the pavilion. The strings pick it up.'
}

export function StreetReply({ w, where }: { w: World; where: LocalStop }) {
  const memory = w.town?.memories[where]
  if (memory?.day !== w.day) return null
  const [, ...choices] = visits[where]
  return <blockquote role="status">{choices[memory.choice][1]}</blockquote>
}

export function StreetVisit({ w, where }: { w: World; where: LocalStop }) {
  const site = village.find((s) => s.id === where)!
  const [opening, ...choices] = visits[where]
  const memory = w.town!.memories[where]
  const today = memory?.day === w.day
  const reason = visitProblem(w)
  return (
    <div className="street-visit">
      <p className="kicker">{where === 'teaIsle' ? 'Lotus pond' : neighborhood(w)}</p>
      <h2>{site.name}</h2>
      <Vignette id={where} w={w} />
      <p>
        {site.text} {echo(w, where)}
      </p>
      {today ? (
        <StreetReply w={w} where={where} />
      ) : (
        <>
          {memory && <p>{choices[memory.choice][2]}</p>}
          <blockquote>{opening}</blockquote>
          <small>{reason || 'Stay for 10 minutes'}</small>
          {!reason && (
            <div className="actions">
              {choices.map(([label], i) => (
                <button
                  key={label}
                  onClick={() => act({ type: 'lingerHere', where, choice: i ? 1 : 0 })}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <button className="soft" onClick={() => panel('')}>
        Walk on
      </button>
    </div>
  )
}
