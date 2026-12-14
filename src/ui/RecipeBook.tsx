import {
  drinks,
  familyTable,
  fillings,
  isBake,
  isCraftDrink,
  isDrink,
  methods,
  skillet,
  specialInputs,
  supplies,
  countLabel,
} from '../content'
import { cropNames } from '../sim/land'
import { recorded } from '../sim/menu'
import { processes, type Process } from '../sim/processing'
import type { World, Food, Drink } from '../sim/model'
import { Dish } from './Dish'
import { Icon } from './Icons'
import { directions } from './Breakfasts'

function WorkshopNotes({ method }: { method: Process }) {
  const p = processes[method]
  return (
    <>
      <p>
        <b>{p.station}</b> · {p.duration} min · {p.yield} {p.output}
      </p>
      <p>
        {p.inputs.map((i) => '1 × ' + cropNames[i] + ' · ')}
        {p.supplies} · {p.cost} coins
      </p>
      <p>{p.steps.join(' → ')}</p>
      <p className="note">{p.note}</p>
    </>
  )
}

function Instructions({ w, method }: { w: World; method: Food | Drink }) {
  if (isDrink(method))
    return (
      <>
        {isCraftDrink(method) ? (
          <WorkshopNotes method={method} />
        ) : (
          <p>Use one measure of {supplies[method].name.toLowerCase()} from the cart.</p>
        )}
        <p>
          {countLabel(w.stock[method], 'measure')} · {w.cups[method]} brewed
          {w.helper.hired &&
            (w.helper[method] ? ' · Assistant trained' : ' · Teach the assistant at the counter')}
        </p>
      </>
    )
  if (method === 'tuanzi')
    return (
      <>
        <p>{familyTable.tuanzi}</p>
        <p>
          1 kit · Steam for {methods.tuanzi.duration} min or pan-fry for {skillet.duration} min.
          Either finish fills a household basket.
        </p>
        <p className="note">{countLabel(w.stock.kit, 'kit')} in the pantry</p>
      </>
    )
  if (method === 'light' || method === 'generous') {
    const bun = w.recipes.find((b) => b.method === method)!
    return (
      <>
        <p>
          {bun.flour} flour · {bun.scallion} scallion{bun.scallion > 1 ? 's' : ''}
        </p>
        <p>
          {bun.flavor} · Fold {bun.folds.join(', then ')}.
        </p>
        <p className="note">
          {w.stock.flour} flour and {countLabel(w.stock.scallion, 'scallion')} in the pantry
        </p>
      </>
    )
  }
  if (method === 'pearJar')
    return (
      <>
        <p>{directions.pearJar.steps.slice(0, 2).join(' → ')}</p>
        <p>
          {directions.pearJar.visitor} Display each batch through the following day, then return any
          unsold jars to the pantry.
        </p>
        <p className="note">
          {countLabel(w.town!.land.basket.preserves, 'homemade jar')} in the pantry
        </p>
      </>
    )
  const ingredient = specialInputs[method]
  const filling = isBake(method) ? fillings[method] : null
  return (
    <>
      <p>
        1 {supplies[ingredient].name.toLowerCase()}
        {filling && ' · 1 × ' + cropNames[filling]}
      </p>
      <p>{method === 'noodles' ? familyTable.noodles : directions[method].notes[2]}</p>
      <p>{directions[method].steps.slice(0, 2).join(' → ')}</p>
      <p className="note">
        {w.stock[ingredient]} {supplies[ingredient].name.toLowerCase()} in the pantry
        {filling &&
          ' · ' +
            countLabel(w.town!.land.basket[filling] + w.town!.cart[filling], 'filling portion')}
      </p>
    </>
  )
}

export function RecipeBook({ w }: { w: World }) {
  const menu: (Food | Drink)[] = [
    'tuanzi',
    ...w.recipes.map((m) => m.method),
    ...(w.town?.learned ?? []),
    ...drinks.filter((id) => recorded(w, id)),
  ]
  return (
    <>
      <p className="kicker">
        <Icon name="book" /> Family kitchen · Time paused
      </p>
      <h2>Recipe book</h2>
      <p>Open a page to see what you need and what you have.</p>
      {menu.map((id) => {
        const m = methods[id]
        return (
          <details className="recipe line" key={id}>
            <summary>
              <Dish method={id} />
              <span>
                <b>{m.name}</b>
                <small>
                  {isDrink(id)
                    ? '1 cup'
                    : countLabel(m.yield, id === 'pearJar' ? 'jar' : 'portion')}{' '}
                  · {m.station} · {m.duration} min
                </small>
              </span>
              <span className="price-tag">Usual · {m.price} coins</span>
            </summary>
            <div className="recipe-note">
              <Instructions w={w} method={id} />
            </div>
          </details>
        )
      })}
      {w.town?.craft.records.map((id) =>
        isCraftDrink(id) ? null : (
          <details key={id} className="recipe line">
            <summary>{processes[id].name}</summary>
            <div className="recipe-note">
              <WorkshopNotes method={id} />
            </div>
          </details>
        ),
      )}
    </>
  )
}
