const strokes = {
  film: 'M2 4H22V17H2ZM12 17V21M7 21H17M10 8V13L15 10.5Z',
  cloth: 'M2 5Q12 9 22 5M5 6V19Q12 21 19 19V6M8 4V9M16 4V9',
  bridge:
    'M2 13Q12 1 22 13M2 16Q12 5 22 16M5 10V5M19 10V5M5 14V19M19 14V19M2 20Q5 18 8 20T14 20T20 20',
  table: 'M2 9Q12 2 22 9Q12 16 2 9M6 12L5 19M18 12L19 19M12 13V17',
  boat: 'M2 14H22L18 19H6ZM12 14V3L20 11H12M9 6 4 11H9Z',
  bench: 'M4 6H20V12H4ZM2 15H22M6 15V20M18 15V20',
  tools: 'M3 21 14 10M8 6 13 2 22 11 18 15 11 8 7 10Z',
  cup: 'M3 8H17V14Q16 19 10 19Q4 19 3 14ZM17 10H20Q23 14 17 15M7 5V2M12 5V2M3 22H19',
  tree: 'M12 22V14M6 17C1 17 0 10 5 9Q4 4 9 5Q12 0 15 5Q21 4 19 10C25 13 20 19 15 17ZM12 16L9 11M12 15L16 10',
  bell: 'M4 17H20L18 13V9Q18 4 12 4Q6 4 6 9V13ZM10 20Q12 23 14 20M12 2V4',
  music: 'M8 18V6L20 3V15M8 17C3 14 1 21 5 21Q8 21 8 17M20 14C15 11 13 18 17 18Q20 18 20 14',

  sprout: 'M12 22V12Q12 4 22 4Q22 14 12 14M12 17Q2 17 2 8Q12 8 12 17M5 22H19',
  check: 'M4 12l5 5L20 6',
  pot: 'M3 12h18l-2 8H5ZM2 10H22M6 7C9 5 4 4 7 2M12 7C15 5 10 4 13 2M18 7C21 5 16 4 19 2',
  map: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
  shop: 'M4 10v11h16V10M2 9l3-6h14l3 6q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1ZM9 21v-6h6v6',
  pause: 'M8 5v14M16 5v14',
  book: 'M12 7C9 5 6 4 2 5v14c4-1 7 0 10 2 3-2 6-3 10-2V5c-4-1-7 0-10 2v14',
  home: 'M2 10Q5 10 7 4H17Q19 10 22 10ZM5 10v11h5v-7h4v7h5V10',
  close: 'M5 5l14 14M5 19 19 5',
  sun: 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9h6v6H9Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  lotus: 'M12 20Q4 12 12 3q8 9 0 17ZM8 11 2 8q0 12 10 12 10 0 10-12l-6 3',
  basket: 'M2 10h20l-3 10H5ZM6 10l4-6m8 6-4-6M9 14v2m6-2v2',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
}
export function Icon({ name }: { name: keyof typeof strokes }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'pause' ? 3.6 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={strokes[name]} />
      {name === 'lotus' && (
        <>
          <path d="M12 18Q7 12 12 6Q17 12 12 18" fill="#ed7c84" stroke="none" />
          <circle cx="12" cy="17" r="2.3" fill="#edb24d" stroke="none" />
        </>
      )}
      {name === 'shop' && <path d="M6 5H18L19 8H5Z" stroke="none" fill="#e8807c" />}
      {name === 'cup' && <path d="M6 11H14Q12 18 8 16Z" stroke="none" fill="#6fb9aa" />}
      {name === 'book' && <path d="M16 5v7l2-2 2 2V5" stroke="none" fill="#dc7276" />}
      {name === 'basket' && <path d="M5 12H19" stroke="#edb24d" />}
    </svg>
  )
}
