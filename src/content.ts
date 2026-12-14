// Prototype tuning. Costs in the ledger use hundredths of a coin. Cash is whole coins.
export const minute = 30
export const lanterns = 810 * minute
export const night = 960 * minute
export const morningStart = 60 * minute
export const morningEnd = 300 * minute
export const afternoonStart = 420 * minute
export const afternoonEnd = 600 * minute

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
  tea: { name: 'House tea', station: 'Kettle', duration: 4, price: 3, yield: 1, cost: 100 },
  coffee: { name: 'Simple coffee', station: 'Kettle', duration: 6, price: 4, yield: 1, cost: 200 },
} as const

export function time(tick: number) {
  const minutes = 360 + Math.floor(tick / minute)
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  )
}
export const coins = (cents: number) => String(cents / 100)

export const supplies = {
  kit: { name: 'Tuanzi kit', price: 8, unit: '4 portions' },
  tea: { name: 'Prepared tea', price: 1, unit: '1 cup' },
  coffee: { name: 'Roasted coffee', price: 2, unit: '1 cup' },
  flour: { name: 'Flour', price: 6, unit: '1 batch' },
  seed: { name: 'Scallion seeds', price: 4, unit: '1 bed' },
} as const
export type Supply = keyof typeof supplies
export const filling = {
  light: { amount: 1, flavor: 'Mild' },
  generous: { amount: 2, flavor: 'Pronounced' },
} as const
export type Bun = keyof typeof filling

export const wage = 10
export const shelfCost = 18
export const commissionFee = 8
