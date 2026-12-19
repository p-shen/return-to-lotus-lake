import { equipped, outfitKey } from './assets'
import { useEffect, useRef, useState } from 'react'
import { ranked, ballots } from './ballots'
import { findDesign, type Design } from './designs'
import { turntable } from './turntable'
import './cast.css'

const storageKey = 'lotus-lake:modern-wardrobe'
function saved() {
  try {
    return findDesign(localStorage.getItem(storageKey))
  } catch {
    return undefined
  }
}
const photo = (d: Design, town: boolean) => '/characters/' + d.id + (town ? '-town' : '') + '.webp'
function angleButton(town: boolean, set: (v: boolean) => void) {
  return (
    <div className="cast-switch" role="group" aria-label="Viewpoint">
      <button aria-pressed={!town} onClick={() => set(false)}>
        Portrait
      </button>
      <button aria-pressed={town} onClick={() => set(true)}>
        Town · 49°
      </button>
    </div>
  )
}
export function CastRoom() {
  const param = new URLSearchParams(location.search)
  const [active, select] = useState(() => findDesign(param.get('cast')))
  const [favorite, pick] = useState(saved)
  const [worn, equip] = useState(equipped)
  const [storageError, warn] = useState(false)
  function applyWardrobe(d: Design) {
    try {
      if (worn?.id === d.id) localStorage.removeItem(outfitKey)
      else localStorage.setItem(outfitKey, d.id)
      equip(equipped())
      warn(false)
    } catch {
      warn(true)
    }
  }
  const [temporary, temp] = useState(false)
  const [town, wide] = useState(param.has('wide'))
  const [all, expand] = useState(
    () => param.has('all') || (!!active && ranked.findIndex((d) => d.id === active.id) > 2),
  )
  const [walking, walk] = useState(false)
  const [failed, fail] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef<ReturnType<typeof turntable> | null>(null)
  const visible = all ? ranked : ranked.slice(0, 3)
  function show(d?: Design) {
    select(d)
    const url = new URL(location.href)
    if (d) url.searchParams.set('cast', d.id)
    else url.searchParams.delete('cast')
    history.replaceState(null, '', url)
  }
  function favoriteButton(d: Design) {
    const picked = favorite?.id === d.id
    return (
      <button
        className="cast-heart"
        aria-label={'Favorite ' + d.name}
        title={picked ? 'Remove favorite' : 'Save as favorite in this browser'}
        aria-pressed={picked}
        onClick={() => {
          pick(picked ? undefined : d)
          try {
            if (picked) localStorage.removeItem(storageKey)
            else localStorage.setItem(storageKey, d.id)
          } catch {
            temp(true)
          }
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21 3.6 12.6C-2 6.2 6.1-.7 12 5.6 17.9-.7 26 6.2 20.4 12.6Z" />
        </svg>
      </button>
    )
  }
  useEffect(() => {
    if (!active) {
      dialog.current?.close()
      return
    }
    dialog.current!.showModal()
    if (failed) return
    if (!canvas.current?.getContext('webgl2', { antialias: true })) {
      fail(true)
      return
    }
    live.current = turntable(canvas.current)
    return () => {
      live.current?.dispose()
      live.current = null
    }
  }, [!!active, failed])
  useEffect(() => {
    if (active) live.current?.set(active, town)
  }, [active, town])
  useEffect(() => {
    live.current?.walk(walking)
  }, [walking, !!active])
  const index = visible.findIndex((d) => d.id === active?.id)
  function next(step: number) {
    show(visible[(index + step + visible.length) % visible.length])
  }
  return (
    <div className="cast-room">
      <div className="cast-inner">
        <div className="cast-bar">
          <a href="/?view=3d">
            <img src="/lotus.svg" alt="" />
            Lotus Lake
          </a>
          <a href="/?view=3d&flavors">Environment studies ↗</a>
        </div>
        <div className="cast-heading">
          <div>
            <small>Lotus Porcelain &nbsp; / &nbsp; Modern wardrobe</small>
            <h1>{all ? 'Ten everyday looks' : 'The reviewers’ top three'}</h1>
            <p>
              Grandma, her grandson and the café assistant wear{' '}
              <button
                className="cast-pick"
                onClick={() => show(ranked.find((d) => d.id === 'counter'))}
              >
                First Shift
              </button>{' '}
              at work and{' '}
              <button
                className="cast-pick"
                onClick={() => {
                  expand(true)
                  show(ranked.find((d) => d.id === 'linen'))
                }}
              >
                Linen & Tea
              </button>{' '}
              around town.
            </p>
          </div>
          {angleButton(town, wide)}
        </div>
        <div className="cast-cards">
          {visible.map((d, i) => (
            <article key={d.id}>
              <button
                className="cast-image"
                aria-label={'Inspect ' + d.name}
                onClick={() => show(d)}
              >
                <img src={photo(d, town)} alt={d.name + ' trio'} />
                <span>{String(i + 1).padStart(2, '0')}</span>
              </button>
              <section>
                <div className="cast-title">
                  <h2>{d.name}</h2>
                  {favoriteButton(d)}
                </div>
                <p>{d.note}</p>
                <div className="cast-row">
                  <button onClick={() => show(d)}>Inspect in 3D</button>
                  <b>{d.score} / 30</b>
                </div>
              </section>
            </article>
          ))}
        </div>
        <div className="cast-foot">
          <button className="soft" onClick={() => expand(!all)}>
            {all ? 'Show top three' : 'See all 10 looks'}
          </button>
          <p role="status">
            {favorite
              ? favorite.name +
                ' is your favorite ' +
                (temporary ? 'for this visit.' : 'in this browser.')
              : 'Choose a heart to keep a favorite.'}{' '}
            {worn
              ? 'Wearing ' + worn.name + ' everywhere in this browser.'
              : 'The game changes clothes automatically.'}
            {worn && (
              <button className="cast-pick" onClick={() => applyWardrobe(worn)}>
                Use automatic outfits
              </button>
            )}
          </p>
        </div>
        <details>
          <summary>How the reviewers voted</summary>
          <p>
            Each reviewer ranked the ten studies independently from both views. First place earned
            ten points, second nine, down to one point for tenth. The play ranking breaks ties.
            After Hours and Linen & Tea each earned 23 points.
          </p>
          <table>
            <thead>
              <tr>
                <th>Wardrobe</th>
                {Object.keys(ballots).map((x) => (
                  <th key={x}>{x}</th>
                ))}
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((d) => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  {d.ranks.map((r, i) => (
                    <td key={i}>{r}</td>
                  ))}
                  <td>{d.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
      <dialog
        ref={dialog}
        aria-label="Character viewer"
        onCancel={(e) => {
          e.preventDefault()
          show()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') next(1)
          if (e.key === 'ArrowLeft') next(-1)
        }}
      >
        {active && (
          <>
            <div className="cast-bar">
              <div className="cast-title">
                <h2>{active.name}</h2>
                {favoriteButton(active)}
              </div>
              <button className="soft" aria-label="Close viewer" onClick={() => show()}>
                ✕
              </button>
            </div>
            {failed ? (
              <img src={photo(active, town)} alt={active.name} />
            ) : (
              <canvas ref={canvas} aria-label={active.name + ' 3D cast'} />
            )}
            <div className="cast-tools">
              {angleButton(town, wide)}
              {!failed && (
                <>
                  <button onClick={() => live.current?.rotate(Math.PI / 2)}>Turn 90°</button>
                  <button onClick={() => live.current?.rotate(0)}>Front</button>
                  <button aria-pressed={walking} onClick={() => walk(!walking)}>
                    {walking ? 'Pause' : 'Walk'}
                  </button>
                </>
              )}
            </div>
            <div className="cast-tools cast-apply">
              <button onClick={() => applyWardrobe(active)} aria-pressed={worn?.id === active.id}>
                {worn?.id === active.id ? 'Use automatic outfits' : 'Wear everywhere'}
              </button>
              <a className="cast-play" href={'/?town&wardrobe=' + active.id}>
                Try in town ↗
              </a>
              <a className="cast-play" href={'/?wardrobe=' + active.id}>
                Play story ↗
              </a>
              {storageError && (
                <p role="status">Storage is unavailable. Use either link to play in this outfit.</p>
              )}
            </div>
            <div className="cast-bar">
              <button className="soft" onClick={() => next(-1)}>
                ← Prev
              </button>
              <p>
                {failed
                  ? 'Still previews · WebGL 2 unavailable'
                  : 'Drag to turn · ' + (index + 1) + ' of ' + visible.length}
              </p>
              <button className="soft" onClick={() => next(1)}>
                Next →
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}
