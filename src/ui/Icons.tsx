const strokes = {
  pause: 'M8 5v14M16 5v14',
  book: 'M12 7C9 5 6 4 2 5v14c4-1 7 0 10 2 3-2 6-3 10-2V5c-4-1-7 0-10 2v14',
  home: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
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
    </svg>
  )
}
