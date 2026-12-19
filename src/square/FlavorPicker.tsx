import { useEffect, useRef, useState } from 'react'
import { defaultFlavor, flavors, recommended, type Flavor } from './flavors'
import './studies.css'

// Anonymous ballot numbers correspond to the original study order.
// Ten points for first through one for last, with readability breaking ties.
const ballots = [
  [3, 1, 5, 7, 6, 9, 10, 8, 2, 4],
  [1, 3, 7, 6, 9, 8, 5, 10, 4, 2],
  [7, 4, 1, 9, 3, 2, 5, 6, 8, 10],
]
const ranked = flavors
  .map((f, i) => {
    const ranks = ballots.map((row) => row.indexOf(i + 1) + 1)
    return { f, ranks, score: ranks.reduce((sum, place) => sum + 11 - place, 0) }
  })
  .sort(
    (a, b) =>
      Number(b.f.id === defaultFlavor) - Number(a.f.id === defaultFlavor) ||
      b.score - a.score ||
      a.ranks[1] - b.ranks[1],
  )

export function FlavorPicker({
  initial,
  walk,
  done,
}: {
  initial: Flavor
  walk: (f: Flavor) => void
  done: () => void
}) {
  const modal = useRef<HTMLDialogElement>(null)
  const [active, choose] = useState(initial)
  const { score, ranks } = ranked.find((r) => r.f === active)!
  const won = active.id === recommended
  const current = active.id === defaultFlavor
  useEffect(() => {
    modal.current?.showModal()
  }, [])
  return (
    <dialog ref={modal} className="studies" aria-labelledby="study-name" onCancel={done}>
      <div className="study-hero">
        <img
          className="study-scene"
          src={'/studies/' + active.id + '.webp'}
          alt={active.name + ' in Camphor Square'}
        />
        <section aria-live="polite">
          <small>
            {current
              ? 'CURRENT DESIGN'
              : (won ? 'REVIEWERS’ PICK' : 'CAMPHOR SQUARE') + ' · ' + score + '/30'}
          </small>
          <h2 id="study-name">{active.name}</h2>
          <p>{active.note}.</p>
          {won && (
            <p className="study-reason">
              The blue roofs stand clear of the trees. Follow the striped cloth to the fruit seller.
            </p>
          )}
          {current ? (
            <p className="study-reason">
              The roof follows Lantern Court’s curve, with a single gold line along the ridge.
              Look for lotus petals in the paving below.
            </p>
          ) : (
            <div className="study-score">
              {['Art', 'Clarity', 'Story'].map((label, i) => (
                <span key={label}>
                  {label} <b>#{ranks[i]}</b>
                </span>
              ))}
            </div>
          )}
          <div className="study-actions">
            <button onClick={() => walk(active)}>Walk the square</button>
            <a href={'/?view=game&town&flavor=' + active.id}>Explore town ↗</a>
            <a href={'/?view=game&flavor=' + active.id}>Play story ↗</a>
          </div>
        </section>
        <button aria-label="Close art directions" className="study-close" onClick={done}>
          ×
        </button>
      </div>
      <div className="study-heading">
        <b>Ten art directions</b>
        <span>Original review scores · 30 points possible</span>
      </div>
      <div className="study-grid">
        {ranked.map(({ f, score }) => (
          <button
            key={f.id}
            aria-pressed={active === f}
            onClick={() => {
              choose(f)
              modal.current?.scrollTo({ top: 0 })
            }}
          >
            <img src={'/studies/' + f.id + '.webp'} alt="" />
            <span>
              {f.name}
              <b>{f.id === defaultFlavor ? 'Default' : score}</b>
            </span>
          </button>
        ))}
      </div>
    </dialog>
  )
}
