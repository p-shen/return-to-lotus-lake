// Prototype tuning. Costs in the ledger use hundredths of a coin. Cash is whole coins.
export const minute = 30
export const lanterns = 810 * minute
export const night = 960 * minute
export const crossingMinutes = 3
export const lastCrossing = night - crossingMinutes * minute
export const morningStart = 60 * minute
export const morningEnd = 300 * minute
export const afternoonStart = 420 * minute
export const afternoonEnd = 600 * minute

export const skillet = { station: 'Skillet', duration: 16 } as const
export const familyTable = {
  tuanzi:
    'A glutinous rice wrapper around carrots, meat and scallions. Savory, with a little heat.',
  noodles: 'Flat rice noodles and stewed beef in a light beef-bone broth, without spice heat.',
  pots: ['grass carp', 'lamb', 'duck', 'goose', 'turtle'],
} as const

export const methods = {
  tuanzi: {
    name: 'Grandma’s tuanzi',
    station: 'Steamer',
    duration: 20,
    price: 6,
    yield: 4,
    cost: 200,
  },
  light: {
    name: 'Light scallion bun',
    station: 'Oven',
    duration: 25,
    price: 6,
    yield: 4,
    cost: 175,
  },
  generous: {
    name: 'Generous scallion bun',
    station: 'Oven',
    duration: 25,
    price: 6,
    yield: 4,
    cost: 200,
  },
  youtiao: { name: 'Youtiao', station: 'Fryer', duration: 14, price: 4, yield: 4, cost: 150 },
  noodles: {
    name: 'Rice noodles',
    station: 'Assembly bench',
    duration: 12,
    price: 7,
    yield: 3,
    cost: 300,
  },
  pearJar: {
    name: 'Pear preserve jar',
    station: 'Packing bench',
    duration: 6,
    price: 4,
    yield: 2,
    cost: 100,
  },
  pearTart: { name: 'Pear tart', station: 'Oven', duration: 22, price: 7, yield: 4, cost: 175 },
  beanPocket: { name: 'Bean pocket', station: 'Oven', duration: 24, price: 6, yield: 4, cost: 150 },
  seedCake: {
    name: 'Lotus seed cake',
    station: 'Oven',
    duration: 20,
    price: 7,
    yield: 4,
    cost: 150,
  },
  rootCrisp: {
    name: 'Lotus root crisp',
    station: 'Oven',
    duration: 18,
    price: 6,
    yield: 4,
    cost: 150,
  },
  yellowTea: { name: 'Yellow tea', station: 'Kettle', duration: 5, price: 4, yield: 1, cost: 50 },
  herbTea: { name: 'Garden tea', station: 'Kettle', duration: 4, price: 4, yield: 1, cost: 50 },
  dawnRoast: { name: 'Dawn roast', station: 'Kettle', duration: 6, price: 5, yield: 1, cost: 100 },
  deepRoast: { name: 'Deep roast', station: 'Kettle', duration: 5, price: 5, yield: 1, cost: 100 },
  espresso: {
    name: 'Glasshouse espresso',
    station: 'Espresso machine',
    duration: 3,
    price: 6,
    yield: 1,
    cost: 50,
  },
  tea: { name: 'House tea', station: 'Kettle', duration: 4, price: 3, yield: 1, cost: 100 },
  coffee: { name: 'Simple coffee', station: 'Kettle', duration: 6, price: 4, yield: 1, cost: 200 },
} as const

export const teas = ['tea', 'yellowTea', 'herbTea'] as const
export const coffees = ['coffee', 'dawnRoast', 'deepRoast', 'espresso'] as const
export const craftedDrinks = ['yellowTea', 'herbTea', 'dawnRoast', 'deepRoast', 'espresso'] as const
export type CraftedDrink = (typeof craftedDrinks)[number]
export const isCraftDrink = (id: string): id is CraftedDrink => craftedDrinks.some((m) => m === id)
export const isTea = (id: string): id is (typeof teas)[number] => teas.some((m) => m === id)
export const isCoffee = (id: string): id is (typeof coffees)[number] =>
  coffees.some((m) => m === id)
export const drinks = [...teas, ...coffees] as const
export const isDrink = (m: string): m is (typeof drinks)[number] => drinks.some((d) => d === m)
export const cookEnd = 480 * minute
export const emptyCups = () => ({
  tea: 0,
  coffee: 0,
  yellowTea: 0,
  herbTea: 0,
  dawnRoast: 0,
  deepRoast: 0,
  espresso: 0,
})
export const townBakes = ['pearTart', 'beanPocket', 'seedCake', 'rootCrisp'] as const
export type Bake = (typeof townBakes)[number]
export const isBake = (method: string): method is Bake => townBakes.some((id) => id === method)
export const fillings = {
  pearTart: 'preserves',
  beanPocket: 'beans',
  seedCake: 'seeds',
  rootCrisp: 'roots',
} as const
export const specialties = ['youtiao', 'noodles', ...townBakes, 'pearJar'] as const
export type Special = (typeof specialties)[number]
export const isSpecial = (food: string): food is Special => specialties.some((s) => s === food)
export const specialInputs = {
  youtiao: 'flour',
  noodles: 'noodleKit',
  pearTart: 'flour',
  beanPocket: 'flour',
  seedCake: 'flour',
  rootCrisp: 'flour',
} as const

export function time(tick: number) {
  const minutes = 360 + Math.floor(tick / minute)
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  )
}
export const coins = (cents: number) => String(cents / 100)
export const countLabel = (value: number, unit: string) =>
  value + ' ' + unit + (Math.abs(value) === 1 ? '' : 's')

export const supplies = {
  kit: { name: 'Tuanzi kit', price: 8, unit: '4 portions' },
  tea: { name: 'Prepared tea', price: 1, unit: '1 cup' },
  coffee: { name: 'Roasted coffee', price: 2, unit: '1 cup' },
  flour: { name: 'Flour', price: 6, unit: '1 batch' },
  seed: { name: 'Scallion seeds', price: 4, unit: '1 bed' },
  noodleKit: { name: 'Rice noodle kit', price: 9, unit: '3 portions' },
} as const
export type Supply = keyof typeof supplies
export const filling = {
  light: { amount: 1, flavor: 'Mild' },
  generous: { amount: 2, flavor: 'Pronounced' },
} as const
export type Bun = keyof typeof filling

export const openingCash = 12
export const receiptDays = 7
export const summaryDays = 30
export const wage = 10
export const shelfCost = 18
export const commissionFee = 8
