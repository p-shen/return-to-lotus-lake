export const places = [
  {
    name: 'Breakfast counter',
    x: 125,
    y: 150,
    w: 330,
    h: 134,
    text: 'Grandma has left the bamboo steamers here. A wisp of tea still scents the air.',
  },
  {
    name: 'Kitchen garden',
    x: 690,
    y: 270,
    w: 180,
    h: 116,
    text: 'The scallions have filled out. There’s room for another row along the edge.',
  },
  {
    name: 'Lakeside bench',
    x: 535,
    y: 188,
    w: 106,
    h: 32,
    text: 'A breeze turns the lotus leaves silver. From here you can hear the kettle in the courtyard.',
  },
  {
    name: 'Supplier',
    x: 72,
    y: 358,
    w: 110,
    h: 68,
    text: 'Sacks of flour and tins of tea wait in the shade.',
  },
]
export const newGame = () => ({ x: 400, y: 330, tick: 0, panel: '' as '' | 'inspect' })
export type World = ReturnType<typeof newGame>
function distance(x: number, y: number, p: (typeof places)[number]) {
  return Math.hypot(Math.max(0, p.x - x, x - p.x - p.w), Math.max(0, p.y - y, y - p.y - p.h))
}
export function nearby({ x, y }: World) {
  return places.find((p) => distance(x, y, p) < 55)
}
export function free(x: number, y: number) {
  return x >= 54 && x <= 906 && y >= 177 && y <= 462 && places.every((p) => distance(x, y, p) > 10)
}
export function step(w: World, dx: number, dy: number): World {
  const speed = 8 / (Math.hypot(dx, dy) || 1)
  const x = free(w.x + dx * speed, w.y) ? w.x + dx * speed : w.x
  const y = free(x, w.y + dy * speed) ? w.y + dy * speed : w.y
  return { ...w, x, y, tick: Math.min(28800, w.tick + 1) }
}
