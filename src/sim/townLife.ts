import { minute, time } from '../content'
import { calendar } from './calendar'
import type { Point } from './map'
import type { World } from './model'
import { grandmaPlace } from './routines'
import { whereabouts } from './people'
import { doorstep, gateKeys, straight, streetFree, streetRoute, type Address } from './streets'

type BusinessDay = [start: number, end: number]
const trade: BusinessDay = [0, 780],
  cafe: BusinessDay = [0, 900]
const open: Partial<Record<Address, BusinessDay>> = {
  joinery: trade,
  tailor: trade,
  kiln: trade,
  loom: trade,
  bamboo: trade,
  bindery: trade,
  roastery: cafe,
  noodleHouse: cafe,
  brewer: cafe,
  teaIsle: cafe,
  // The drawings at the school gate are available before class.
  school: [0, 600],
  quay: [0, 660],
}
export function hours(id: Address) {
  const h = open[id]
  return h ? time(h[0] * minute) + '–' + time(h[1] * minute) : 'All day'
}
export function shopOpen(w: World, id: Address) {
  const h = open[id]
  return !h || (w.tick >= h[0] * minute && w.tick < h[1] * minute)
}

export type StreetPerson = Point & {
  id: Address
  name: string
  atlas: string
  frame: number
  inside: boolean
  moving: boolean
  heading: number
  activity: string
  line: string
  chat?: string
}
export function withinEarshot(w: World, p: Point) {
  return Math.hypot(w.x - p.x, w.y - p.y) <= 54 && straight(w, p, gateKeys(w))
}
export function closestNeighbor(w: World, people = streetCast(w)) {
  let best: StreetPerson | undefined
  let distance = Infinity
  for (const p of people) {
    const d = Math.hypot(w.x - p.x, w.y - p.y)
    if (d < distance && withinEarshot(w, p)) {
      distance = d
      best = p
    }
  }
  return best
}
export function personAt(people: StreetPerson[], x: number, y: number) {
  // When two moving neighbors cross, prefer the torso under the pointer.
  let nearest: StreetPerson | undefined
  let best = Infinity
  for (const p of people) {
    if (Math.abs(p.x - x) >= 13 || y < p.y - 41 || y > p.y + 3) continue
    const d = Math.hypot(x - p.x, y - p.y + 22)
    if (d < best) {
      nearest = p
      best = d
    }
  }
  return nearest
}

type Stop = [depart: number, site: Address, activity: string, indoor?: boolean]
type Trip = { name: string; atlas: string; frame: number; stops: Stop[]; line: string }
export const neighborsAtHome = {
  camphor: ['Chess player', 0, -32, 5],
  pavilion: ['Bell keeper', 1, -23, 0],
  loom: ['Weaver', 2, 27, 1],
  kiln: ['Potter', 3, -29, -4],
  teaIsle: ['Tea host', 4, -34, -3],
  nets: ['Net mender', 5, 31, -4],
  cottage: ['Home cook', 6, 26, -6],
  bamboo: ['Kite maker', 7, -30, 2],
  hill: ['Musician', 8, 29, 0],
  school: ['Young artist', 9, -30, 1],
} as const

// Each stop starts with a departure. The walk consumes time within that
// interval. The remaining minutes belong to the activity at the destination.
function dayPlan(w: World) {
  const { rain, snow, season, festival, day } = calendar(w)
  const t = w.town
  const wet = rain || snow
  const shore = wet ? 'pavilion' : 'gallery'
  const plan: Trip[] = []
  function add(name: string, atlas: string, frame: number, line: string, ...stops: Stop[]) {
    plan.push({ name, atlas, frame, line, stops })
  }
  const evening: Stop = [
    805,
    festival ? 'screen' : shore,
    festival ? 'Watching the show' : wet ? 'Under the eaves' : 'Watching the boats',
  ]
  const lunch: Stop = [346, 'noodleHouse', 'Lunch with friends']
  const wood = t?.lane.visits.joinery
  const meal = t?.lane.visits.noodleHouse
  const coffee = t?.lane.visits.roastery
  add(
    'Uncle He',
    'shopkeepers',
    0,
    wood
      ? 'Your counter holding up? I kept the offcut for a little stool.'
      : 'My father cut this ruler when I was your height. I still use it every day.',
    [0, 'joinery', 'Opening the shutters'],
    [63, 'joinery', 'Planing a stool'],
    lunch,
    [397, 'joinery', 'Sanding a new counter'],
    [780, 'camphor', 'Closed for the day'],
    [846, 'cottage', 'Home for the night', true],
  )
  add(
    'Lan',
    'shopkeepers',
    1,
    meal
      ? 'I set aside that stool by the window for you.'
      : 'Smell the broth? I started it before the boats came in.',
    [0, 'noodleHouse', 'Serving breakfast'],
    [185, 'supplier', 'Choosing scallions'],
    [220, 'noodleHouse', 'Tending the broth'],
    [900, 'cottage', 'Heading home', true],
  )
  add(
    'Qiao',
    'shopkeepers',
    2,
    coffee
      ? 'Try a sip before you add milk. Can you taste the plum this time?'
      : 'That sharp crack? Another batch just turned golden.',
    [0, 'roastery', 'Heating the drum'],
    [410, 'bank', 'Cooling off'],
    [449, 'roastery', 'Roasting beans'],
    [900, 'loom', 'Heading home', true],
  )
  add(
    'Tailor',
    'shopkeepers',
    4,
    t?.courts.tailor
      ? 'The linen gate swings easily now. Your hands made short work of those sheets.'
      : 'I can tell a storm is coming by the way a sheet hangs.',
    [0, 'tailor', 'Hanging cloth'],
    [252, 'loom', 'Choosing thread'],
    [310, 'tailor', 'Finishing a hem'],
    [780, 'bridge', 'Taking the long way home'],
    [835, 'cottage', 'Home for the night', true],
  )
  add(
    'Brewer',
    'shopkeepers',
    5,
    t?.courts.brewer
      ? 'You know what goes in the jar. Let’s keep it between us.'
      : 'Every year the early pears taste just a little different.',
    [0, 'brewer', 'Opening the jars'],
    [144, 'allotment', 'Looking for ripe fruit'],
    [179, 'brewer', 'Pouring a sample'],
    [900, 'kiln', 'Home for the night', true],
  )
  add(
    'Projectionist',
    'shopkeepers',
    6,
    'At the very end of the reel, listen for the children laughing.',
    [0, 'school', 'Collecting drawings'],
    [100, 'screen', 'Checking the reel'],
    [380, 'roastery', 'Coffee break'],
    [446, 'screen', 'Hanging the screen'],
    [718, 'screen', 'Running the show'],
  )
  add('Bo', 'shopkeepers', 3, 'You can tell how deep the water is by the sound of the pole.', [
    0,
    day % 2 ? 'landing' : 'quay',
    'Unloading the boat',
  ])
  const familiar = t?.people.bond?.who
  for (const [i, who] of (['binder', 'wright'] as const).entries()) {
    const home = i ? 'boatHome' : 'binderHome'
    const greeting =
      familiar === who
        ? 'You found me! Walk with me a little before you go?'
        : t?.people[who].visits
          ? 'I thought I recognized that step behind me.'
          : i
            ? 'You can read the water from up on the bridge. Down here I read the boats.'
            : 'Before you mend a book, let it fall open. It tells you where it hurts.'
    add(
      i ? 'Boatwright' : 'Bookbinder',
      'neighbors',
      i,
      greeting,
      [0, home, 'Starting the day'],
      [i ? 9 : 6, whereabouts(w, who, 0), i ? 'Fitting new planks' : 'Sewing a spine'],
      [360, whereabouts(w, who, 360 * minute), 'Taking a break'],
      [660, whereabouts(w, who, 660 * minute), 'Out for a walk'],
      ...(familiar === who ? [[760, 'terrace', 'Sitting near your café'] as Stop] : []),
      [845, home, 'At home', true],
    )
  }
  add(
    'Grandma',
    'cast',
    1,
    t?.routines.grandma
      ? 'There you are. I keep seeing things I want to show you.'
      : 'I used to hurry past this spot on my way to work. It’s nice to have a look around.',
    ...[0, 180, 330, 420, 660].map(
      (n) =>
        [
          n,
          grandmaPlace(w, n * minute).location,
          n === 0 ? 'Morning walk' : n === 660 ? 'Watching the sunset' : 'Visiting friends',
        ] as Stop,
    ),
  )
  if (t?.cook.duty)
    add('Cook', 'neighbors', 2, 'I’m keeping an eye on the pot. Have a good walk.', [
      0,
      'counter',
      'On shift',
    ])
  else
    add(
      'Cook',
      'neighbors',
      2,
      'Everyone thinks the secret is in the broth. I think it’s whom you share it with.',
      [0, 'bindery', 'Reading a recipe'],
      [480, 'allotment', 'Picking herbs'],
      [660, 'bridge', 'Taking a walk'],
    )
  add(
    'Supplier',
    'cast',
    4,
    'The smaller baskets came in this morning. Much easier on the shoulders.',
    [0, 'supplier', 'Weighing flour'],
    [780, 'quay', 'Picking up empty crates'],
  )
  if (w.shift)
    add('Assistant', 'work-cast', 2, 'I’ve got the counter covered. Enjoy the walk!', [
      0,
      'counter',
      'On shift',
    ])
  else
    add(
      'Assistant',
      'cast',
      2,
      'It’s quiet up by the books. Sometimes all I do is turn pages.',
      [0, 'cottage', 'Starting the day'],
      [55, 'camphor', 'Out for a walk'],
      [126, 'counter', 'Stopping by the café'],
      [228, 'loom', 'Visiting the weaver'],
      [401, 'teaIsle', 'Tea break'],
      [660, 'bindery', 'Reading after work'],
      [885, 'cottage', 'Heading home', true],
    )

  const lines = {
    camphor: 'A dozen people stood round the board and nobody saw that move coming.',
    pavilion: 'Listen. That low note takes a whole breath to fade.',
    loom: 'Yesterday this thread was pale green. Today it’s the color of the lake.',
    kiln: 'I made a cup so thin you can see the shadow of the tea through it.',
    teaIsle: 'The first pot is always for whoever comes over the bridge first.',
    nets: 'Every knot on this side of the net was tied by a different pair of hands.',
    cottage: 'I left the window open and now the whole lane smells like ginger.',
    bamboo: 'The trick is knowing when to let out a little more string.',
    hill: 'I’m practicing a new tune. My neighbor already knows it by heart.',
    school: 'When I draw the lake from memory, the boats always come out too big.',
  }
  for (const id of Object.keys(neighborsAtHome) as (keyof typeof neighborsAtHome)[]) {
    const [name, frame] = neighborsAtHome[id]
    if (id === 'school') {
      add(
        name,
        'villagers',
        frame,
        lines[id],
        [0, 'cottage', 'Packing pencils'],
        [18, 'school', 'Drawing the lake'],
        [599, wet ? 'bindery' : 'bank', 'Sketching with friends'],
        [692, 'cottage', 'After school', true],
      )
      continue
    }
    const start = 29 + frame * 8
    add(
      name,
      'villagers',
      frame,
      t?.memories[id] ? 'Good to see you again. ' + lines[id] : lines[id],
      [0, id, 'Opening up'],
      [start, frame % 2 ? 'counter' : 'camphor', 'Morning break'],
      [start + 63, id, 'At work'],
      [300 + frame * 7, frame % 2 ? 'noodleHouse' : 'terrace', 'Sharing lunch'],
      [373 + frame * 7, id, 'Afternoon work'],
      [
        id === 'teaIsle' ? 900 : 780,
        frame % 3 === 1 ? 'bridge' : shore,
        wet ? 'Taking shelter' : 'Evening stroll',
      ],
      [939, id, 'Home for the night', true],
    )
  }
  add(
    'Teacher',
    'cast',
    6,
    'At the beginning of term I ask everyone to draw the route they walk to school.',
    [0, 'noodleHouse', 'Breakfast'],
    [10, 'school', 'Opening the classroom'],
    [600, 'bindery', 'Collecting books'],
    [675, 'cottage', 'Heading home', true],
  )
  add(
    'Pupil',
    'neighbors',
    6,
    'We’re counting birds today. Do the ducks by the landing count?',
    [0, 'noodleHouse', 'Breakfast'],
    [7, 'school', 'In class'],
    [600, wet ? 'bindery' : 'bank', 'Out of school'],
    [700, 'cottage', 'Heading home', true],
  )
  add(
    'Teen',
    'neighbors',
    7,
    'The teacher says my drawing of the square needs more people. Would you stand still a second?',
    [0, 'quay', 'Watching the ferry'],
    [22, 'school', 'In class'],
    [600, wet ? 'bindery' : 'bank', 'Drawing with friends'],
    [686, 'cottage', 'Heading home', true],
  )
  add(
    'Regular',
    'cast',
    3,
    'Sometimes I walk all the way round the lake before I decide on breakfast.',
    [0, 'counter', 'Early breakfast'],
    [8, 'roastery', 'A cup of coffee'],
    [76, 'bridge', 'Walking off breakfast'],
    [168, 'pavilion', 'Listening to the bells'],
    [244, 'camphor', 'Watching chess'],
    [333, 'noodleHouse', 'Stopping for lunch'],
    [419, 'hill', 'Listening to music'],
    [525, wet ? 'bindery' : 'allotment', 'Visiting a friend'],
    [660, 'landing', 'Watching the boats'],
    evening,
    [904, 'cottage', 'Heading home', true],
  )
  add(
    'Fruit seller',
    'shopkeepers',
    7,
    season === 'autumn'
      ? 'Even the bruised pears smell like honey.'
      : 'I always save a few pieces for the afternoon ferry.',
    [0, 'allotment', 'Filling a basket'],
    [3, 'supplier', 'Delivering fruit'],
    [91, 'brewer', 'Dropping off pears'],
    [174, 'teaIsle', 'Making deliveries'],
    [234, 'roastery', 'Making deliveries'],
    lunch,
    [419, 'allotment', 'Filling a basket'],
    [503, 'counter', 'Making deliveries'],
    [559, 'brewer', 'Dropping off the last basket'],
    [669, 'quay', 'Packing up'],
    [758, 'cottage', 'Heading home', true],
  )
  const outing = wet
    ? 'teaIsle'
    : season === 'spring'
      ? 'camphor'
      : season === 'autumn'
        ? 'allotment'
        : season === 'winter'
          ? 'roastery'
          : 'bank'
  add(
    'Walker',
    'cast',
    5,
    wet
      ? 'Plenty of room under the eaves if you need it.'
      : 'I took the long way here. Saw a heron down by the water.',
    [0, 'landing', 'Stretching'],
    [4, 'camphor', 'Morning walk'],
    [63, 'bench', 'Resting'],
    [112, outing, wet ? 'Taking shelter' : 'Enjoying the season'],
    [195, 'bridge', 'Crossing the canal'],
    [257, 'pavilion', 'Walking uphill'],
    [320, 'noodleHouse', 'Lunch'],
    [383, 'screen', 'Meeting a friend'],
    [454, 'cottage', 'Stopping at home'],
    [534, 'loom', 'Picking up a parcel'],
    [603, 'bridge', 'An afternoon stroll'],
    [678, 'teaIsle', 'Meeting friends'],
    [752, shore, 'Watching the boats'],
    [847, 'bank', 'Evening walk'],
    [903, 'cottage', 'Heading home', true],
  )
  // Reserving the staff positions last keeps everyone else in place when a shift starts.
  const staff = (name: string) => (name === 'Cook' || name === 'Assistant' ? 1 : 0)
  return plan.sort((a, b) => staff(a.name) - staff(b.name))
}

// Assign each person a standing spot at each stop once per itinerary. This
// makes an arrival and a departure share exactly the same point after reload.
type Visit = { start: number; id: Address; activity: string; indoor: boolean; point: Point }
type Itinerary = Omit<Trip, 'stops'> & { stops: Visit[] }
function arrange(plan: Trip[]) {
  const spots = new Map<Address, Point[]>()
  function place(id: Address, name: string) {
    const center = doorstep(id)
    const home = neighborsAtHome[id as keyof typeof neighborsAtHome]
    const x = center.x + (home?.[0] === name ? home[2] : -25),
      y = center.y + (home?.[0] === name ? home[3] : 0)
    const reserved = spots.get(id) ?? []
    spots.set(id, reserved)
    for (let r = 0; r <= 132; r += 6)
      for (let d = -r; d <= r; d += 6) {
        for (const [u, v] of [
          [x + r, y + d],
          [x - r, y + d],
          [x + d, y + r],
          [x + d, y - r],
        ]) {
          if (
            streetFree(u, v) &&
            straight(center, { x: u, y: v }, 0) &&
            Math.hypot(center.x - u, center.y - v) >= 19 &&
            reserved.every((p) => Math.abs(u - p.x) >= 24 || Math.abs(v - p.y) >= 37)
          ) {
            const point = { x: u, y: v }
            reserved.push(point)
            return point
          }
        }
      }
    return center
  }
  return plan.map(({ stops, ...p }) => {
    const own = new Map<Address, Point>()
    return {
      ...p,
      stops: stops.map(([n, id, activity, indoor = false]) => {
        if (!own.has(id)) own.set(id, place(id, p.name))
        return { start: n * minute, id, activity, indoor, point: own.get(id)! }
      }),
    }
  })
}

type Segment = { from: Point; to: Point; distance: number; heading: number }
type Walk = { segments: Segment[]; length: number }
const walks = new Map<string, Walk>()
function road(a: Point, b: Point) {
  const key = [a.x, a.y, b.x, b.y].join(',')
  const saved = walks.get(key)
  if (saved) return saved
  let from = a,
    length = 0
  const segments = streetRoute(a, b).map((to) => {
    const dx = to.x - from.x,
      dy = to.y - from.y
    const distance = Math.hypot(dx, dy)
    length += distance
    const segment = { from, to, distance, heading: Math.atan2(dx, dy) }
    from = to
    return segment
  })
  const walk = { segments, length }
  walks.set(key, walk)
  return walk
}
function sample(person: Itinerary, tick: number): StreetPerson {
  const { stops, name, frame, atlas, line } = person
  let n = stops.length - 1
  while (n > 0 && stops[n].start > tick) n--
  const stop = stops[n]
  const { id, activity, point } = stop
  const resting = {
    name,
    frame,
    atlas,
    line,
    id,
    activity,
    ...point,
    inside: stop.indoor,
    moving: false,
    heading: 0,
  }
  if (!n || point === stops[n - 1].point || tick - stop.start > 90 * minute) return resting
  const walk = road(stops[n - 1].point, point)
  const dwell = Math.min((stops[n + 1]?.start ?? 961 * minute) - stop.start, 90 * minute)
  const speed = Math.max(1.58, walk.length / (dwell * 0.91))
  let distance = (tick - stop.start) * speed
  for (const segment of walk.segments) {
    if (distance < segment.distance) {
      const u = distance / segment.distance
      return {
        ...resting,
        inside: false,
        moving: true,
        heading: segment.heading,
        x: segment.from.x + (segment.to.x - segment.from.x) * u,
        y: segment.from.y + (segment.to.y - segment.from.y) * u,
      }
    }
    distance -= segment.distance
  }
  return resting
}
let lastKey: string | undefined
let itinerary: Itinerary[] = []
const plans = new WeakMap<World, { visible: StreetPerson[]; all: StreetPerson[] }>()
function positions(w: World) {
  const cached = plans.get(w)
  if (cached) return cached
  const t = w.town
  const key = [
    w.day,
    t?.since,
    !!w.shift,
    !!t?.cook.duty,
    grandmaPlace(w, 330 * minute).location,
    t?.people.bond?.who,
    t?.people.binder.visits,
    t?.people.wright.visits,
    !!t?.routines.grandma,
    !!t?.courts.tailor,
    !!t?.courts.brewer,
    !!t?.lane.visits.joinery,
    !!t?.lane.visits.noodleHouse,
    !!t?.lane.visits.roastery,
    Object.keys(t?.memories ?? {})
      .sort()
      .join(','),
  ].join('/')
  if (lastKey !== key) {
    itinerary = arrange(dayPlan(w))
    lastKey = key
  }
  const people = itinerary
    .filter((p) => p.name !== 'Bo' || w.tick < 660 * minute)
    .map((p) => sample(p, w.tick))
  const exchanges = [
    ['Pupil', 'Teacher', 'I counted four ducks!', 'Five. Look under the boat.'],
    ['Uncle He', 'Lan', 'The same as usual?', 'One more stool, please.'],
    ['Walker', 'Regular', 'How far today?', 'All the way to the bridge.'],
    ['Tailor', 'Weaver', 'Is the blue dry?', 'Feel this corner.'],
    ['Fruit seller', 'Brewer', 'I saved the little ones.', 'The sweetest ones!'],
    ['Young artist', 'Teen', 'What are you drawing?', 'Hold still. You’ll see.'],
  ]
  for (const [a, b, one, two] of exchanges) {
    const p = people.find((p) => p.name === a),
      q = people.find((p) => p.name === b)
    if (
      !p ||
      !q ||
      p.inside ||
      q.inside ||
      p.moving ||
      q.moving ||
      p.id !== q.id ||
      Math.hypot(p.x - q.x, p.y - q.y) > 85 ||
      !straight(p, q, 0)
    )
      continue
    p.heading = Math.atan2(q.x - p.x, q.y - p.y)
    q.heading = Math.atan2(p.x - q.x, p.y - q.y)
    const beat = Math.floor(w.tick / 60) % 16
    if (beat === 0) p.chat = one
    if (beat === 1) q.chat = two
  }
  // People going home leave the street when they get there. Their position
  // remains available to the household and to the interior renderer.
  const visible = people.filter((p) => !p.inside)
  const result = { visible, all: people }
  plans.set(w, result)
  return result
}
export function streetCast(w: World): StreetPerson[] {
  return positions(w).visible
}
export function scheduledResident(w: World, name: string) {
  return positions(w).all.find((p) => p.name === name)
}
export function occupants(w: World, id: Address) {
  return positions(w)
    .all.filter((p) => p.id === id && !p.moving)
    .map((p) => p.name)
}
