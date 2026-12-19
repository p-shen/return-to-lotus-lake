import { occupants, shopOpen } from './townLife'
import type { World } from './model'
import type { Room } from './rooms'
import { neighborsAtHome } from './townLife'

const owners: Partial<Record<Room['site'], string>> = {
  counter: 'Assistant',
  supplier: 'Supplier',
  joinery: 'Uncle He',
  noodleHouse: 'Lan',
  roastery: 'Qiao',
  tailor: 'Tailor',
  brewer: 'Brewer',
  landing: 'Boatwright',
  bindery: 'Bookbinder',
  binderHome: 'Bookbinder',
  boatHome: 'Boatwright',
  school: 'Teacher',
}
export function roomHost(w: World, site: Room['site']) {
  if (!shopOpen(w, site)) return ''
  const present = occupants(w, site)
  const name = owners[site] ?? neighborsAtHome[site as keyof typeof neighborsAtHome]?.[0]
  if (name && present.includes(name)) return name
  if (site === 'binderHome' || site === 'boatHome') return ''
  if (site === 'counter' && w.shift) return 'Assistant'
  return present[0] ?? ''
}
const details: Record<string, string> = {
  'Drying rack':
    'The first two cloths are still cool from the dye bath. Someone has pinned the corners together against the wind.',
  'Sewing machine':
    'Between the stitches on a blue apron, a little red fish is beginning to take shape.',
  'Fabric bolts':
    'The blue comes off on your thumb. The tailor keeps a lemon by the basin for just this reason.',
  'Indigo dress': 'One pocket is deeper than the other. A perfect fit for a folded fan.',
  'Coral dress': 'Three pins at the hem mark three growth spurts.',
  'Tool rack':
    'There are two outlines for the same mallet. One is low enough for a child to reach.',
  Workbench:
    'A row of pencil marks measures a breakfast counter. You recognize the nick at the far end.',
  'Cedar boards': 'The air smells of cedar where the plane shaved a curl from the top plank.',
  'Finished stools':
    'Each foot has a square of felt beneath it. No more scraping during the morning rush.',
  Stockpots:
    'Stewed beef in one pot, a clear bone broth in another. Flat rice noodles wait on the side.',
  'Serving counter': 'A blue line under the rim tells Lan just how much broth to pour.',
  'Counter stool': 'The seat by the stockpot is polished smooth.',
  'Round table': 'Three generations have scratched their initials beneath this table.',
  'Dining stool': 'Someone has tucked a paper boat under the shortest leg.',
  'Fermentation vats': 'A sweet smell seeps through the cloth. The newest lid bears today’s date.',
  'Sealed jars': 'A different knot for each batch. The brewer can find one in the dark.',
  'Tasting counter': 'A row of cups runs from pale straw to toasted gold.',
  'Tasting stools': 'The nearest stool has a peg for a market basket.',
  Pears: 'A wasp has claimed the very ripest one.',
  Chalkboard:
    'A chalk map traces the ferry route. The children have drawn themselves at the windows.',
  'Teacher’s desk': 'Thirty folded paper cranes and one very small duck.',
  'Student desks': 'Someone has drawn a boat in the margin and given it wheels.',
  'Tea cabinets': 'The tins are dated by the first day their leaves were picked.',
  Steamers: 'There’s a tiny notch where Grandma always rests the lid.',
  Service: 'The cups nearest the kettle are warm.',
  'Window seats': 'From this side of the glass, the ferry seems almost close enough to touch.',
  'Stacks of books': 'A pressed leaf marks the page where the reader fell asleep.',
  'Book press': 'The wood has darkened around the handle.',
  'Tea table': 'Two cups, and a third for company.',
  Bed: 'A cat has left a round dent in the folded quilt.',
  Flowers: 'A cutting from the garden on the other side of the canal.',
}
const traces: Partial<Record<Room['site'], string>> = {
  landing: 'A pencil line shows last summer’s water level.',
  nets: 'Every knot is tightened by hand before the boats go out.',
  kiln: 'There is a thumbprint under the glaze, right where you hold the cup.',
  loom: 'Blue threads lead back to the dye yard.',
  hill: 'Two notes are circled on a scrap of paper. You can hear them from the bridge.',
  bamboo: 'The smallest kite has a long tail of old receipts.',
  binderHome: 'A postcard from the ferry is folded into a bookmark.',
  boatHome: 'The names of the boats are written in a child’s hand.',
  supplier: 'Grandma’s old order is still written on the back of the label.',
  bindery: 'A strip of blue cloth holds the pages together.',
  roastery: 'Warm beans crackle as they cool.',
  pavilion: 'The wind off the water brings the brass to life.',
  cottage: 'There is a little flour in every crease of the wood.',
}
export const lookAt = (room: Room, label: string) =>
  details[label] ?? traces[room.site] ?? 'A little sunlight has found its way in from the canal.'
