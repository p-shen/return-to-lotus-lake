import { useState } from 'react'
import { act, useHud, walkInside } from '../game/session'
import { lookAt, roomHost } from '../sim/roomDetails'
import { entrance, planFor, fixtureDistance, type Room } from '../sim/rooms'
import { hours, shopOpen, scheduledResident } from '../sim/townLife'
import { characterArt, outfit } from '../square/characters/assets'
import { village } from '../sim/map'
import { roomPlan } from '../square/architecture/plan'
import type { World } from '../sim/model'
import { Icon } from './Icons'
import './town.css'

export function Door({ w, prompt = false }: { w: World; prompt?: boolean }) {
  const site = entrance(w)
  if (!site) return null
  const room = w.town?.room
  const open = shopOpen(w, site)
  if (prompt) {
    if (w.panel !== site) return null
    if (room) {
      const name = roomHost(w, site)
      const voice = scheduledResident(w, name)
      return voice ? (
        <div className="room-greeting">
          <strong>{voice.name}</strong> “{voice.line}”
        </div>
      ) : null
    }
    return (
      <div className="threshold">
        <div>
          <small>
            {roomPlan(site).cutaway ? 'Open workshop' : 'Interior'} · {hours(site)}
          </small>
          <strong>{village.find((s) => s.id === site)?.name}</strong>
        </div>
        <button disabled={!open} onClick={() => act({ type: 'enterRoom' })}>
          <Icon name="shop" />
          {open ? 'Step inside' : 'Closed'}
        </button>
      </div>
    )
  }
  if (!room && !open) return null
  return (
    <button
      className="hud room-door"
      onClick={() => act({ type: room ? 'leaveRoom' : 'enterRoom' })}
    >
      <kbd>R</kbd>
      {room ? 'Outside' : 'Enter'}
    </button>
  )
}
export function InsideHint({ room }: { room: Room }) {
  const detail = useHud((s) => s.detail)
  const [seen, set] = useState('')
  const items = planFor(room).obstacles.filter(
    (o) => o.label !== 'Host' && fixtureDistance(room, o) < 1.05,
  )
  const item = items.sort((a, b) => fixtureDistance(room, a) - fixtureDistance(room, b))[0]
  const label = detail || item?.label
  if (!label) return null
  return (
    <div className="indoor-detail hud">
      <button
        onClick={() => {
          if (detail) useHud.setState({ detail: undefined })
          set(detail || seen === label ? '' : label)
        }}
        aria-expanded={!!detail || seen === label}
      >
        <Icon name="book" />
        {label}
      </button>
      {(detail || seen === label) && <p>{lookAt(room, label)}</p>}
    </div>
  )
}

export function FlatRoom({ w, room }: { w: World; room: Room }) {
  const host = roomHost(w, room.site)
  const guest = scheduledResident(w, host)
  const { width, host: spot } = planFor(room)
  const span = width * 1.3
  const a = (49 * Math.PI) / 180
  const onScreen = (x: number, z: number) => ({
    left: 50 + (100 * x) / span + '%',
    top: 50 + (150 * (Math.sin(a) * z + Math.cos(a) * 0.85)) / span + '%',
  })
  const cast = characterArt('townspeople', outfit(room.site === 'counter'))
  const atlas = guest?.atlas
  const cols = atlas === 'villagers' ? 5 : 4,
    frame = guest?.frame ?? 2
  return (
    <div className="indoor-flat" data-interior={room.site}>
      <div
        style={{ backgroundImage: 'url(/art/room-' + room.site + '.webp)' }}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const x = ((e.clientX - r.x) / r.width - 0.5) * span
          const z =
            ((((e.clientY - r.y) / r.height - 0.5) * span * 2) / 3 - 0.85 * Math.cos(a)) /
            Math.sin(a)
          walkInside(x, z)
        }}
      >
        {host && (
          <button
            className="paper-figure"
            aria-label={'Visit ' + host}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => act({ type: 'panel', page: room.site })}
            style={{
              ...onScreen(spot.x, spot.z),
              height: 231 / span + '%',
              clipPath:
                room.site === 'tailor' || room.site === 'joinery' ? 'inset(0 0 31% 0)' : undefined,
              backgroundImage:
                'url(' +
                (atlas === 'villagers' || atlas === 'neighbors' || atlas === 'shopkeepers'
                  ? characterArt(atlas)
                  : cast) +
                ')',
              backgroundSize: cols * 100 + '% 200%',
              backgroundPosition:
                ((frame % cols) * 100) / (cols - 1) + '% ' + (frame >= cols ? '100%' : '0%'),
              aspectRatio: cols === 5 ? '307/512' : '384/512',
            }}
          />
        )}
        <span
          aria-hidden="true"
          className="paper-figure hero"
          style={{
            ...onScreen(room.x, room.z),
            height: 244 / span + '%',
            backgroundImage: 'url(' + cast + ')',
          }}
        />
      </div>
    </div>
  )
}
