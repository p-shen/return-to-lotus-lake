import type { Food, Drink } from '../sim/model'

const pictures = {
  tuanzi: 0,
  light: 1,
  generous: 1,
  youtiao: 2,
  noodles: 3,
  pearTart: 4,
  beanPocket: 5,
  seedCake: 6,
  rootCrisp: 7,
  tea: 8,
  coffee: 9,
  yellowTea: 10,
  herbTea: 11,
  dawnRoast: 12,
  deepRoast: 13,
  espresso: 14,
  scallion: 15,
} satisfies Record<Food | Drink | 'scallion', number>

// Each illustration always accompanies the dish's name. Text remains usable without the atlas.
export function Dish({ method }: { method: keyof typeof pictures }) {
  const frame = pictures[method]
  return (
    <span
      aria-hidden="true"
      data-dish={method}
      className="dish"
      style={{
        backgroundPosition:
          ((frame % 4) * 100) / 3 + '% ' + (Math.floor(frame / 4) * 100) / 3 + '%',
      }}
    />
  )
}
