import {
  lastCrossing,
  filling,
  fillings,
  isBake,
  methods,
  minute,
  morningEnd,
  night,
  specialInputs,
  supplies,
  time,
  wage,
} from '../content'
import { openProblem, starts } from './demand'
import { canRecover } from './economy'
import { outdoors } from './streets'
import { atMarket, inTown, nearby } from './map'
import { freePortions, spaces } from './production'
import type { Food, World } from './model'

export function foodStock(w: World, food: Food) {
  const free = freePortions(w, food)
  const total = w.lots.reduce((sum, lot) => sum + (lot.method === food ? lot.qty : 0), 0)
  const cooking =
    w.jobs.filter((j) => !j.commission && j.method === food).length * methods[food].yield
  return { free, held: total - free, cooking }
}

// Compare recipes independently. The same flour cannot fund both batches.
export function possible(w: World, food: Food) {
  const amount = methods[food].yield
  if (food === 'tuanzi') return w.stock.kit * amount
  if (food === 'light' || food === 'generous')
    return amount * Math.min(w.stock.flour, Math.floor(w.stock.scallion / filling[food].amount))
  if (!w.town) return 0
  const basket = w.town.land.basket
  if (food === 'pearJar') return amount * Math.floor(basket.preserves / amount)
  const input = w.stock[specialInputs[food]]
  if (!isBake(food)) return input * amount
  const item = fillings[food]
  return amount * Math.min(input, basket[item] + w.town.cart[item])
}

export function quickBreakfast(w: World) {
  return (
    !w.town &&
    !w.service &&
    !w.helper.hired &&
    w.plan.period === 'morning' &&
    w.plan.duration === 60 &&
    w.plan.coverage === 'self' &&
    w.anchors.morning === null &&
    !w.preorder &&
    freePortions(w, 'tuanzi') >= 2 &&
    Object.values(w.plan.board).every((line) => line.price === 0 && line.limit === 99) &&
    !openProblem(w)
  )
}

type Goal = {
  title: string
  hint: string
  to:
    | 'cross'
    | 'garden'
    | 'bench'
    | 'counter'
    | 'supplier'
    | 'home'
    | 'guide'
    | 'wait'
    | 'bridge'
    | 'allotment'
}
export function nextGoal(w: World): Goal {
  const task = (title: string, hint: string, to: Goal['to']): Goal => ({ title, hint, to })
  const home = task(
    'Rest at home',
    'A new morning brings new customers. Water your planted row before resting.',
    'home',
  )
  if (w.tick === night) return home
  if (w.service) {
    const t = w.tickets[0]
    if (w.shift && !w.tickets.some((t) => t.actor === 'player'))
      return task(
        'Take a walk',
        'Your assistant is serving. Leave the counter and let time pass to see a sale in the ledger.',
        inTown(w) ? 'bridge' : 'bench',
      )
    if (outdoors(w) && nearby(w)?.id !== 'counter')
      return task(
        'Return to the café',
        'Follow the path west to the breakfast courtyard.',
        'counter',
      )
    if (inTown(w) && !outdoors(w))
      return w.tick <= lastCrossing
        ? task('Return to the café', 'Cross the canal to reach the breakfast counter.', 'cross')
        : home
    if (t)
      return task(
        'Finish the order',
        'Follow the ticket at the counter. Pack the food, brew any drink and hand it over to get paid.',
        'counter',
      )
    if (w.service.sold)
      return task(
        'Finish your shift',
        'Wait for another order or close at the counter. Each service with a sale counts toward hiring.',
        'counter',
      )
    return task(
      'Meet your customers',
      'Wait for the next visitor. Accept the ticket at the counter to reserve their order.',
      'wait',
    )
  }
  if (w.town && w.tick > lastCrossing) return home
  if (outdoors(w))
    return task(
      'Explore Lotus Lake',
      'Follow a street, cross the canal or choose a door on the town map.',
      'guide',
    )
  if (atMarket(w))
    return task(
      'Meet the shopkeepers',
      'Choose a door on the map. Try the joinery for decorations and café fittings.',
      'guide',
    )
  if (w.town)
    return inTown(w)
      ? task(
          'Explore the canal',
          'Visit the allotment for ingredients or look for neighbors on the map.',
          'allotment',
        )
      : task(
          'Visit the canal',
          'Cross the canal. Find your neighbors and the seasonal paths on the map.',
          'cross',
        )
  if (w.story.meal)
    return task(
      'Explore the town',
      'Choose Walk into town or Follow the canal at Home to start the four seasons.',
      'home',
    )
  if (w.awayReceipt && w.story.lotus)
    return task(
      'Join family supper',
      'Grandma saved you a place. Join supper from Home when you’re ready.',
      'home',
    )
  if (w.awayReceipt)
    return task(
      'Sit with Grandma',
      'Share fresh lotus seeds at the bench to hear about supper.',
      'bench',
    )
  if (canRecover(w) || ['accepted', 'cooking', 'ready'].includes(w.commission))
    return task(
      'Help a household',
      'Use their ingredients at the counter. Collect the payment to restock your kitchen.',
      'counter',
    )
  const ready = foodStock(w, 'tuanzi')
  if (w.preorder?.day === w.day)
    return task(
      'Serve the pickup',
      'Use Plan service and open in the morning to honor the three reserved portions.',
      'counter',
    )
  if (w.successful >= 2 && !w.helper.hired)
    return task(
      'Meet your assistant',
      'Choose Meet the assistant at the counter. Teach tea so the household can take a cup home.',
      'counter',
    )
  if (w.helper.hired && !w.helper.tea)
    return task(
      'Teach house tea',
      'Use Staff & training at the counter. Your assistant can already serve prepared food.',
      'counter',
    )
  if (w.successful && !w.recipes.length && spaces(w) > 0 && w.stock.flour) {
    if (w.stock.scallion)
      return task(
        'Fold scallion buns',
        'Try light at the counter. One scallion and one flour make four buns. Record the fold to repeat it later.',
        'counter',
      )
    if (w.beds.includes('mature'))
      return task(
        'Harvest scallions',
        'Cut a mature row in the garden. Bring the scallions back to the oven for buns you can sell.',
        'garden',
      )
    if (w.beds.includes('planted'))
      return task(
        'Water the bed',
        'Water the new row once and rest at Home. Tomorrow you can harvest a filling for your buns.',
        'garden',
      )
    if (w.beds.includes('watered')) return home
    if (w.stock.seed)
      return task(
        'Plant scallions',
        'Plant a seed packet and water the row. Fresh scallions turn flour into breakfast buns.',
        'garden',
      )
  }
  if (w.jobs.length && w.jobs.every((job) => job.ready > night)) return home
  if (w.jobs.length)
    return task(
      'Wait for the batch',
      'Choose Wait until to finish cooking. A batch on the shelf can feed several customers.',
      'wait',
    )
  if (w.successful && !w.story.lotus && w.anchors.morning !== null)
    return task(
      'Meet Grandma',
      'Visit the lakeside bench and share lotus seeds. You can rest at Home afterward.',
      'bench',
    )
  if (w.plan.period === 'afternoon' && !openProblem(w))
    return task(
      'Open this afternoon',
      'Your afternoon plan is ready. Review it at the counter before opening.',
      'counter',
    )
  if (starts(w) + w.plan.duration * minute > morningEnd || w.anchors.morning !== null) return home
  if (w.helper.hired && w.cash >= wage && ready.free >= 2 && !openProblem(w))
    return task(
      'Hand over a shift',
      'In Plan service choose full coverage. Set aside ten coins for wages and take a walk before the first sale.',
      'counter',
    )
  if (quickBreakfast(w))
    return task(
      'Open for breakfast',
      'Use the breakfast shortcut at the counter. Two tuanzi go home together. Wait for the first ticket.',
      'counter',
    )
  if (ready.free >= 2 || w.lots.some((l) => l.method !== 'tuanzi'))
    return task(
      'Check your plan',
      'Choose Plan service at the counter. Set portions and prices for the customers who want your food.',
      'counter',
    )
  if (w.stock.kit && spaces(w) > 0)
    return task(
      'Make four tuanzi',
      'At the counter, steam or pan-fry one kit. The first household wants two portions to take home.',
      'counter',
    )
  if (w.cash >= supplies.kit.price)
    return task(
      'Buy a tuanzi kit',
      'Pick up a kit at the supplier’s cart. Each kit makes four portions.',
      'supplier',
    )
  return task(
    'Serve what you have',
    'Check the service plan for drinks or remaining food. A supplied commission is available if you run out of everything.',
    'counter',
  )
}
export const breakfastHours = (w: World) => time(starts(w)) + '–' + time(starts(w) + 60 * minute)
