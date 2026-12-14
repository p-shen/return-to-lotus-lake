import { calendar } from './sim/calendar'
import type { World } from './sim/model'
import type { Person } from './sim/people'

export const projects = {
  binder: {
    title: 'The book of crossings',
    introduction:
      '“People use the oddest things to mark a page. Three ferry slips fell out of one book today. Someone even wrote on the backs.”',
    firstButton: 'Sort the ferry slips',
    first:
      'One slip says ‘Two breakfasts. Ask for three on Sunday.’ He smooths the paper under a board. “Would you help me bind a book of these? I’ll ask the boat crews for more.”',
    question:
      '“We have more stories than pages. Which one should someone find when they open the cover?”',
    options: ['The last ferry at dusk', 'First breakfast on shore'],
    decided: [
      '“The last ferry, then.” He lays a strip of blue cloth across the page. “The pilot still knows who would come running down the bank.”',
      '“First breakfast on shore.” He copies the note about Sunday, right down to the little smear of flour at its edge.',
    ],
    finishButton: 'Open the finished book',
    finished: [
      'The first page unfolds as wide as the river. A footpath ends at the last ferry. In the margin, a small figure is running to catch it. “That’s my father,” he says.',
      'The first page has a little paper basket. Inside it are three slips, two for the household and one for the Sunday guest. “Go on, lift one out. The school wants to borrow it.”',
    ],
    memory: [
      'A foldout of the last ferry opens the book.',
      'Three breakfast slips sit in a paper basket on the first page.',
    ],
    together:
      'He closes the shop a little earlier than planned. Under the willow he produces two paper cups, both full of fresh fruit. “I wanted to ask you, too.”',
    vow: '“I want a room full of books, a kitchen full of people, and you coming in the door. I’ll still open the bindery in the morning.”',
    work: 'I’ve promised to show the school how to sew a binding. I’ll bring the crooked practice copies home for our recipes.',
    seasons: {
      summer:
        'He fans out sheets of blue paper on the drying rack. The two of you race to catch one when a breeze lifts it.',
      autumn: '“This leaf has the right shape.” You press it between two sheets and date the page.',
      winter:
        'You mend a torn corner of the boatyard ledger. “They can build a whole hull,” he says, “but they turn a page with wet hands.”',
      spring:
        'An old woman wants a book of blank pages for the new year. You help him choose a green the color of a willow tip.',
    },
  },
  wright: {
    title: 'Room in the bow',
    introduction:
      '“Hold this end for a moment? The boat’s for my neighbors. Every time I ask what they carry across the water, the list gets longer.”',
    firstButton: 'Hold the measuring cord',
    first:
      'You call out the length. She marks it with her thumb and laughs. “I thought they needed space for a bicycle. Now one of them wants to take his mother out to watch the birds.”',
    question:
      '“I can make room either way. If it were your family, what would you put in the bow?”',
    options: ['A low seat up front', 'A basket nook under the bench'],
    decided: [
      'She tests the height with a plank across two buckets. “Yes. Feet on the boards and a good view over the bow.”',
      '“Under the bench, out of the spray.” She traces the shape of your breakfast basket on a scrap of paper.',
    ],
    finishButton: 'Watch the launch',
    finished: [
      'The first passenger settles into the low seat. Halfway across she points out a white bird rising from the reeds. The boatwright nudges you. “Worth moving that plank twice.”',
      'When the boat returns, a child reaches into the nook and lifts out a perfectly dry breakfast basket. “Next time I’ll make one for the other end, too.”',
    ],
    memory: [
      'The boat has a low seat for watching birds.',
      'A nook under the bench keeps a breakfast basket dry.',
    ],
    together:
      'She leads you down to the end of the jetty and takes your hand. “I spend so much time looking at the boats. I’d forgotten how nice it is to watch the water.”',
    vow: '“There’ll be early mornings at the yard and long ones at your counter. I want to come home to the same table.”',
    work: 'The ferry crew wants a second boat. I’m showing the new apprentice how to take the measurements this time.',
    seasons: {
      summer:
        'She lets a coil of rope slip through her fingers into yours. The neighbors bring cold fruit and everyone sits with their feet in the water.',
      autumn:
        'You count the steps the lake has given back. She marks the old waterline with a finger still dusty from the boatyard.',
      winter:
        'You take a warm cup to the workshop. She has spent the morning carving two little birds out of a leftover piece of wood.',
      spring:
        'The first warm wind catches a strip of cloth on the jetty. She folds the cloth into a sail for a child’s toy boat.',
    },
  },
} as const

export function friendship(w: World, who: Person) {
  const { bond, ...people } = w.town!.people
  if (bond?.who === who) return bond.wedding ? 'Married' : 'Dating'
  return ['New neighbor', 'Acquaintances', 'Working together', 'Friends'][people[who].visits]
}
export function memory(w: World, who: Person) {
  const { choice, visits } = w.town!.people[who]
  const project = projects[who]
  if (visits === 0) return 'Stop by in the morning to say hello.'
  if (visits === 1) return 'Come back another day to choose a detail.'
  if (visits === 2) return 'See the finished project on a later visit.'
  return project.memory[choice === 'first' ? 0 : 1]
}
export function answer(w: World) {
  const people = w.town!.people
  const { who, step } = people.encounter!
  const project = projects[who],
    choice = people[who].choice === 'first' ? 0 : 1
  const season = calendar(w).season
  const date =
    people.bond?.preference === 'second'
      ? 'The market is already busy. You make a game of finding the stall with the longest queue.'
      : 'You walk the quiet towpath until even the ferry bell is hard to hear.'
  switch (step) {
    case 'first':
      return project.first
    case 'decided':
      return project.decided[choice]
    case 'finished':
      return project.finished[choice]
    case 'together':
      return project.together
    case 'routine':
      return project.seasons[season]
    case 'outing':
      return date + ' ' + project.seasons[season]
    case 'homeTime':
      return project.seasons[season] + ' “Save me a place tonight.”'
    case 'wedding':
      return 'Grandma sets two cups side by side and takes three attempts at a toast. By the third, the whole table is laughing with her. You carry the cups home together.'
    case 'farewell':
      return (
        'You talk it through on the steps. You’ll go back to meeting as friends. ' +
        project.memory[choice]
      )
    case 'date':
      return 'Ask for a date by the lake? If you both say yes, you’ll start dating. You can return to friendship later.'
    case 'marry':
      return project.vow
    case 'part':
      return 'End the romance and stay friends? Your time together and the work you shared will still matter.'
    case 'hello':
      return ''
  }
}
