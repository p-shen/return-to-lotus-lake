import { shopNotice } from '../game/notices'
import { anyWork } from '../sim/processing'
import { dateLabel } from '../sim/calendar'
import { inTown } from '../sim/map'
import { useGameFocus } from '../game/focus'
import { invitation } from './Family'
import { useEffect } from 'react'
import { preload } from 'react-dom'
import { available } from '../sim/demand'
import { act, inspect, mode, panel, useHud } from '../game/session'
import { nearby } from '../sim/world'
import { time, night, crossingMinutes, lastCrossing, countLabel } from '../content'
import { SaveMenu } from './SaveMenu'
import { Chapter } from './Chapter'
import { Icon } from './Icons'
import { Jobs, TicketCard, Wait } from './Cafe'

export function App() {
  useEffect(() => {
    let disposed = false
    let stop: (() => void) | undefined
    void import('../view')
      .then(({ start }) => {
        if (!disposed) stop = start()
      })
      .catch(() => {
        if (!disposed) useHud.setState({ failed: true })
      })
    return () => {
      disposed = true
      stop?.()
    }
  }, [])
  const hud = useHud()
  useGameFocus(hud)
  const { world: w, ready, mode: state, unsaved } = hud
  const place = nearby(w)
  if (!w.town && place?.id === 'bench') preload('/art/lotus.webp', { as: 'image' })
  if (
    (w.panel === 'home' && invitation(w)) ||
    ['supper', 'stool', 'meal', 'linger'].includes(w.panel)
  ) {
    preload('/art/supper.webp', { as: 'image' })
  }
  const active = ready && state === 'live'
  const service = !!w.service
  const notice = shopNotice(w)
  const ticket = w.tickets[0]
  const owned = w.tickets.find((t) => t.actor === 'player')
  const atCounter = place?.id === 'counter'
  return (
    <div className="game">
      <div id="world" className="absolute inset-0" />
      {hud.failed ? (
        <div className="loading" role="alert">
          <div className="sheet">
            <h2>The courtyard couldn’t load</h2>
            <p>Check your connection and try again. Retrying keeps your local save.</p>
            <button onClick={() => location.reload()}>Retry</button>
          </div>
        </div>
      ) : (
        (!ready || state === 'loading') && <div className="loading">Opening the courtyard…</div>
      )}
      <header>
        <div className="hud date">
          <Icon name={w.tick >= 720 * 30 ? 'moon' : 'sun'} />
          <div>
            <span>{dateLabel(w)}</span>
            <time>{time(w.tick)}</time>
          </div>
        </div>
        <div className="tools">
          <div className="hud cash">
            <Icon name="coin" />
            {w.cash}
          </div>
          {unsaved && <strong>Unsaved</strong>}
          {active && !w.panel && (
            <button
              className="hud guide-link"
              aria-label="Guide & map"
              title="Guide & map · G"
              onClick={() => panel('guide')}
            >
              <kbd>G</kbd> Map
            </button>
          )}
          {active && (
            <button
              className="hud"
              aria-label="Pause"
              title="Pause & save · Esc"
              onClick={() => mode('pause')}
            >
              <Icon name="pause" />
            </button>
          )}
        </div>
      </header>
      {active && !w.panel && (
        <>
          <div className="activity">
            {service && (
              <div className="hud">
                {w.shift && owned
                  ? 'Your ticket · ' +
                    owned.guest +
                    (atCounter ? ' · Finish at the counter' : ' · Return to the counter')
                  : w.shift
                    ? 'Covered · ' +
                      countLabel(
                        available(w, 'tuanzi') +
                          available(w, w.plan.bun) +
                          available(w, w.plan.special),
                        w.plan.special === 'pearJar' ? 'item' : 'portion',
                      ) +
                      ' free · ' +
                      w.service!.sold +
                      ' paid · until ' +
                      time(w.shift.until)
                    : (ticket && !atCounter
                        ? 'Waiting at counter · '
                        : w.plan.coverage === 'hour'
                          ? 'Your turn · '
                          : '') +
                      'Open until ' +
                      time(w.service!.until)}
              </div>
            )}
            {notice && (
              <p className="hint" role="status">
                {notice}
              </p>
            )}
            {anyWork(w) && (
              <div className="hud">
                <Jobs w={w} />
              </div>
            )}
            {!anyWork(w) && !service && w.message && w.tick < hud.messageUntil && (
              <p className="hint">{w.message}</p>
            )}
            {w.tick === night && <div className="hud">Nightfall · Return home to rest</div>}
          </div>
          <footer>
            <div className="travel-tools">
              {w.town && (
                <button
                  className="hud"
                  disabled={w.tick > lastCrossing}
                  onClick={() => act({ type: 'cross' })}
                >
                  {w.tick > lastCrossing ? (
                    'Lane closed for tonight'
                  ) : (
                    <>
                      <kbd>M</kbd>
                      {inTown(w) ? 'Back to courtyard' : 'Canal lane'} · {crossingMinutes} min
                    </>
                  )}
                </button>
              )}
              <button className="hud" onClick={() => panel('journal')}>
                <Icon name="book" />
                Ledger
              </button>
            </div>
            <div className="center">
              {ticket && atCounter && ticket.actor !== 'helper' ? (
                <TicketCard w={w} />
              ) : (
                <>
                  {place && (
                    <button onClick={inspect}>
                      <kbd>E</kbd>
                      {place.name}
                    </button>
                  )}
                  <Wait w={w} />
                </>
              )}
              {!service && !anyWork(w) && w.day === 1 && (
                <small>WASD or arrows to walk · E to visit · Esc to pause</small>
              )}
            </div>
            <button
              className={invitation(w) ? 'hud invitation' : 'hud'}
              onClick={() => panel('home')}
            >
              <Icon name="home" />
              Home
              {invitation(w) && (
                <span className="supper-note" aria-hidden>
                  Family supper
                </span>
              )}
            </button>
          </footer>
        </>
      )}
      {active && w.panel && <Chapter w={w} />}
      <SaveMenu />
    </div>
  )
}
