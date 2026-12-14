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
} satisfies Record<Exclude<Food, 'pearJar'> | Drink | 'scallion', number>

// The lesson and the ticket share the same jar, first plain, then labeled and covered.
export function Jar({ stage }: { stage: number }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="51" cy="87" rx="39" ry="8" fill="#915121" opacity=".22" />
      <path
        d="M24 18 H76 V32 Q85 35 84 48 L82 80 C82 94 18 94 18 80 L16 48 Q15 35 24 32Z"
        fill="#ffefc6"
        stroke="#693f2c"
        strokeWidth="2.3"
      />
      <path
        d="M20 43 Q22 38 30 38 H70 Q78 38 80 43 L78 79 C78 89 22 89 22 79Z"
        fill="#df8721"
        stroke="#8f4a1f"
        strokeWidth="1.6"
      />
      <ellipse cx="50" cy="43" rx="30" ry="5" fill="#f5bc46" />
      {Array.from({ length: 18 }, (_, i) => (
        <ellipse
          key={i}
          rx="5"
          ry="3.4"
          fill={['#f7c44d', '#cc6c1f', '#ffe091'][i % 3]}
          transform={
            'translate(' +
            (27 + ((i * 19) % 46)) +
            ' ' +
            (47 + ((i * 13) % 34)) +
            ') rotate(' +
            i * 41 +
            ')'
          }
        />
      ))}
      <path
        d="M22 46 L24 72 M29 37 L33 36 M75 54 L74 68"
        stroke="#ffffdd"
        strokeWidth="3"
        opacity=".72"
      />
      <rect
        x="21"
        y="14"
        width="58"
        height="13"
        rx="4"
        fill="#bf8842"
        stroke="#72412b"
        strokeWidth="2"
      />
      <ellipse cx="50" cy="15" rx="28" ry="5" fill="#f4cc78" stroke="#72412b" strokeWidth="1.6" />
      {stage >= 1 && (
        <g>
          <path
            d="M29 49 Q50 53 71 49 L70 75 Q50 80 30 75Z"
            fill="#fff5d1"
            stroke="#945328"
            strokeWidth="1.4"
          />
          <path
            d="M50 56 C44 56 47 60 42 64 C34 75 63 77 58 65 C56 62 54 56 50 56Z"
            fill="#d5ab36"
            stroke="#85552e"
          />
          <path d="M50 57 Q51 50 60 54 Q58 59 50 57" fill="#427451" />
        </g>
      )}
      {stage >= 2 && (
        <g>
          <path
            d="M19 17 C20 6 80 7 81 17 L91 35 L80 33 L76 39 L63 34 L57 39 L43 36 L33 40 L24 33 L11 36Z"
            fill="#ba4a30"
            stroke="#6c3e2c"
            strokeWidth="2"
          />
          <path
            d="M23 15 Q50 6 77 15 M18 27 Q50 33 82 27 M31 14 L27 34 M46 13 L44 35 M62 13 L67 34"
            fill="none"
            stroke="#ffcd88"
            strokeWidth="2"
            opacity=".62"
          />
          <path
            d="M18 22 Q49 30 82 22 M69 25 C91 6 89 33 69 25 C48 13 54 35 69 25 L60 39 M69 25 L83 39"
            fill="none"
            stroke="#ffdf94"
            strokeWidth="2.2"
          />
        </g>
      )}
    </g>
  )
}

// Each illustration always accompanies the dish's name. Text remains usable without the atlas.
export function Dish({ method }: { method: Food | Drink | 'scallion' }) {
  if (method === 'pearJar')
    return (
      <svg
        aria-hidden="true"
        data-dish={method}
        className="dish"
        style={{ backgroundImage: 'none' }}
        viewBox="0 0 100 100"
      >
        <Jar stage={2} />
      </svg>
    )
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
