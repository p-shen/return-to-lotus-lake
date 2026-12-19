import { wardrobe } from './characters/assets'
import { FlavorPicker } from './FlavorPicker'
import { flavorFor, flavors, type Flavor } from './flavors'
import { ArtPicker } from './ArtPicker'
import { isDefaultDetail, modelChoice, styles, type Detail } from './models'
import type { Gallery } from './gallery'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  readResolution,
  resolutionName,
  resolutions,
  type Reading,
  type Resolution,
} from './resolution'
import { locals } from './plan'
import { square } from './scene'
import './square.css'

export function Square() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef<ReturnType<typeof square> | null>(null)
  const [near, spot] = useState(-1),
    [visiting, talk] = useState(-1),
    [pitch, angle] = useState(49)
  const [resolution, setResolution] = useState(() =>
    readResolution(new URLSearchParams(location.search).get('res')),
  )
  const [reading, report] = useState<Reading>({ width: 0, height: 0, fps: null })
  const [detail, setDetail] = useState(() => modelChoice(new URLSearchParams(location.search)))
  const [flavor, setFlavor] = useState(() =>
    flavorFor(new URLSearchParams(location.search).get('flavor')),
  )
  const [studies, showStudies] = useState(false)
  function walk(value: Flavor) {
    if (value !== flavor) {
      game.current?.setFlavor(value)
      setFlavor(value)
      const url = new URL(location.href)
      url.searchParams.set('flavor', value.id)
      history.replaceState(history.state, '', url)
    }
    showStudies(false)
  }
  const [gallery, showGallery] = useState<Gallery>()
  const [comparing, compare] = useState(false)
  const sheet = useRef<HTMLDialogElement>(null)
  const [sizes, setSizes] = useState<string[]>([])
  const [failed, fail] = useState(false)
  const [met, remember] = useState<number[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  // Bind the camera keys before showing the first interactive frame.
  useLayoutEffect(() => {
    if (!canvas.current?.getContext('webgl2', { antialias: true })) {
      fail(true)
      return
    }
    const view = square(canvas.current, spot, angle, talk, resolution, detail, report)
    game.current = view
    const url = new URL(location.href)
    if (url.searchParams.has('flavors')) {
      showStudies(true)
      url.searchParams.delete('flavors')
      history.replaceState(history.state, '', url)
    } else if (url.searchParams.has('models')) {
      showGallery(view.gallery())
      url.searchParams.delete('models')
      history.replaceState(history.state, '', url)
    } else if (url.searchParams.has('compare')) {
      compare(true)
      url.searchParams.delete('compare')
      history.replaceState(history.state, '', url)
    }
    return () => view.dispose()
  }, [])
  function changeArt(value: Detail) {
    game.current?.setDetail(value)
    setDetail(value)
    const url = new URL(location.href)
    url.searchParams.delete('detail')
    url.searchParams.delete('tree')
    url.searchParams.delete('house')
    if (value.tree === value.house) url.searchParams.set('detail', value.tree.toLowerCase())
    else {
      url.searchParams.set('tree', value.tree.toLowerCase())
      url.searchParams.set('house', value.house.toLowerCase())
    }
    history.replaceState(history.state, '', url)
  }
  function choose(value: Resolution) {
    const url = new URL(location.href)
    if (value) url.searchParams.set('res', String(value))
    else url.searchParams.delete('res')
    history.replaceState(history.state, '', url)
    setResolution(value)
    game.current?.setResolution(value)
    compare(false)
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (studies || visiting >= 0 || gallery || e.repeat || e.altKey || e.ctrlKey || e.metaKey)
        return
      if (!comparing && e.key.toLowerCase() === 'f') return showStudies(true)
      if (!comparing && (e.key === '[' || e.key === ']'))
        return walk(
          flavors[
            (flavors.findIndex((f) => f.id === flavor.id) +
              (e.key === ']' ? 1 : -1) +
              flavors.length) %
              flavors.length
          ],
        )
      if (e.key.toLowerCase() === 'l' && !comparing) {
        const next = styles[(styles.indexOf(detail.tree) + 1) % styles.length]
        changeArt({ tree: next, house: next })
        return
      }
      if (!/^\d$/.test(e.key)) return
      const next = resolutions[Number(e.key)]
      if (next !== undefined) choose(next)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [visiting, detail, gallery, comparing, studies, flavor])
  useEffect(() => {
    game.current?.pause(visiting >= 0 || comparing || !!gallery || studies)
    if (visiting >= 0) dialog.current?.showModal()
    else dialog.current?.close()
  }, [visiting, comparing, gallery, studies])
  useEffect(() => {
    if (!comparing) {
      sheet.current?.close()
      return
    }
    const modal = sheet.current!
    modal.showModal()
    function capture() {
      const tiles = modal.querySelectorAll('canvas')
      game.current?.compare(tiles)
      setSizes(Array.from(tiles, (t) => t.dataset.size ?? ''))
    }
    capture()
    let timer = 0
    const resize = () => {
      clearTimeout(timer)
      timer = window.setTimeout(capture, 180)
    }
    window.addEventListener('resize', resize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', resize)
    }
  }, [comparing])
  const guest = locals[visiting]
  if (failed)
    return (
      <div className="square-error">
        This camera needs WebGL 2. <a href="/?town&view=flat">Visit the 2D town</a>
      </div>
    )
  return (
    <div className="square">
      <canvas ref={canvas} aria-label="Camphor Square in 3D" />
      <div className="square-name">
        <img src="/lotus.svg" alt="" />
        <div>
          <small>LOTUS LAKE</small>
          <strong>Camphor Square</strong>
        </div>
      </div>
      <a
        className="square-exit cast-exit"
        href={'/?view=characters' + (wardrobe ? '&cast=' + wardrobe.id : '')}
      >
        Characters ↗
      </a>
      {studies && <FlavorPicker initial={flavor} walk={walk} done={() => showStudies(false)} />}
      <nav aria-label="Camera controls">
        <button
          className="study-open"
          aria-label="Compare art directions"
          aria-haspopup="dialog"
          title="Art directions (F) · [ ] to cycle"
          onClick={() => showStudies(true)}
        >
          <svg viewBox="0 0 24 24">
            <path d="M12 3a9 9 0 1 0 0 18c3 0-1-5 3-5h2c6 0 5-13-5-13Z" />
            <circle cx="7" cy="12" r="1" />
            <circle cx="11" cy="8" r="1" />
            <circle cx="16" cy="10" r="1" />
          </svg>
          <span>{flavor.name}</span>
        </button>
        <button
          className="square-art"
          aria-label="Compare art detail"
          aria-haspopup="dialog"
          title="Compare model detail (L to cycle)"
          onClick={() => showGallery(game.current?.gallery())}
        >
          <svg viewBox="0 0 24 24">
            <path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5M3 17l9-5 9 5" />
          </svg>
          <span>
            Art detail
            <small>
              {isDefaultDetail(detail)
                ? 'Default'
                : detail.tree === detail.house
                  ? detail.tree
                  : 'Mixed'}
            </small>
          </span>
        </button>
        <button
          className="square-quality"
          aria-label="Compare resolutions"
          aria-haspopup="dialog"
          title="Compare render resolutions (0–6)"
          onClick={() => compare(true)}
        >
          <svg viewBox="0 0 24 24">
            <rect x="2" y="4" width="20" height="13" rx="2" />
            <path d="M8 21h8m-4-4v4" />
          </svg>
          <span>
            {resolutionName(resolution)}
            <small>
              {reading.width} × {reading.height}
            </small>
          </span>
          <span className="square-rate">{reading.fps ?? '–'} FPS</span>
        </button>
        <button title="Change camera angle (C)" onClick={() => game.current?.tilt()}>
          <svg viewBox="0 0 24 24">
            <path d="M3 19h18M4 18 17 4M13 18a9 9 0 0 0-3-6" />
          </svg>
          {pitch}°
        </button>
        <button
          aria-label="Rotate camera"
          title="Rotate camera (R)"
          onClick={() => game.current?.rotate()}
        >
          <svg viewBox="0 0 24 24">
            <path d="M19 9c-1.4-4-7.5-6-12-3A8 8 0 1 0 20 15M19 3v6h-6" />
          </svg>
        </button>
        <button
          onClick={() => game.current?.reset()}
          title="Return to the center of the square"
          aria-label="Recenter"
        >
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="7" />
            <circle cx="12" cy="12" r="1" />
            <path d="M12 2v5m0 10v5M2 12h5m10 0h5" />
          </svg>
        </button>
      </nav>
      {near >= 0 ? (
        <button className="square-talk" onClick={() => talk(near)}>
          <kbd>E</kbd> Talk to {locals[near].name}
        </button>
      ) : (
        <div className="square-help">
          <span>
            <kbd>WASD</kbd> or tap to walk
          </span>
          <span>
            <kbd>C</kbd> Tilt
          </span>
          <span>
            <kbd>R</kbd> Rotate
          </span>
          <span>Scroll to zoom</span>
        </div>
      )}
      <a className="square-exit" href="/?town&view=flat">
        2D town ↗
      </a>
      <dialog
        className="square-compare"
        aria-labelledby="resolution-title"
        ref={sheet}
        onCancel={() => compare(false)}
      >
        <div className="compare-heading">
          <div>
            <small>CAMPHOR SQUARE</small>
            <strong id="resolution-title">Render resolution</strong>
          </div>
          <button aria-label="Close comparison" className="soft" onClick={() => compare(false)}>
            ×
          </button>
        </div>
        <p>The same moment at six resolutions. Pick a close-up to try it.</p>
        <div className="compare-tiles">
          {resolutions.slice(1).map((value, i) => (
            <button
              key={value}
              aria-pressed={value === resolution}
              aria-label={'Play at ' + resolutionName(value)}
              onClick={() => choose(value)}
            >
              <canvas width={600} height={300} aria-hidden="true" />
              <span>
                <kbd>{i + 1}</kbd>
                {resolutionName(value)}
                <small>{sizes[i]}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="compare-footer">
          <button className="soft" aria-pressed={resolution === 0} onClick={() => choose(0)}>
            <kbd>0</kbd> Auto
          </button>
          <span>Use 0–6 to switch while walking.</span>
        </div>
      </dialog>
      {gallery && (
        <ArtPicker
          gallery={gallery}
          detail={detail}
          choose={changeArt}
          done={() => showGallery(undefined)}
        />
      )}
      <dialog ref={dialog} onCancel={() => talk(-1)}>
        {guest && (
          <>
            <strong>{guest.name}</strong>
            <p>{met.includes(visiting) ? guest.result : guest.line}</p>
            {!met.includes(visiting) && (
              <button onClick={() => remember([...met, visiting])}>{guest.choice}</button>
            )}
            <button className="soft" onClick={() => talk(-1)}>
              Keep walking
            </button>
          </>
        )}
      </dialog>
    </div>
  )
}
