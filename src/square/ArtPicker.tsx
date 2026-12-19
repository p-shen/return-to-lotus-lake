import { useEffect, useRef } from 'react'
import type { Gallery } from './gallery'
import { defaultDetail, isDefaultDetail, styles, kinds, type Detail } from './models'

export function ArtPicker({
  gallery,
  detail,
  choose,
  done,
}: {
  gallery: Gallery
  detail: Detail
  choose: (d: Detail) => void
  done: () => void
}) {
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    modal.current?.showModal()
  }, [])
  return (
    <dialog
      className="square-compare model-picker"
      ref={modal}
      onCancel={done}
      aria-labelledby="art-title"
    >
      <div className="compare-heading">
        <div>
          <small>CAMPHOR SQUARE</small>
          <strong id="art-title">Art detail</strong>
        </div>
        <button className="soft" onClick={done} aria-label="Close art comparison">
          ×
        </button>
      </div>
      <p>
        Pick a column title for both models, or mix a tree and a tea house. Counts are triangles per
        model.
      </p>
      <div className="model-grid">
        {styles.map((style) => (
          <section key={style}>
            <button
              className="model-title"
              aria-pressed={detail.tree === style && detail.house === style}
              aria-label={style + ' for both'}
              onClick={() => choose({ tree: style, house: style })}
            >
              {style}
            </button>
            {kinds.map((kind) => {
              const name = kind === 'tree' ? 'Camphor' : 'Tea house'
              const shot = gallery[style][kind]
              return (
                <button
                  key={kind}
                  className="model-shot"
                  aria-label={style + ' ' + name}
                  aria-pressed={detail[kind] === style}
                  onClick={() => choose({ ...detail, [kind]: style })}
                >
                  <img src={shot.image} alt="" width="680" height="500" />
                  <span>
                    {name}
                    <b>△ {shot.count.toLocaleString('en-US')}</b>
                  </span>
                </button>
              )
            })}
          </section>
        ))}
      </div>
      <div className="compare-footer">
        <span>
          <kbd>L</kbd> Cycle styles while walking
        </span>
        <button
          className="soft"
          aria-pressed={isDefaultDetail(detail)}
          onClick={() => choose(defaultDetail)}
        >
          Default
        </button>
        <button onClick={done}>Walk the square</button>
      </div>
    </dialog>
  )
}
