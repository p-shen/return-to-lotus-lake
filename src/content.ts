// Prototype tuning. Costs in the ledger use hundredths of a coin. Cash is whole coins.
export const minute = 30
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
