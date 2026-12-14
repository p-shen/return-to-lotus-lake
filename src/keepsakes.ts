import type { Child } from './sim/family'

// These are fictional moments. Each pair of replies leads to a different place in town.
export const memories = [
  {
    title: 'The first quiet minute',
    question:
      'The baby is wide awake. Outside the window a boat is edging up to the landing. A small hand catches your sleeve.',
    choices: ['Hum the ferry tune', 'Tap a rhythm on the sill'],
    answers: [
      'You hum the three notes that drift in from the ferry. Halfway through the second round, one fist opens against your apron.',
      'Two quick taps and a slow one. A heel answers from inside the blanket. You do it again, just to be sure.',
    ],
    walks: [
      'The pilot sings out across the water. Before you can start humming, the baby turns toward the sound. “So you’ve been listening,” you say.',
      'At the top of the bridge, a bicycle rings twice. You supply the third beat with your foot. A small, delighted squeal surprises you both.',
    ],
    keeps: ['Three notes from the ferry', 'Two quick taps and a slow one'],
    return: [
      'Grandma knows a fourth note. The baby likes the sound of her singing it wrong.',
      'You barely finish the second tap before a foot kicks clear of the blanket.',
    ],
    gathering: 'The baby sleeps right through the noisiest toast.',
  },
  {
    title: 'A pocket full of leaves',
    question:
      'Small hands tip a pocketful of leaves onto the floor. One leaf has a hole exactly the size of an eye.',
    choices: ['Look through the little window', 'Trace the veins together'],
    answers: [
      'Through the hole you can see one cup, one ear, one curl. “Small lake,” your toddler says, pointing outside.',
      'A fingertip follows a fork in the leaf and stops. “Where does this road go?” You promise to find the tree together.',
    ],
    walks: [
      'You hold the leaf up at the water’s edge. It takes three tries to fit a whole boat in the window. “Big lake,” comes the verdict.',
      'At the pear tree the two paths meet again. You kneel down to listen to a very long explanation of how a pear gets home.',
    ],
    keeps: ['A lake through a leaf', 'A map of the pear tree'],
    return: [
      'Every buttonhole is a window now. Today you’re asked to look through five.',
      'A new map in chalk runs from the doorstep to Grandma’s stool.',
    ],
    gathering: 'A little hand passes leaves around the table. Everyone gets a different shape.',
  },
  {
    title: 'The passenger list',
    question:
      'A school satchel comes home full of folded paper boats. “Dad, if you ran the ferry, who would you bring across first?”',
    choices: ['Take the whole class', 'Bring Grandma and her friends'],
    answers: [
      'You unfold a second sheet and join the boats side by side. A red pencil draws a schoolbag beside every seat.',
      '“They’ll want the seats in front.” You fold down a corner so that even the shortest passenger can see the water.',
    ],
    walks: [
      'From the bridge you watch the real ferry come in. “Twenty-three,” your child counts, then unfolds another sheet. “I forgot the teacher.”',
      'Grandma meets you at the landing. Her friends take turns holding the little boat and adding their names under the fold.',
    ],
    keeps: ['A seat for the teacher', 'Names under the fold'],
    return: [
      'A corner of the classroom has become a boatyard. Your child wants the big sheets you use to wrap bread.',
      'The passengers have filled both sides of the paper. “Next time we need another deck.”',
    ],
    gathering: 'A folded paper boat sits between the bowls with a list of everyone here.',
  },
  {
    title: 'A sketchbook of departures',
    question:
      '“I’m drawing a book about this place before I go away to study. I need one more page.” Your teenager shows you the blank at the end.',
    choices: ['Offer the old ferry slips', 'Go looking for the horizon'],
    answers: [
      'You hand over a bundle of torn paper. In less than a minute, the dates have become the windows of a little row of houses.',
      'A long pencil line runs off the edge of the page. “There’s never enough room for the other shore.” You find a second sheet.',
    ],
    walks: [
      'The bookbinder sews a pocket into the back cover for all the slips. Your teenager leaves one spot empty. “For the one that takes me home.”',
      'You hold the two sheets still against the wind. A third unfolds, then a fourth. The whole horizon fits, with a finger of sky to spare.',
    ],
    keeps: ['A pocket for the trip home', 'Four pages of sky'],
    return: [
      'Today the slips have become windows again. A familiar apron hangs in one.',
      'The book is open across the floor. You tiptoe over the sky on the way to the kettle.',
    ],
    gathering: 'Your teenager asks everyone to hold still, then settles for drawing their hands.',
  },
  {
    title: 'Home on the morning boat',
    question:
      'Your grown child sets down a travelling bag and opens a sketchbook. “I’m illustrating a book for the school. Will you show me what’s changed?”',
    choices: ['Start at the pear tree', 'Open the old school books'],
    answers: [
      'You describe the crooked pear tree by the wall. Your child sketches streets for branches. “Let’s see how many roads there are now.”',
      'A little paper boat falls out of a school book. Your child smooths it flat. “Look, my old handwriting. I’d like to print this.”',
    ],
    walks: [
      'You stand under the tree while a pencil works from the roots up. The crooked branch above the wall becomes a new road. It leads straight to the school.',
      'The bookbinder finds a place on the first page for the boat. Your grown child signs the proof, then asks for two copies. “One for you and one for Grandma.”',
    ],
    keeps: ['A new road to the school', 'Two copies of the first book'],
    return: [
      'A letter from the school is waiting. A whole class has drawn new streets on the pear tree. You try to find your own house.',
      'The school sends back a copy with a folded boat tucked between every pair of pages. You take turns opening them.',
    ],
    gathering:
      'Your grown child arrives with a new drawing for the school and a bag full of letters.',
  },
] as const
export function keepsake(c: Child, i: number) {
  return memories[i].keeps[c.moments[i].choice === 'first' ? 0 : 1]
}
export function reminder(c: Child) {
  if (c.stage === 0) return ''
  const first = c.moments[0].choice === 'first'
  if (c.stage === 1)
    return first
      ? 'Somewhere in the humming you recognize three notes from the ferry.'
      : 'Two quick taps and a slow one. Still the signal for your attention.'
  if (c.stage === 2)
    return c.moments[1].choice === 'first'
      ? 'Every boat has a round window, just like the hole in the leaf.'
      : 'There’s a map on the back of each boat. All the roads meet at the pear tree.'
  if (c.stage === 3)
    return c.moments[2].choice === 'first'
      ? 'The first picture shows a teacher waving from the back of a paper ferry.'
      : 'Grandma’s name still shows through the fold of a paper boat taped inside the cover.'
  return c.moments[3].choice === 'first'
    ? 'The pocket at the back of the old sketchbook holds today’s ticket home.'
    : 'The river still runs across the same four pages. Today a new boat is crossing it.'
}
