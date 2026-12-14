import {
  methods,
  minute,
  night,
  filling,
  isSpecial,
  specialInputs,
  supplies,
  type Special,
  type Bun,
} from '../content'
import { isDrink, type World, type Food, type Hold, type Job } from './model'

export function holds(w: World) {
  return [...w.tickets.flatMap((t) => t.holds), ...(w.preorder?.holds ?? [])]
}
export function allot(w: World, food: Food, qty: number, fresh = false) {
  const reserved = holds(w),
    out: Hold[] = []
  for (const l of w.lots) {
    if (l.method !== food || (fresh && l.born < w.day)) continue
    const free = l.qty - reserved.filter((h) => h.lot === l.id).reduce((n, h) => n + h.qty, 0)
    const take = Math.min(free, qty)
    if (take > 0) out.push({ lot: l.id, qty: take })
    qty -= take
    if (!qty) break
  }
  return out
}
export const amount = (items: Hold[]) => items.reduce((n, h) => n + h.qty, 0)
export const freePortions = (w: World, food: Food) => amount(allot(w, food, Infinity))
export const spaces = (w: World) =>
  2 +
  Number(w.shelf) -
  Number(w.commission === 'ready') -
  w.lots.length -
  w.jobs.filter((j) => !isDrink(j.method)).length
export const busy = (w: World, method: Job['method']) =>
  w.jobs.some((j) => methods[j.method].station === methods[method].station)

export function unavailable(w: World, method: Food) {
  if (w.tick === night) return 'The kitchen is closed for the night.'
  if (busy(w, method)) return methods[method].station + ' in use.'
  if (spaces(w) < 1) return 'Make room on the shelf before starting another batch.'
  if (method === 'tuanzi') return !w.stock.kit ? 'Pick up a kit from the supplier.' : ''
  if (isSpecial(method)) {
    const input = specialInputs[method]
    return w.town && w.stock[input]
      ? ''
      : 'Pick up ' + supplies[input].name.toLowerCase() + ' from the supplier.'
  }
  if (w.stock.scallion < filling[method].amount) return 'Harvest scallions in the kitchen garden.'
  return !w.stock.flour ? 'Pick up flour from the supplier.' : ''
}
export function startBatch(w: World, method: Food): World {
  if (unavailable(w, method)) return w
  const stock = { ...w.stock }
  const m = methods[method]
  let plan = w.plan
  if (method === 'tuanzi') stock.kit--
  else if (isSpecial(method)) {
    if (!w.town?.learned.includes(method)) return w
    stock[specialInputs[method]]--
    if (!w.service) plan = { ...w.plan, special: method }
  } else {
    if (!w.service) plan = { ...w.plan, bun: method }
    const recipe = w.recipes.find((r) => r.method === method)
    if (!recipe) return w
    stock.flour -= recipe.flour
    stock.scallion -= recipe.scallion
  }
  return {
    ...w,
    next: w.next + 1,
    panel: '',
    plan,
    stock,
    jobs: [
      ...w.jobs,
      { id: 'j' + w.next, method, ready: w.tick + m.duration * minute, link: null, cost: m.cost },
    ],
    message:
      w.day === 1 && !w.household.usual
        ? 'Grandma points out the garden while the steam builds.'
        : m.name + ' started.',
  }
}

export type LessonAction =
  { type: 'learn'; method: Special } | { type: 'practice'; step: number } | { type: 'record' }

export function lesson(w: World, a: LessonAction): World {
  if (!w.town || w.panel !== 'specialties' || w.service) return w
  const { lesson, learned } = w.town
  if (a.type === 'learn') {
    if (lesson || learned.includes(a.method) || unavailable(w, a.method)) return w
    return { ...w, town: { ...w.town, lesson: { method: a.method, stage: 0 } } }
  }
  if (!lesson) return w
  if (a.type === 'practice') {
    if (lesson.stage !== a.step || lesson.stage >= 2) return w
    return { ...w, town: { ...w.town, lesson: { ...lesson, stage: lesson.stage + 1 } } }
  }
  if (lesson.stage !== 2 || unavailable(w, lesson.method)) return w
  return startBatch(
    { ...w, town: { ...w.town, learned: [...learned, lesson.method], lesson: null } },
    lesson.method,
  )
}

export function experiment(w: World, method: Bun): World {
  if (unavailable(w, method)) return w
  return { ...w, panel: 'trial', trial: { method, stage: 0 } }
}
export function recordBun(w: World): World {
  if (!w.trial || w.trial.stage !== 3) return w
  const method = w.trial.method
  if (unavailable(w, method)) return w
  const { station, duration, yield: portions } = methods[method]
  const recipe: World['recipes'][number] = {
    method,
    station,
    duration,
    yield: portions,
    flour: 1,
    scallion: filling[method].amount,
    flavor: filling[method].flavor,
    folds: ['left', 'right'],
  }
  const recipes = [...w.recipes.filter((r) => r.method !== method), recipe]
  return startBatch({ ...w, recipes, trial: null }, method)
}

export function finishDue(w: World): World {
  if (!w.jobs.some((j) => j.ready <= w.tick)) return w
  let result = { ...w, jobs: w.jobs.filter((j) => j.ready > w.tick) }
  for (const job of w.jobs) {
    if (job.ready > w.tick) continue
    const m = methods[job.method]
    result.message = m.name + ' ready.'
    if (job.commission) {
      result.commission = 'ready'
      result.message = 'A household is here to collect their breakfast.'
    } else if (isDrink(job.method)) {
      const cup = job.method
      if (job.link)
        result.tickets = result.tickets.map((t) => (t.id === job.link ? { ...t, cup: 'ready' } : t))
      else result.cups = { ...result.cups, [cup]: result.cups[cup] + 1 }
    } else {
      result.lots = [
        ...result.lots,
        { id: 'l' + result.next++, method: job.method, qty: m.yield, born: w.day, cost: job.cost },
      ]
    }
  }
  return result
}
