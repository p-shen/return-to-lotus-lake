import { time, countLabel } from '../content'
import { Preferences } from './Preferences'
import { newGame } from '../sim/world'
import {
  backup,
  cancelRestore,
  checkpoint,
  download,
  hasOriginal,
  mode,
  playWithoutStorage,
  preview,
  readImport,
  restore,
  useHud,
  previewName,
  previewStart,
} from '../game/session'

export function SaveMenu() {
  const { mode: state, pending, status, unsaved } = useHud()
  if (state === 'live' || state === 'loading') return null
  const exportButton = (
    <>
      <button onClick={() => download()}>
        {!unsaved && hasOriginal() ? 'Export original file' : 'Export save'}
      </button>
      {unsaved && hasOriginal() && (
        <button className="soft" onClick={() => download(true)}>
          Export original file
        </button>
      )}
    </>
  )
  const recoverButtons = (
    <>
      <button onClick={backup}>Previous save</button>
      {previewName ? (
        <button onClick={async () => preview(await previewStart())}>
          Restart {previewName.toLowerCase()} preview
        </button>
      ) : (
        <button onClick={() => preview(newGame())}>New game</button>
      )}
      <label>
        Import save
        <input
          type="file"
          accept=".json"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) void readImport(f)
          }}
        />
      </label>
    </>
  )
  return (
    <div className="shade">
      <article role="dialog" aria-label="Save book" className="sheet">
        {state === 'resume' && (
          <>
            <h2>Welcome back</h2>
            <p>Time has stood still while you were away.</p>
            <button onClick={() => mode('live')}>Continue</button>
            <button onClick={() => mode('pause')}>Save book</button>
          </>
        )}
        {state === 'pause' && (
          <>
            <h2>Paused</h2>
            {previewName && <p>{previewName} preview · Uses a separate save.</p>}
            <button onClick={() => mode('live')}>Resume</button>
            {!unsaved && <button onClick={() => void checkpoint(true)}>Save now</button>}
            {exportButton}
            <Preferences />
            {!unsaved && <>{recoverButtons}</>}
          </>
        )}
        {state === 'restore' && pending && (
          <>
            <h2>Replace this game?</h2>
            <p className="notice">
              Day {pending.day} · {time(pending.tick)} · {countLabel(pending.cash, 'coin')} ·{' '}
              {countLabel(pending.successful, 'completed service')} with sales
            </p>
            <p>
              Your current session will be replaced. Export a copy first if you want to keep it.
            </p>
            {exportButton}
            <button onClick={restore}>Restore this save</button>
            <button onClick={cancelRestore}>Cancel</button>
          </>
        )}
        {state === 'conflict' && (
          <>
            <h2>Save changed in another tab</h2>
            <p>This session is paused. Export it or load the latest save.</p>
            {exportButton}
            <button onClick={() => location.reload()}>Load latest save</button>
          </>
        )}
        {state === 'blocked' && (
          <>
            <h2>This save needs attention</h2>
            <p>
              The save is damaged or comes from another game version. The original is still on this
              device.
            </p>
            {exportButton}
            {recoverButtons}
          </>
        )}
        {state === 'error' && (
          <>
            <h2>Save unavailable</h2>
            {exportButton}
            <button onClick={playWithoutStorage}>Continue without saving</button>
            <button onClick={() => location.reload()}>Reload</button>
          </>
        )}
        <p role="status">{status}</p>
      </article>
    </div>
  )
}
