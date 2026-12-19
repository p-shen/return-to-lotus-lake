import { TownNotes } from './Pastimes'
import { StoryLink } from '../tales/Stories'
import { lastCrossing, minute, drinks, isBake, fillings, methods, specialties } from '../content'
import { projects, shopIds } from '../sim/marketLane'
import { followGuide, act, panel } from '../game/session'
import { setPreference, useSettings } from '../game/settings'
import { capacity } from '../sim/equipment'
import { cropNames, type Crop } from '../sim/land'
import { boatSite, boatEnd, marketHosts, inTown, allSites } from '../sim/map'
import { recorded } from '../sim/menu'
import type { Food, World } from '../sim/model'
import { nextGoal, foodStock, possible } from '../sim/notebook'
import { spaces, unavailable } from '../sim/production'
import { residents, roles } from '../sim/people'
import { Jobs } from './Cafe'
import { Dish } from './Dish'
import { Icon } from './Icons'

type Props = { w: World }
const basics: Food[] = ['tuanzi', 'light', 'generous']
function recipes(w: World) {
  return [...basics, ...(w.town ? specialties : [])]
}
export function NotebookDock({ w }: Props) {
  const showHints = useSettings((s) => s.hints !== false)
  const goal = nextGoal(w)
  const buns = foodStock(w, 'light').free + foodStock(w, 'generous').free
  return (
    <>
      <button
        className="hud character-link"
        aria-label="Character and goals"
        title="Character and goals · C"
        onClick={() => panel('character')}
      >
        <span className="portrait" />
        <span>
          Character <kbd>C</kbd>
          {showHints && <small>{w.town ? 'Town stories · T' : goal.title}</small>}
        </span>
      </button>
      <button
        className="hud stock-link"
        aria-label="Inventory"
        title="Inventory · I"
        onClick={() => panel('inventory')}
      >
        <span>
          <Icon name="basket" />
          Inventory <kbd>I</kbd>
        </span>
        <span className="stock-preview">
          <span title="Free tuanzi">
            <Dish method="tuanzi" />
            {foodStock(w, 'tuanzi').free}
          </span>
          <span title="Free buns">
            <Dish method="light" />
            {buns}
          </span>
          {w.town && (
            <span title={methods[w.plan.special].name}>
              <Dish method={w.plan.special} />
              {foodStock(w, w.plan.special).free}
            </span>
          )}
          <span title="Cups of tea available">
            <Dish method={w.plan.tea} />
            {w.stock[w.plan.tea] + w.cups[w.plan.tea]}
          </span>
          <span title="Cups of coffee available">
            <Dish method={w.plan.coffee} />
            {w.stock[w.plan.coffee] + w.cups[w.plan.coffee]}
          </span>
        </span>
      </button>
    </>
  )
}

function needed(food: Food) {
  if (food === 'tuanzi') return '1 kit'
  if (food === 'light' || food === 'generous')
    return '1 flour + ' + (food === 'light' ? '1 scallion' : '2 scallions')
  if (food === 'noodles') return '1 noodle kit'
  if (food === 'pearJar') return '2 homemade jars'
  return '1 flour' + (isBake(food) ? ' + 1 ' + cropNames[fillings[food]].toLowerCase() : '')
}
export function Inventory({ w }: Props) {
  const stock = w.stock
  const town = w.town
  const pantry = [
    ['Tuanzi kits', stock.kit],
    ['Flour', stock.flour],
    ['Scallions', stock.scallion],
    ['Seed packets', stock.seed],
  ] as const
  const foods = recipes(w).filter(
    (id) =>
      id === 'tuanzi' ||
      recorded(w, id) ||
      possible(w, id) > 0 ||
      id === 'light' ||
      id === 'generous',
  )
  return (
    <>
      <p className="kicker">
        <Icon name="basket" />
        Inventory · Time paused
      </p>
      <h2>Kitchen & pantry</h2>
      <div className="notebook-grid">
        <section>
          <h3>Food on hand</h3>
          <small>
            {spaces(w)} of {capacity(w)} shelf spaces free
          </small>
          {foods.map((id) => {
            const { free, held, cooking } = foodStock(w, id)
            if (!free && !held && !cooking && id !== 'tuanzi' && id !== w.plan.bun) return null
            return (
              <div className="pantry-item" key={id}>
                <Dish method={id} />
                <span>
                  {methods[id].name}
                  <small>
                    {free} ready · {held} held{cooking > 0 && ' · ' + cooking + ' cooking'}
                  </small>
                </span>
              </div>
            )
          })}
          <h3>Ingredients</h3>
          <div className="pantry-list">
            {pantry.map(([label, n]) => (
              <span key={label}>
                {label}
                <b>{n}</b>
              </span>
            ))}
            {town && (
              <span>
                Noodle kits<b>{stock.noodleKit}</b>
              </span>
            )}
            {town &&
              (Object.keys(cropNames) as Crop[]).map((id) => {
                const extra = id === 'roots' || id === 'seeds' || id === 'beans' ? town.cart[id] : 0
                return (
                  <span key={id}>
                    {id === 'preserves' ? 'Homemade jars' : cropNames[id]}
                    <b>{town.land.basket[id] + extra}</b>
                  </span>
                )
              })}
            {town && (
              <span>
                Cart preserves<b>{town.cart.preserves}</b>
              </span>
            )}
          </div>
          <h3>Drinks</h3>
          {drinks
            .filter((id) => recorded(w, id))
            .map((id) => (
              <div key={id} className="pantry-item">
                <Dish method={id} />
                <span>
                  {methods[id].name}
                  <small>
                    {stock[id]} to brew · {w.cups[id]} ready
                  </small>
                </span>
              </div>
            ))}
        </section>
        <section>
          <h3>What can I make?</h3>
          <small>Portions from your ingredients. Each recipe uses the same pantry.</small>
          {foods.map((id) => {
            const count = possible(w, id)
            const issue =
              unavailable(w, id) && (id !== 'tuanzi' || unavailable(w, id, true))
                ? unavailable(w, id)
                : ''
            return (
              <div key={id} className="pantry-item">
                <Dish method={id} />
                <span>
                  {methods[id].name}
                  <small>
                    {needed(id)} → {methods[id].yield}
                  </small>
                  {issue && <small>{issue}</small>}
                  {!issue && !recorded(w, id) && <small>Learn at the counter</small>}
                </span>
                <strong title="Portions from ingredients">×{count}</strong>
              </div>
            )
          })}
          <Jobs w={w} />
          {!inTown(w) ? (
            <div className="actions">
              <button onClick={() => followGuide('counter')}>
                <Icon name="pot" />
                Kitchen
              </button>
              <button className="soft" onClick={() => followGuide('supplier')}>
                <Icon name="shop" />
                Supplier
              </button>
              <button className="soft" onClick={() => followGuide('garden')}>
                <Icon name="sprout" />
                Garden
              </button>
            </div>
          ) : (
            <button onClick={() => panel('guide')}>Open map</button>
          )}
        </section>
      </div>
    </>
  )
}

export function Character({ w }: Props) {
  const hints = useSettings((s) => s.hints !== false)
  const goal = nextGoal(w)
  const steps: [string, boolean][] = [
    ['Take Grandma’s apron', true],
    ['Sell your first breakfast', w.successful > 0 || !!w.service?.sold],
    ['Finish two services with sales', w.successful >= 2],
    ['Hire an assistant', w.helper.hired],
    ['Make a sale while away', !!w.awayReceipt],
    ['Share lotus seeds with Grandma', !!w.story.lotus],
    ['Sit down to supper', !!w.story.meal],
    ['Follow the canal into town', !!w.town],
  ]
  const done = steps.filter(([, yes]) => yes).length
  const town = w.town
  const place = allSites.find((p) => p.id === goal.to)
  function go() {
    const { to } = goal
    if (to === 'cross') {
      panel('')
      act({ type: 'cross' })
    } else if (to === 'guide' || to === 'home') panel(to)
    else if (to === 'wait') act({ type: 'wait' })
    else followGuide(to)
  }
  return (
    <>
      <p className="kicker">
        <Icon name="lotus" />
        Character · Day {w.day}
      </p>
      <div className="notebook-grid">
        <section>
          <div className="who">
            <span className="portrait" />
            <div>
              <h2>Courtyard keeper</h2>
              <small>
                {w.successful} successful services ·{' '}
                {w.recipes.length + (town?.learned.length ?? 0)} recipes learned
              </small>
            </div>
          </div>
          <StoryLink w={w} />
          <div className="next-step">
            <small>{town ? 'Out in town' : 'Next step'}</small>
            <h3>{goal.title}</h3>
            <p>{goal.hint}</p>
            <button onClick={go}>
              {place
                ? 'Go to ' + place.name
                : goal.to === 'home'
                  ? 'Go home'
                  : goal.to === 'wait'
                    ? 'Wait for next event'
                    : goal.to === 'cross'
                      ? 'Cross the canal'
                      : 'Open map'}{' '}
              <Icon name="arrow" />
            </button>
          </div>
          <button className="soft" onClick={() => panel('inventory')}>
            <Icon name="basket" />
            Inventory
          </button>
          <button className="soft" onClick={() => panel('recipes')}>
            <Icon name="book" />
            Recipes
          </button>
          {!town && (
            <label>
              <input
                type="checkbox"
                checked={hints}
                onChange={(e) => setPreference({ hints: e.target.checked })}
              />
              Show next step while walking
            </label>
          )}
        </section>
        <section>
          <h3>
            From breakfast to town · {done}/{steps.length}
          </h3>
          <progress value={done} max={steps.length} aria-label="Opening chapter" />
          {steps.map(([label, yes]) => (
            <div key={label} className={'milestone' + (yes ? ' complete' : '')}>
              <span>{yes && <Icon name="check" />}</span>
              {label}
              {yes && <span className="sr-only"> completed</span>}
            </div>
          ))}
          {!town ? (
            <div className="garden-note">
              <Icon name="sprout" />
              <strong>From the garden</strong>
              <p>
                {w.recipes.length
                  ? 'The walker arrives 20 minutes into breakfast and will pay up to 6 coins for a light bun.'
                  : 'Plant a packet, water once and rest. Harvest four scallions. Fold one with flour to make four buns for the café.'}
              </p>
              <b>{w.recipes.length ? 'Bun method recorded' : 'Optional cooking lesson'}</b>
            </div>
          ) : (
            <>
              <h3>Life on the canal</h3>
              <TownNotes w={w} />
              <p>
                {Object.keys(town.table.holidays).length}/4 seasonal gatherings ·{' '}
                {town.improvements.length} improvements
              </p>
              <h3>
                Market lane · <kbd>B</kbd>
              </h3>
              {town.lane.order && <p>{projects[town.lane.order].name} · Paid, ready tomorrow</p>}
              {shopIds.map((id, i) => (
                <button
                  key={id}
                  className="soft"
                  disabled={w.tick > lastCrossing}
                  onClick={() => followGuide(id)}
                >
                  {town.lane.visits[id] && <Icon name="check" />}
                  {marketHosts[i].name} · {['Joinery', 'Noodles', 'Coffee'][i]}
                </button>
              ))}
              <p>
                {w.tick >= boatEnd ? (
                  'Bo has cast off for today.'
                ) : (
                  <button
                    className="soft"
                    disabled={w.tick > boatEnd - 3 * minute}
                    onClick={() => followGuide(boatSite(w))}
                  >
                    Bo · {boatSite(w) === 'landing' ? 'Boat landing' : 'Market steps'} until 17:00
                  </button>
                )}
              </p>
              {residents.map((id) => (
                <p key={id}>
                  {roles[id]} ·{' '}
                  {town.people.bond?.who === id
                    ? town.people.bond.wedding
                      ? 'Married'
                      : 'Dating'
                    : town.people[id].visits === 3
                      ? 'Friends'
                      : town.people[id].visits + ' of 3 visits'}
                </p>
              ))}
            </>
          )}
        </section>
      </div>
    </>
  )
}
