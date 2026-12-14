import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { start } from './view'
import { inspect, panel, mode, useHud } from './game/session'
import { nearby } from './sim/world'
import { SaveMenu } from './ui/SaveMenu'
import '../style.css'

const two = (n: number) => String(n).padStart(2, '0')
function App() {
  useEffect(start, [])
  const { world, ready, mode: state, unsaved } = useHud()
  const minute = 360 + Math.floor(world.tick / 30)
  const place = nearby(world)
  return (
    <div className="w-full max-w-6xl">
      <header className="flex justify-between items-center pb-4">
        <h1>Return to Lotus Lake</h1>
        <div className="flex items-center gap-4">
          <span>{unsaved ? 'Unsaved · ' : ''}Late summer · Day 1</span>
          <time className="tabular-nums">
            {two(Math.floor(minute / 60))}:{two(minute % 60)}
          </time>
          {state === 'live' && ready && <button onClick={() => mode('pause')}>Pause</button>}
        </div>
      </header>
      <section className="relative aspect-video rounded-xl overflow-hidden shadow-lg">
        <div id="world" className="absolute inset-0" />
        {(!ready || state === 'loading') && (
          <p className="absolute inset-0 grid place-items-center bg-amber-50">
            Opening the courtyard…
          </p>
        )}
        {ready &&
          state === 'live' &&
          (world.panel ? (
            <article
              role="dialog"
              className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-amber-50 rounded-xl p-5 shadow-lg w-2/3"
            >
              <h2>{place?.name}</h2>
              <p className="mb-3">{place?.text}</p>
              <button onClick={() => panel('')}>Back to courtyard</button>
            </article>
          ) : (
            place && (
              <button className="absolute bottom-5 left-1/2 -translate-x-1/2" onClick={inspect}>
                E · {place.name}
              </button>
            )
          ))}
        <SaveMenu />
      </section>
      <footer className="flex justify-between pt-4">
        <span>Grandma’s courtyard</span>
        <span>WASD or arrows to walk　 E to inspect　 Esc to pause</span>
      </footer>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
