import { chatWith, mode, visitSite } from '../game/session'
import { village } from '../sim/map'
import type { World } from '../sim/model'
import { closestNeighbor, type StreetPerson } from '../sim/townLife'
export function TalkButton({ w }: { w: World }) {
  if (w.town?.room) return null
  const p = closestNeighbor(w)
  if (!p) return null
  return (
    <button className="hud" onClick={() => chatWith(p.name)}>
      <kbd>F</kbd>Talk to {p.name}
    </button>
  )
}
export function StreetHello({ guest }: { guest: StreetPerson }) {
  const site = village.find((s) => s.id === guest.id)!
  return (
    <div className="shade">
      <article role="dialog" aria-label={'Talking to ' + guest.name} className="sheet">
        <p className="kicker">
          {guest.moving ? 'Walking to ' : ''}
          {site.name}
        </p>
        <h2>{guest.name}</h2>
        <p>{guest.activity}</p>
        <blockquote>“{guest.line}”</blockquote>
        <button onClick={() => mode('live')}>See you later</button>
        <button
          className="soft"
          onClick={() => {
            mode('live')
            visitSite(guest.id)
          }}
        >
          {guest.moving ? 'Follow to ' : 'Visit '}
          {site.name}
        </button>
      </article>
    </div>
  )
}
