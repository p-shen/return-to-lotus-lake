import { laneExit } from './closeGround'
import { enterRoom, leaveRoom, moveIndoors } from './rooms'
import { rememberOuting, type PastimeAction } from './pastimes'
import { disembark, neighborVisit, timeProblem, type CourtAction } from './courts'
import { shopVisit, finishOrder, type LaneAction } from './marketLane'
import { shopOpen } from './townLife'
import { afterGathering, tell, type TaleAction } from './tales'
import { grandmaPlace, catchUp, type VisitAction } from './routines'
import { arrange, deliver, type DeliveryAction } from './delivery'
import { landing } from './lakeside'
import { market, type MarketAction } from './cart'
import { kitchen, type KitchenAction } from './cook'
import { gather, type TableAction } from './table'
import { atHome, type FamilyAction } from './family'
import { company, meet, type PeopleAction } from './people'
import { prepare, finishProcesses, type CraftAction } from './processing'
import { farm, nextMorning, watered, shoreline, type LandAction } from './land'
import { startTown } from './townState'
import { reachable } from './integrity'
import { availableScenes, share, supperTime, type StoryAction } from './story'
import { staff, type StaffAction } from './helper'
import { starts, configure, reserveGuest, forthcoming, type PlanAction } from './demand'
import {
  crossingMinutes,
  lastCrossing,
  minute,
  night,
  lanterns,
  type Bun,
  type Supply,
} from '../content'
import { outdoors, doorstep, homeGate, isStop, type LocalStop } from './streets'
import {
  atMarket,
  closeSites,
  exteriorPosition,
  inTown,
  move,
  nearby,
  moveAtMost,
  type Point,
} from './map'
import { type World, type Food } from './model'
import { grow, tendBed, type BedAction } from './garden'
import { buy, finishDay, improve, supplyOrder, type EconomyAction } from './economy'
import {
  startBatch,
  finishDue,
  experiment,
  recordBun,
  lesson,
  type LessonAction,
} from './production'
import {
  accept,
  pack,
  brew,
  handover,
  cancel,
  openService,
  closeService,
  serviceTick,
} from './service'

export { newGame, type World } from './model'
export { free, nearby, places } from './map'
export type Action =
  | { type: 'explore' | 'cross' | 'marketLane' }
  | { type: 'townWalk' | 'enterRoom' | 'leaveRoom' }
  | { type: 'lingerHere'; where: LocalStop; choice: 0 | 1 }
  | PastimeAction
  | CourtAction
  | StoryAction
  | LessonAction
  | EconomyAction
  | StaffAction
  | PlanAction
  | { type: 'promise' | 'decline' }
  | { type: 'shore' }
  | LandAction
  | CraftAction
  | PeopleAction
  | FamilyAction
  | TableAction
  | KitchenAction
  | MarketAction
  | DeliveryAction
  | VisitAction
  | LaneAction
  | TaleAction
  | BedAction
  | { type: 'buy'; item: Supply; count: number }
  | { type: 'trial'; method: Bun }
  | { type: 'spread' | 'bake' }
  | { type: 'fold'; side: 'left' | 'right' }
  | { type: 'tick' }
  | { type: 'panel'; page: World['panel'] }
  | { type: 'handover' | 'rest' | 'open' | 'close' | 'wait' | 'dusk' }
  | { type: 'panFry' | 'lunch' }
  | { type: 'batch'; method: Food }
  | { type: 'accept' | 'pack' | 'brew' | 'serve' | 'cancel'; id: string }

export function walk(w: World, dx: number, dy: number, to?: Point, distance?: number): World {
  if (w.panel || w.town?.courts.ride || (!to && !dx && !dy)) return w
  if (w.town?.room) {
    const room = moveIndoors(w.town.room, dx, dy, 0.115)
    return room === w.town.room ? w : { ...w, town: { ...w.town, room } }
  }
  if (w.town && !outdoors(w) && !to && dx && !dy) {
    // Walking out through the end of a lane expands the view at that gate.
    const east = dx > 0
    if (laneExit(w.x, dx)) {
      const entry = atMarket(w)
        ? east
          ? doorstep('roastery')
          : doorstep('joinery')
        : inTown(w)
          ? east
            ? doorstep('bank')
            : doorstep('landing')
          : homeGate
      return { ...w, ...entry }
    }
  }
  const point = to ? moveAtMost(w, to, distance) : move(w, dx, dy, distance)
  return point.x === w.x && point.y === w.y ? w : { ...w, x: point.x, y: point.y }
}

export function step(w: World, dx: number, dy: number, to?: Point): World {
  if (w.panel) return w
  if (w.town?.courts.ride)
    return disembark(serviceTick(finishDue(finishProcesses({ ...w, tick: w.tick + 1 }))))
  const moved = walk(w, dx, dy, to)
  if (w.tick === night) return moved
  const next = { ...moved, tick: w.tick + 1 }
  return serviceTick(finishDue(finishProcesses(next)))
}

function rest(w: World): World {
  const a = finishDay(closeService(w))
  return finishOrder(
    deliver({
      ...a,
      ...(outdoors(w) ? doorstep('counter') : { x: 400, y: 330 }),
      panel: '',
      day: a.day + 1,
      town: nextMorning(a),
      beds: grow(a.beds, watered(a), watered({ ...a, day: a.day + 1 })),
      tick: 0,
      openedToday: false,
      story: { ...a.story, breakfast: null },
      seats: [],
      visits: [],
      anchors: { morning: null, afternoon: null },
      preorder: a.preorder?.day === a.day ? null : a.preorder,
      plan: { ...a.plan, period: 'morning', coverage: 'self' },
      jobs: a.jobs.map((j) => ({ ...j, ready: j.ready - a.tick })),
      message: 'A fresh morning at the lake.',
    }),
  )
}

// A deliberate wait follows exactly the same path as ordinary active time.
export function visitProblem(w: World) {
  return timeProblem(w, 10 * minute)
}

export function waitFor(w: World, target: number) {
  let next = w
  while (!next.panel && next.tick < target && next.tick < night) next = step(next, 0, 0)
  return next
}
// Opening from the chalkboard includes the walk of the clock to the chosen period.
// A preview returns a new world. The session only adopts it when the player opens.
export function atOpening(w: World) {
  return waitFor({ ...w, panel: '' }, starts(w))
}

export function nextEvent(w: World) {
  const arrival = w.service ? (forthcoming(w)[0]?.at ?? 0) : 0
  const ticks = [
    ...(w.town?.craft.jobs ?? []).map((j) => j.ready),
    ...w.jobs.map((j) => j.ready),
    arrival,
    w.shift?.until ?? 0,
    w.service?.until ?? 0,
  ]
  return Math.min(...ticks.filter((t) => t > w.tick && t <= night))
}
export function apply(w: World, a: Action): World {
  if (w.town?.courts.ride) return w
  if (a.type === 'enterRoom') return enterRoom(w)
  if (a.type === 'leaveRoom') return w.panel ? w : leaveRoom(w)
  if (w.town?.room && ['townWalk', 'cross', 'marketLane'].includes(a.type)) return w
  const at = nearby(w)?.id
  if (w.panel === 'intro' || w.panel === 'ask') {
    if (a.type === 'handover')
      return {
        ...w,
        panel: '',
        message: 'Start at the breakfast counter. Press C for your next step or I for stock.',
      }
    if (a.type === 'panel' && a.page === 'ask') return { ...w, panel: 'ask' }
    return w
  }
  if (w.panel === 'tale') {
    const next = a.type === 'turnPage' ? tell(w, a, waitFor) : w
    return next.x !== w.x || next.y !== w.y ? leaveRoom(next) : next
  }
  if (w.panel === 'visit') return a.type === 'panel' ? catchUp(w, a, waitFor) : w
  if (w.panel === 'table') {
    if (a.type === 'shareTable') {
      const next = gather(w, a, waitFor)
      return next !== w && next.town?.table.plan?.place === 'bridge' ? afterGathering(next) : next
    }
    return a.type === 'panel' || a.type === 'invite' || a.type === 'pot' || a.type === 'contribute'
      ? gather(w, a, waitFor)
      : w
  }
  if (w.panel === 'family') {
    return a.type === 'panel' ||
      a.type === 'childMoment' ||
      a.type === 'talkAboutGrowing' ||
      a.type === 'confirmGrowth' ||
      a.type === 'visitChild'
      ? atHome(w, a, waitFor)
      : w
  }
  if (w.panel === 'company') {
    return a.type === 'panel' ||
      a.type === 'spendTime' ||
      a.type === 'intention' ||
      a.type === 'confirmIntention'
      ? company(w, a, waitFor)
      : w
  }
  if (w.town?.craft.guide) {
    if (a.type === 'panel')
      return { ...w, town: { ...w.town, craft: { ...w.town.craft, guide: null } } }
    if (a.type === 'guide' || a.type === 'process') return prepare(w, a)
    return w
  }
  if (w.town?.lesson) {
    if (a.type === 'panel') return { ...w, town: { ...w.town, lesson: null } }
    if (a.type === 'practice' || a.type === 'record') return lesson(w, a)
    return w
  }
  if (w.trial) {
    const { stage } = w.trial
    if (
      (a.type === 'spread' && stage === 0) ||
      (a.type === 'fold' &&
        ((a.side === 'left' && stage === 1) || (a.side === 'right' && stage === 2)))
    ) {
      return { ...w, trial: { ...w.trial, stage: stage + 1 } }
    }
    if (a.type === 'bake') return recordBun(w)
    return a.type === 'panel' ? { ...w, trial: null, panel: 'counter' } : w
  }
  switch (a.type) {
    case 'pastime':
      return rememberOuting(w, a, waitFor)
    case 'beginTale':
    case 'turnPage':
    case 'knock':
    case 'appointment':
    case 'storyEvening':
      return tell(w, a, waitFor)
    case 'hireCook':
    case 'teachCook':
    case 'assignCook':
      return kitchen(w, a)
    case 'joinTable':
      return gather(w, a, waitFor)
    case 'invite':
    case 'pot':
    case 'shareTable':
    case 'contribute':
      return w
    case 'familyTime':
    case 'familyWalk':
      return atHome(w, a, waitFor)
    case 'talkAboutGrowing':
    case 'confirmGrowth':
    case 'childMoment':
    case 'visitChild':
      return w
    case 'meet':
      return meet(w, a.who)
    case 'intention':
    case 'confirmIntention':
    case 'spendTime':
      return w
    case 'joinNeighbors':
    case 'board':
      return at === w.panel ? neighborVisit(w, a, waitFor) : w
    case 'townWalk': {
      if (!w.town) {
        if (w.panel !== 'home' || !w.story.meal || w.tick > lastCrossing) return w
        return waitFor(
          {
            ...w,
            ...homeGate,
            town: startTown(w.day),
            panel: '',
            message: 'Follow the path east to the old camphor. Press G for the whole town.',
          },
          w.tick + crossingMinutes * minute,
        )
      }
      if (w.panel && w.panel !== 'guide' && w.panel !== 'home') return w
      if (outdoors(w)) {
        const local = closeSites.find((p) => p.id === at)
        return local
          ? { ...w, ...local.approach, panel: '', message: 'Press V to step back outside.' }
          : w
      }
      return {
        ...w,
        ...exteriorPosition(w),
        panel: '',
        message: 'Click a path or walk with WASD. G opens the town map.',
      }
    }
    case 'lingerHere': {
      const t = w.town,
        where = a.where,
        end = w.tick + 10 * minute
      if (
        !t ||
        at !== where ||
        w.panel !== where ||
        !isStop(where) ||
        !shopOpen(w, where) ||
        t.memories[where]?.day === w.day ||
        visitProblem(w)
      )
        return w
      const after = waitFor({ ...w, panel: '' }, end)
      return {
        ...after,
        panel: where,
        town: {
          ...after.town!,
          memories: { ...t.memories, [where]: { choice: a.choice, day: w.day } },
        },
      }
    }
    case 'marketLane':
    case 'explore':
    case 'cross': {
      if (w.tick > lastCrossing) return w
      if (a.type === 'explore' ? w.panel !== 'home' || !w.story.meal || w.town : w.panel || !w.town)
        return w
      const market = a.type === 'marketLane' && !atMarket(w)
      const going = a.type === 'marketLane' || !inTown(w)
      const dest = market ? { x: 2400, y: 326 } : going ? { x: 1440, y: 262 } : { x: 515, y: 310 }
      const town = w.town ?? startTown(w.day)
      const message = market
        ? 'Market lane · Joinery, noodles and coffee. Open the map to find the boat.'
        : going
          ? 'Across the canal · Workshops to the left, family land to the right.'
          : 'Back in the courtyard.'
      return waitFor({ ...w, ...dest, town, panel: '', message }, w.tick + crossingMinutes * minute)
    }
    case 'lunch':
      if (
        !w.town ||
        w.panel !== 'home' ||
        w.service ||
        w.tick >= 360 * minute ||
        w.preorder?.day === w.day
      )
        return w
      return waitFor(
        {
          ...w,
          panel: '',
          message:
            grandmaPlace(w, 360 * minute).location === 'terrace'
              ? 'Grandma is taking tea at the courtyard tables.'
              : 'Grandma is taking tea under the eaves at the bookbindery.',
        },
        360 * minute,
      )
    case 'dusk':
      if (w.panel !== 'home' || w.service || w.tick >= lanterns || w.preorder?.day === w.day)
        return w
      return waitFor({ ...w, panel: '', message: 'Lanterns glow along the water.' }, lanterns)
    case 'supper': {
      if (w.panel !== 'home' || w.service || !availableScenes(w, 'grandma').includes('supper'))
        return w
      return { ...waitFor({ ...w, panel: '' }, supperTime), panel: 'supper' }
    }
    case 'lotus':
    case 'stool':
    case 'pass':
    case 'linger':
      return share(w, a)
    case 'visitNeighbor':
      return catchUp(w, a, waitFor)
    case 'standing':
      return arrange(w, a.list)
    case 'install':
    case 'sitDown':
    case 'introduction':
    case 'signal':
    case 'boatOrder':
      return shopVisit(w, a, waitFor)
    case 'shelf': {
      if (
        at !== 'supplier' ||
        w.panel !== 'supplier' ||
        w.town ||
        w.service ||
        w.tick + 10 * minute > night
      )
        return w
      const fitted = improve(w)
      return fitted === w
        ? w
        : { ...waitFor({ ...fitted, panel: '' }, w.tick + 10 * minute), panel: 'supplier' }
    }
    case 'market':
      if (at === 'northFerry' && w.panel === at && a.item === 'seeds' && landing(w))
        return market(w, a)
      return at === 'supplier' ? market(w, a) : w
    case 'buy':
      return at === 'supplier' ? buy(w, a.item, a.count) : w
    case 'shore':
      if (!w.town || w.panel !== shoreline(w).start || w.tick + 6 * minute > night) return w
      return { ...waitFor({ ...w, panel: '' }, w.tick + 6 * minute), panel: 'shore' }
    case 'tend':
    case 'plant':
    case 'reap':
    case 'dig':
    case 'lotusPlant':
    case 'gather':
      return farm(w, a)
    case 'bed':
      return at === 'garden' ? tendBed(w, a) : w
    case 'handover':
      return w
    case 'tick':
      return step(w, 0, 0)
    case 'panel':
      if (
        [
          'intro',
          'ask',
          'seeds',
          'supper',
          'stool',
          'meal',
          'linger',
          'shared',
          'trial',
          'shore',
        ].includes(a.page)
      )
        return w
      return reachable(w, a.page) ? { ...w, panel: a.page } : w
    case 'rest':
      return rest(leaveRoom(w))
    case 'wait': {
      const target = nextEvent(w)
      return Number.isFinite(target) ? waitFor({ ...w, panel: '' }, target) : w
    }
    case 'close':
      return w.service ? closeService({ ...w, panel: '' }) : w
  }
  if (at !== 'counter') return w
  switch (a.type) {
    case 'study':
    case 'guide':
    case 'process':
      return prepare(w, a)
    case 'commission':
    case 'prepare':
    case 'collect':
      return supplyOrder(w, a.type)
    case 'hire':
    case 'train':
    case 'coverage':
      return staff(w, a)
    case 'learn':
    case 'practice':
    case 'record':
      return lesson(w, a)
    case 'drink':
    case 'special':
    case 'period':
    case 'menu':
    case 'bun':
    case 'duration':
      return configure(w, a)
    case 'promise':
      return reserveGuest(w)
    case 'decline':
      return w.household.request ? { ...w, household: { ...w.household, request: false } } : w
    case 'trial':
      return experiment(w, a.method)
    case 'fold':
    case 'spread':
    case 'bake':
      return w
    case 'panFry':
      return startBatch(w, 'tuanzi', true)
    case 'batch':
      return startBatch(w, a.method)
    case 'open': {
      const ready = atOpening(w)
      const opened = openService(ready)
      return opened === ready ? w : opened
    }
    case 'accept':
      return accept(w, a.id, 'player')
    case 'pack':
      return pack(w, a.id, 'player')
    case 'brew':
      return brew(w, a.id, 'player')
    case 'serve':
      return handover(w, a.id, 'player')
    case 'cancel':
      return w.tickets.find((t) => t.id === a.id)?.actor === 'helper' ? w : cancel(w, a.id)
  }
}
