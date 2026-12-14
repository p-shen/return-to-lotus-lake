import { z } from 'zod'
import { installed } from './equipment'
import { minute, night, isCraftDrink } from '../content'
import { type Crop, cropNames } from './land'
import { purchase, spendable } from './purchase'
import type { World } from './model'

type Specification = {
  name: string
  station: string
  inputs: Crop[]
  supplies: string
  cost: number
  duration: number
  yield: number
  output: string
  steps: string[]
  note: string
}
export const processes = {
  mill: {
    name: 'Stone-ground flour',
    station: 'Mill',
    inputs: ['grain'],
    supplies: 'Milling and bag',
    cost: 2,
    duration: 15,
    yield: 1,
    output: 'flour',
    steps: ['Sort the grain', 'Set a fine grind'],
    note: 'The soft flour goes into the next batch before purchased flour.',
  },
  preserve: {
    name: 'Pear preserves',
    station: 'Preserving pot',
    inputs: ['pears'],
    supplies: 'Sugar and jars',
    cost: 2,
    duration: 24,
    yield: 2,
    output: 'jars',
    steps: ['Slice the pears', 'Set out two jars'],
    note: 'Make tarts or wrap two jars to sell under Town breakfasts.',
  },
  yellowTea: {
    name: 'Yellow tea leaves',
    station: 'Tea rack',
    inputs: ['leaves'],
    supplies: 'Fuel and paper',
    cost: 2,
    duration: 42,
    yield: 4,
    output: 'cups',
    steps: [
      'Spread the leaves and heat them',
      'Cool and partly dry',
      'Wrap for the first yellowing',
      'Dry again and wrap for the second yellowing',
      'Finish drying and sort',
    ],
    note: 'Two rests in the paper turn the buds golden. The cup is mellow and bright.',
  },
  herbTea: {
    name: 'Garden blend',
    station: 'Tea rack',
    inputs: ['leaves', 'herbs'],
    supplies: 'Fuel and paper',
    cost: 2,
    duration: 18,
    yield: 4,
    output: 'cups',
    steps: ['Warm and dry the leaves', 'Blend with fragrant herbs'],
    note: 'A house invention. The herbs from the shore leave a fresh scent on the cup.',
  },
  dawnRoast: {
    name: 'Dawn roast',
    station: 'Roaster',
    inputs: [],
    supplies: 'Green beans from the cart',
    cost: 4,
    duration: 16,
    yield: 4,
    output: 'cups',
    steps: ['Warm the drum', 'Cool at the lighter color'],
    note: 'A light roast with a bright finish. The first afternoon visitor likes this one.',
  },
  deepRoast: {
    name: 'Deep roast',
    station: 'Roaster',
    inputs: [],
    supplies: 'Green beans from the cart',
    cost: 4,
    duration: 22,
    yield: 4,
    output: 'cups',
    steps: ['Warm the drum', 'Wait for the darker color'],
    note: 'A deeper roast with a long finish. The late afternoon reader likes this one.',
  },
  espresso: {
    name: 'Glasshouse espresso',
    station: 'Roaster',
    inputs: ['green'],
    supplies: 'Fuel and storage',
    cost: 2,
    duration: 20,
    yield: 4,
    output: 'shots',
    steps: ['Roast a small lot', 'Choose a fine grind', 'Practice tamping the basket'],
    note: 'Keep the beans for the espresso machine. Pull one short shot per order.',
  },
} satisfies Record<string, Specification>
export type Process = keyof typeof processes
export const processList = Object.keys(processes) as Process[]
const processId = z.enum(processList)
const record = z.strictObject({
  milled: z.int().nonnegative(),
  records: z.array(processId).max(processList.length),
  guide: z.strictObject({ method: processId, stage: z.int().min(0).max(5) }).nullable(),
  jobs: z
    .array(z.strictObject({ id: z.string(), method: processId, ready: z.int().positive() }))
    .max(processList.length),
})
export const craftSchema = record.default(() => ({ milled: 0, records: [], guide: null, jobs: [] }))
export type CraftAction =
  { type: 'study' | 'process'; method: Process } | { type: 'guide'; step: number }
function equipmentProblem(w: World, method: Process) {
  if (processes[method].station === 'Roaster' && !installed(w, 'roaster'))
    return 'Install the roaster first.'
  if (method === 'espresso' && !installed(w, 'press'))
    return 'Needs the espresso machine and glasshouse.'
  return ''
}
export function workshopProblem(w: World, method: Process) {
  if (!w.town || w.tick === night) return 'Closed for the night.'
  const spec: Specification = processes[method]
  const issue = equipmentProblem(w, method)
  if (issue) return issue
  if (w.town.craft.jobs.some((j) => processes[j.method].station === spec.station))
    return spec.station + ' in use.'
  for (const crop of spec.inputs)
    if (!w.town.land.basket[crop]) return 'Gather ' + cropNames[crop].toLowerCase() + ' first.'
  if (spendable(w) < spec.cost) return 'Set aside ' + spec.cost + ' coins for supplies.'
  return ''
}
export function prepare(w: World, a: CraftAction): World {
  if (!w.town || w.panel !== 'workshop') return w
  const craft = w.town.craft,
    guide = craft.guide
  if (a.type === 'guide') {
    if (!guide || guide.stage !== a.step || guide.stage >= processes[guide.method].steps.length)
      return w
    return {
      ...w,
      town: { ...w.town, craft: { ...craft, guide: { ...guide, stage: guide.stage + 1 } } },
    }
  }
  const method = a.method
  if (workshopProblem(w, method)) return w
  const known = craft.records.includes(method)
  if (a.type === 'study') {
    if (known || guide) return w
    return { ...w, town: { ...w.town, craft: { ...craft, guide: { method, stage: 0 } } } }
  }
  if (
    guide ? guide.method !== method || guide.stage !== processes[guide.method].steps.length : !known
  )
    return w
  const p: Specification = processes[method]
  const paid = purchase(w, p.cost, p.name + ' · ' + p.supplies)
  if (paid === w) return w
  const basket = { ...w.town.land.basket }
  for (const input of p.inputs) basket[input]--
  const job = { id: 'p' + paid.next, method, ready: w.tick + minute * p.duration }
  return {
    ...paid,
    panel: '',
    next: paid.next + 1,
    message: p.name + ' started.',
    town: {
      ...w.town,
      land: { ...w.town.land, basket },
      craft: {
        ...craft,
        records: known ? craft.records : [...craft.records, method],
        guide: null,
        jobs: [...craft.jobs, job],
      },
    },
  }
}
export function finishProcesses(w: World): World {
  if (!w.town || !w.town.craft.jobs.some((j) => j.ready <= w.tick)) return w
  const town = w.town
  const stock = { ...w.stock }
  const basket = { ...town.land.basket }
  const craft = { ...town.craft, jobs: town.craft.jobs.filter((j) => j.ready > w.tick) }
  const done: string[] = []
  for (const j of town.craft.jobs) {
    if (j.ready > w.tick) continue
    const p = processes[j.method]
    if (j.method === 'mill') {
      stock.flour += p.yield
      craft.milled += p.yield
    } else if (j.method === 'preserve') basket.preserves += p.yield
    else if (isCraftDrink(j.method)) stock[j.method] += p.yield
    done.push(p.name)
  }
  return {
    ...w,
    stock,
    town: { ...town, land: { ...town.land, basket }, craft },
    message: done.join(' and ') + ' ready.',
  }
}
export function validWorkshop(w: World) {
  if (!w.town) return true
  const { records, jobs, guide, milled } = w.town.craft
  if (new Set(records).size !== records.length || records.some((id) => !!equipmentProblem(w, id)))
    return false
  if (guide && guide.stage > processes[guide.method].steps.length) return false
  if (milled > w.stock.flour || (milled && !records.includes('mill'))) return false
  if (w.town.land.basket.preserves && !records.includes('preserve')) return false
  if (
    guide &&
    (w.panel !== 'workshop' || records.includes(guide.method) || workshopProblem(w, guide.method))
  )
    return false
  if (
    new Set(jobs.map((j) => j.id)).size !== jobs.length ||
    new Set(jobs.map((j) => processes[j.method].station)).size !== jobs.length
  )
    return false
  return jobs.every(
    (j) =>
      /^p[1-9]\d*$/.test(j.id) &&
      Number(j.id.slice(1)) < w.next &&
      records.includes(j.method) &&
      j.ready > w.tick &&
      j.ready <= w.tick + minute * processes[j.method].duration,
  )
}
export const anyWork = (w: World) => !!(w.jobs.length || w.town?.craft.jobs.length)
