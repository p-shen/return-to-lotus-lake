import type { World } from '../sim/model'
import { act, panel } from '../game/session'
import { minute, night } from '../content'
import { calendar, seasonNames } from '../sim/calendar'
import {
  cropNames,
  conditions,
  growing,
  harvests,
  pondHarvest,
  rowCrops,
  shoreline,
  inSeason,
  type Crop,
  type Plot,
} from '../sim/land'

export function Basket({ w }: { w: World }) {
  if (!w.town) return null
  const entries = (Object.keys(cropNames) as Crop[]).filter((k) => w.town!.land.basket[k])
  return (
    <p className="notice" role="status">
      <b>Kitchen basket</b> ·{' '}
      {entries.length
        ? entries.map((k) => cropNames[k] + ' × ' + w.town!.land.basket[k]).join(' · ')
        : 'Empty'}
    </p>
  )
}
function Patch({ w, plot }: { w: World; plot: Plot }) {
  const plant = w.town!.land[plot]
  if (!plant)
    return (
      <div className="line">
        <h3>Experimental row</h3>
        <p>Choose one crop. We keep our own seed.</p>
        {rowCrops.map((crop) => (
          <button
            className="soft"
            key={crop}
            disabled={w.tick === night || !inSeason(w, crop)}
            onClick={() => act({ type: 'plant', crop })}
          >
            Sow {crop}
          </button>
        ))}
        {calendar(w).season === 'winter' && <p>Leave the soil to rest until spring.</p>}
        {calendar(w).season === 'autumn' && <p>Beans return in spring.</p>}
      </div>
    )
  const crop = plot === 'row' ? w.town!.land.row!.crop : plot
  const titles = {
    tree: 'Pear tree',
    tea: 'Tea bushes',
    coffee: 'Coffee under glass',
    row: 'Experimental row',
  }
  const ripe = plant.nights === 2
  const label =
    plot === 'row'
      ? 'Harvest ' + crop
      : { tree: 'Pick pears', tea: 'Pick tea leaves', coffee: 'Collect coffee' }[plot]
  const status = conditions(w, plot)
  return (
    <div className="line">
      <h3>
        {titles[plot]}
        {plot === 'row' ? ' · ' + crop : ''}
      </h3>
      <small>
        {growing[crop].length === 4
          ? 'All year'
          : growing[crop].map((k) => seasonNames[k]).join(' · ')}
      </small>
      <p>
        {status || 'Ready for water.'}{' '}
        {ripe
          ? 'Yields ' + (plot === 'row' ? 2 : harvests[plot][1]) + '.'
          : plant.nights + ' of 2 nights.'}
      </p>
      {ripe ? (
        <button onClick={() => act({ type: 'reap', plot })} disabled={w.tick === night}>
          {label}
        </button>
      ) : (
        !status && (
          <button
            className="soft"
            onClick={() => act({ type: 'tend', plot })}
            disabled={w.tick === night}
          >
            Water {plot === 'row' ? crop : titles[plot].toLowerCase()}
          </button>
        )
      )}
    </div>
  )
}

export function Allotment({ w }: { w: World }) {
  if (!w.town) return null
  return (
    <>
      <p>Two watered nights bring a harvest. Dry soil waits. Rain tends the whole garden.</p>
      <Basket w={w} />
      <div className="plot-grid">
        {(['row', 'tree', 'tea', 'coffee'] as const).map((plot) => (
          <Patch key={plot} w={w} plot={plot} />
        ))}
      </div>
    </>
  )
}
export function Pond({ w }: { w: World }) {
  if (!w.town) return null
  const stage = w.town.land.pond,
    part = pondHarvest(w)
  return (
    <div className="line">
      <h3>The family pond</h3>
      {stage === null ? (
        calendar(w).season === 'spring' ? (
          <>
            <p>Set a cutting back in the pond. It takes two nights to settle.</p>
            <button disabled={w.tick === night} onClick={() => act({ type: 'lotusPlant' })}>
              Plant lotus
            </button>
          </>
        ) : (
          <p>Plant again in spring.</p>
        )
      ) : (
        <>
          <p>
            Gather seeds in summer or leave the plant for roots in autumn and winter. Choose one
            harvest for this planting.
          </p>
          {stage === 2 && part ? (
            <button onClick={() => act({ type: 'dig', part })} disabled={w.tick === night}>
              {part === 'seeds' ? 'Pick four seed pods' : 'Lift three roots'}
            </button>
          ) : (
            <p>
              {stage === 2
                ? 'Watch for seeds this summer.'
                : 'Taking root · ' + stage + ' of 2 nights'}
            </p>
          )}
        </>
      )}
      <Basket w={w} />
    </div>
  )
}
export function Path({ w }: { w: World }) {
  const route = shoreline(w)
  const here = route.start === w.panel
  const late = w.tick + 6 * minute > night
  return (
    <div className="line">
      <h3>Along the shore</h3>
      {here ? (
        <>
          <p>Return with a find from the path. The shop clock runs while you walk.</p>
          <button disabled={late} onClick={() => act({ type: 'shore' })}>
            {route.name} · 6 min
          </button>
          {late && <p>The path will reopen in the morning.</p>}
        </>
      ) : (
        <p>
          {route.name} starts at the {route.location.toLowerCase()} this season.
        </p>
      )}
    </div>
  )
}

export function Shore({ w }: { w: World }) {
  const route = shoreline(w)
  return (
    <>
      <p className="kicker">A short walk · {route.location}</p>
      <h2>{route.name}</h2>
      <p>{route.text}</p>
      {w.town?.land.gathered === w.day ? (
        <p>We’ve picked enough for today. Leave some for the next person.</p>
      ) : (
        <button onClick={() => act({ type: 'gather' })} disabled={w.tick === night}>
          Gather {route.crop}
        </button>
      )}
      <Basket w={w} />
      <button className="soft" onClick={() => panel('')}>
        Return to the lane
      </button>
    </>
  )
}
