import { roomValid } from './rooms'
import { pastimesValid, findCorner } from './pastimes'
import { isCourt, isPier, courtsValid } from './courts'
import { isStop, outdoors } from './streets'
import { laneValid } from './marketLane'
import { talesValid } from './tales'
import { closeBooks } from './economy'
import { visitsValid } from './routines'
import { cookValid, cookFee } from './cook'
import { tableValid } from './table'
import { familyValid } from './family'
import {
  methods,
  openingCash,
  receiptDays,
  summaryDays,
  cookEnd,
  craftedDrinks,
  minute,
  wage,
  shelfCost,
  commissionFee,
  morningStart,
  morningEnd,
  afternoonStart,
  afternoonEnd,
} from '../content'
import { fixtures, installed, technique } from './equipment'
import { landValid, shoreline } from './land'
import { peopleValid } from './people'
import { validWorkshop } from './processing'
import { finishCount, itemFor, product, recorded, validCost } from './menu'
import { nearby, allSites, inTown } from './map'
import type { Entry, World } from './model'

export function reachable(w: World, panel: World['panel']) {
  const site = nearby(w)?.id
  if (
    panel === 'binderHome' ||
    panel === 'boatHome' ||
    isStop(panel) ||
    isCourt(panel) ||
    isPier(panel)
  )
    return !!w.town && outdoors(w) && site === panel
  switch (panel) {
    case 'discovery':
      return !!findCorner(w)
    case 'shore':
      return !!w.town && site === shoreline(w).start
    case 'improve':
      return site === 'counter' && !!w.town && !w.service
    case 'stories':
      return !!w.town
    case 'tale':
      return !!w.town?.tales.active
    case 'visit':
      return !!w.town?.visiting
    case 'cook':
      return !!w.town?.cook.hired
    case 'table':
      return !!w.town?.table.plan
    case 'family':
      return !!w.town?.family.step
    case 'company':
      return !!w.town?.people.encounter
    case 'workshop':
    case 'specialties':
      return site === 'counter' && !!w.town
    case 'counter':
      return site === 'counter'
    case 'plan':
      return site === 'counter' && !w.service
    case 'staff':
      return site === 'counter' && !w.service && w.successful >= 2
    case 'trial':
      return (
        site === 'counter' &&
        !!w.trial &&
        !!w.stock.flour &&
        w.stock.scallion >= (w.trial.method === 'light' ? 1 : 2)
      )
    case 'joinery':
    case 'noodleHouse':
    case 'roastery':
    case 'quay':
    case 'bindery':
    case 'allotment':
    case 'landing':
    case 'bank':
    case 'bridge':
    case 'garden':
    case 'terrace':
    case 'supplier':
      return site === panel
    case 'inspect':
    case 'seeds':
      return site === 'bench'
    case 'shared':
      return (
        site === 'counter' && !!w.service && !!w.household.usual && w.ledger.at(-1)?.kind === 'sale'
      )
    case 'intro':
    case 'ask':
      return w.day === 1 && w.tick === 0 && !w.openedToday && !w.ledger.length && !w.story.lotus
    default:
      return true
  }
}

function knownId(w: World, id: string, prefix: string) {
  return (
    id.startsWith(prefix) &&
    /^[1-9]\d*$/.test(id.slice(prefix.length)) &&
    Number(id.slice(prefix.length)) < w.next
  )
}
const locations = new Set<string>([
  'lane',
  'courtyard',
  'canal',
  'market',
  'town',
  ...allSites.map((p) => p.id),
])
function receipt(w: World, e: Entry) {
  if (e.actor === 'cook' && e.kind !== 'wage') return false
  if (e.day > w.day || (e.day === w.day && e.tick > w.tick) || !locations.has(e.playerZone))
    return false
  switch (e.kind) {
    case 'sale':
      if (e.key === 'commission/' + e.day)
        return e.actor === 'player' && e.delta === commissionFee && e.cost === 0
      return knownId(w, e.key, 'sale/t') && e.delta > 0 && e.cost > 0
    case 'wage':
      if (e.actor === 'cook')
        return (
          knownId(w, e.key, 'cook/j') &&
          e.delta === -cookFee &&
          e.tick < cookEnd &&
          e.day >= (w.town?.since ?? Infinity) &&
          !e.cost
        )
      return knownId(w, e.key, 'wage/s') && e.delta === -wage && e.actor === 'helper' && !e.cost
    case 'purchase':
      return knownId(w, e.key, 'buy/') && e.delta < 0 && e.actor === 'player' && !e.cost
    case 'loss':
      return e.key === 'loss/' + e.day && !e.delta && e.cost > 0
    case 'upgrade':
      if (
        !e.cost &&
        e.actor === 'player' &&
        w.town &&
        [...w.town.improvements, w.town.lane.order].some(
          (key) =>
            key &&
            key !== 'shelf' &&
            knownId(w, e.key, key + '/') &&
            e.delta === -fixtures[key].price &&
            e.detail === fixtures[key].name,
        )
      )
        return true
      return (
        knownId(w, e.key, 'shelf/') &&
        e.delta === -shelfCost &&
        (w.shelf || w.town?.lane.order === 'shelf')
      )
  }
}

function transactions(w: World) {
  if (!w.ledger.every((e) => receipt(w, e))) return false
  if ((w.commission === 'paid') !== w.ledger.some((e) => e.key === 'commission/' + w.day))
    return false
  const a = w.awayReceipt
  if (a) {
    if (
      !receipt(w, a) ||
      a.actor !== 'helper' ||
      a.kind !== 'sale' ||
      !w.helper.hired ||
      !['bench', 'lane', 'supplier', 'garden', 'terrace'].includes(a.playerZone)
    )
      return false
    if (a.day >= w.day - receiptDays) {
      const copy = w.ledger.find((e) => e.key === a.key)
      if (!copy || Object.keys(a).some((k) => copy[k as keyof Entry] !== a[k as keyof Entry]))
        return false
    }
  }
  // Reconcile the till with yesterday's closing cash. Old, rotated receipts
  // can be checked only through the chain of the remaining daily summaries.
  if (w.history.length !== Math.min(w.day - 1, summaryDays)) return false
  if (w.ledger.some((e) => e.day < w.day - receiptDays)) return false
  let prior: number | undefined = w.day <= summaryDays + 1 ? openingCash : undefined
  for (const [i, s] of w.history.entries()) {
    if (
      s.day !== w.day - w.history.length + i ||
      s.operating !== (s.sales - s.wages) * 100 - s.inputs - s.loss ||
      s.cashChange !== s.sales - s.wages - s.purchases - s.improvements ||
      (prior !== undefined && s.closing !== prior + s.cashChange)
    )
      return false
    if (s.day >= w.day - receiptDays) {
      const actual = closeBooks({ ...w, day: s.day, cash: s.closing })
      if ((Object.keys(s) as (keyof typeof s)[]).some((k) => s[k] !== actual[k])) return false
    }
    prior = s.closing
  }
  return prior !== undefined && w.cash === prior + closeBooks(w).cashChange
}

function plan(w: World) {
  const { service, shift, anchors, story, plan } = w
  if (!recorded(w, plan.tea) || !recorded(w, plan.coffee)) return false
  if (craftedDrinks.some((id) => (w.stock[id] || w.cups[id] || w.helper[id]) && !recorded(w, id)))
    return false
  if (![60, 120, 180].includes(plan.duration)) return false
  if (!!story.breakfast !== (anchors.morning !== null)) return false
  if (w.openedToday !== (anchors.morning !== null || anchors.afternoon !== null)) return false
  if (
    anchors.morning !== null &&
    (anchors.morning < morningStart || anchors.morning > w.tick || anchors.morning >= morningEnd)
  )
    return false
  if (
    anchors.afternoon !== null &&
    (anchors.afternoon < afternoonStart ||
      anchors.afternoon > w.tick ||
      anchors.afternoon >= afternoonEnd)
  )
    return false
  if (w.visits.some((v) => v.at > w.tick)) return false
  if (service) {
    const anchor = anchors[plan.period]
    if (
      anchor === null ||
      anchor > service.start ||
      !knownId(w, service.id, 's') ||
      service.until !== service.start + plan.duration * minute ||
      service.until > (plan.period === 'morning' ? morningEnd : afternoonEnd)
    )
      return false
    if (
      shift &&
      (shift.id !== service.id ||
        shift.wage !== wage ||
        shift.start !== service.start ||
        shift.until !== (plan.coverage === 'hour' ? service.start + 60 * minute : service.until) ||
        shift.nextAt < shift.start ||
        shift.nextAt > w.tick + minute ||
        plan.coverage === 'self')
    )
      return false
    const wageEntry = w.ledger.find((e) => e.key === 'wage/' + service.id)
    if (
      !shift &&
      plan.coverage !== 'self' &&
      (plan.coverage !== 'hour' ||
        wageEntry?.day !== w.day ||
        wageEntry.tick !== service.start + 60 * minute)
    )
      return false
    if (plan.coverage === 'self' && wageEntry) return false
    const serial = Number(service.id.slice(1))
    if (
      service.sold !==
      w.ledger.filter(
        (e) => e.day === w.day && e.key.startsWith('sale/t') && Number(e.key.slice(6)) > serial,
      ).length
    )
      return false
  }
  if (new Set(w.tickets.map((t) => t.arrived)).size !== w.tickets.length) return false
  const count = { ...w.sold }
  for (const t of w.tickets) {
    if (!knownId(w, t.id, 't') || !service || t.arrived < service.start || t.arrived > w.tick)
      return false
    if (
      !w.visits.some(
        (v) => v.at === t.arrived && v.name === t.guest && !v.reason.startsWith('Passed'),
      )
    )
      return false
    if ((t.panFried ?? 0) !== (t.actor ? finishCount(w, t.holds) : 0)) return false
    if (t.actor === 'helper' && t.drink && !w.helper[t.drink]) return false
    if (t.preorder && (t.guest !== 'Household' || t.drink || t.price !== 6 || w.preorder))
      return false
    if (t.food) {
      const item = itemFor(t.food)
      if (t.food !== product(w, item) || !recorded(w, t.food)) return false
      if (!t.preorder) {
        if (t.price !== methods[t.food].price + plan.board[item].price) return false
        count[item] += t.qty
      }
    } else if (t.price || t.packed) return false
    if (t.drink) {
      const item = itemFor(t.drink)
      if (
        product(w, item) !== t.drink ||
        !recorded(w, t.drink) ||
        t.drinkPrice !== methods[t.drink].price + plan.board[item].price
      )
        return false
      count[item]++
    } else if (t.drinkPrice) return false
  }
  return (Object.keys(count) as (keyof typeof count)[]).every(
    (item) => count[item] <= plan.board[item].limit,
  )
}

export function consistent(w: World) {
  if (
    !w.town &&
    (inTown(w) ||
      w.stock.noodleKit ||
      w.sold.special ||
      w.plan.special !== 'youtiao' ||
      w.plan.board.special.limit !== 99 ||
      w.plan.board.special.price)
  )
    return false
  if (w.town) {
    if (w.town.standing && !w.town.routines.supplier) return false
    if (Object.values(w.town.memories).some((m) => m.day > w.day || m.day < w.town!.since))
      return false
    if (
      !pastimesValid(w) ||
      !roomValid(w) ||
      !courtsValid(w) ||
      !laneValid(w) ||
      !landValid(w) ||
      !validWorkshop(w)
    )
      return false
    if (installed(w, 'press') && (!installed(w, 'glasshouse') || !installed(w, 'roaster')))
      return false
    const { learned, lesson } = w.town
    if (new Set(learned).size !== learned.length) return false
    if (learned.length && !learned.includes(w.plan.special)) return false
    if (learned.includes('pearJar') && !w.town.craft.records.includes('preserve')) return false
    if (lesson?.method === 'pearJar' && w.town.land.basket.preserves < methods.pearJar.yield)
      return false
    if (lesson && (w.service || w.panel !== 'specialties' || learned.includes(lesson.method)))
      return false
    if (w.sold.special && !learned.includes(w.plan.special)) return false
  }
  if (w.town && (!w.story.meal || w.town.since < w.story.meal.day || w.town.since > w.day))
    return false
  const site = nearby(w)?.id
  if (!peopleValid(w, site) || !familyValid(w, site) || !tableValid(w, site)) return false
  if (!talesValid(w) || !visitsValid(w, site) || !cookValid(w)) return false
  if (!reachable(w, w.panel) || !plan(w) || !transactions(w)) return false
  if (
    w.preorder &&
    (w.preorder.price !== 6 ||
      !w.household.usual ||
      new Set(w.preorder.holds.map((h) => h.lot)).size !== w.preorder.holds.length)
  )
    return false
  if (
    ![0, 2].includes(w.household.usual) ||
    (w.household.request && (!w.household.usual || w.household.visited || !!w.preorder))
  )
    return false
  for (const l of w.lots) {
    if (!knownId(w, l.id, 'l') || !validCost(w, l.method, l.cost, l.cart) || !recorded(w, l.method))
      return false
  }
  return w.jobs.every(
    (j) =>
      knownId(w, j.id, 'j') &&
      j.ready <= w.tick + technique(j).duration * minute &&
      (j.commission ? j.cost === 0 : validCost(w, j.method, j.cost, j.cart)) &&
      recorded(w, j.method),
  )
}
