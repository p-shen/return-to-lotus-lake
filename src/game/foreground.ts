import type Phaser from 'phaser'
import { west } from '../sim/streets'
import type { Point } from '../sim/map'

// Silhouettes are in the same local pixels as the walk mask. The depth is
// the foot line where a character emerges in front of the object.
// These bounds match the 62° orthographic atlas in scripts/studio.
// The cutouts share their source with the seasonal map, including its shadows.
const silhouettes: [number, string][] = [
  [
    450,
    'M602 402 Q600 366 646 337 Q667 311 705 343 Q744 365 731 411 Q720 454 679 472 Q608 451 602 402Z',
  ],
  ...[
    [167, 159, 62, 47],
    [334, 143, 101, 1],
    [358, 306, 85, 207],
    [1080, 130, 57, 9],
    [1205, 143, 88, 0],
    [1463, 115, 54, 18],
    [1390, 267, 46, 178],
    [1290, 315, 56, 203],
    [1462, 406, 62, 299],
    [228, 474, 80, 358],
    [475, 488, 68, 378],
    [850, 485, 71, 376],
    [993, 491, 71, 364],
    [1144, 488, 69, 377],
    [1319, 465, 47, 357],
    [107, 935, 65, 835],
    [354, 931, 86, 826],
    [706, 928, 99, 823],
  ].map(([x, y, r, top]): [number, string] => [
    y,
    `M${x - r} ${top} Q${x} ${top + 12} ${x + r} ${top} L${x + r} ${y} L${x - r} ${y} Z`,
  ]),
]

export function foreground(scene: Phaser.Scene) {
  const layers: Phaser.GameObjects.Image[] = []
  function display(id: string) {
    const source = scene.textures.get(id).getSourceImage() as HTMLImageElement
    const layer = (index: number, x: number, y: number, depth: number, texture: string) => {
      const image = (layers[index] ??= scene.add
        .image(west + x, y, texture)
        .setOrigin(0)
        .setDepth(depth))
      image.setTexture(texture)
    }
    silhouettes.forEach(([depth, path], index) => {
      const key = id + '-front-' + index
      const coords = path.match(/\d+/g)!.map(Number)
      const xs = coords.filter((_, i) => !(i % 2)),
        ys = coords.filter((_, i) => i % 2)
      const x = Math.min(...xs),
        y = Math.min(...ys)
      if (!scene.textures.exists(key)) {
        const texture = scene.textures.createCanvas(
          key,
          Math.max(...xs) - x + 1,
          Math.max(...ys) - y + 1,
        )
        if (!texture) return
        const ctx = texture.context
        ctx.save()
        ctx.translate(-x, -y)
        ctx.clip(new Path2D(path))
        ctx.drawImage(source, 0, 0)
        ctx.restore()
        texture.refresh()
      }
      layer(index, x, y, depth, key)
    })
    // Continue the treeline behind the upper lane. This gives the camera
    // room for the walker's head and the HUD at the northern map edge.
    const key = id + '-treeline'
    if (!scene.textures.exists(key)) {
      const texture = scene.textures.createCanvas(key, 1536, 139)
      if (!texture) return
      const ctx = texture.context
      ctx.fillStyle = '#26412a'
      ctx.fillRect(0, 0, 1536, 117)
      // Overlap leafy crowns down to the hedge at the edge of the painting.
      for (let row = 0; row < 3; row++) {
        for (let x = -30; x < 1610; x += 62) {
          const a = x + row * 35
          const cx = x + 15 * Math.sin(a),
            cy = 14 + row * 34 + 10 * Math.sin(a * 0.035)
          ctx.save()
          ctx.beginPath()
          ctx.ellipse(cx, cy, 60, 37, 0, 0, 2 * Math.PI)
          ctx.clip()
          ctx.drawImage(
            source,
            630 + 6 * Math.sin(a),
            374 + 4 * Math.cos(a),
            78,
            52,
            cx - 60,
            cy - 37,
            120,
            74,
          )
          ctx.restore()
        }
      }
      const shade = ctx.createLinearGradient(0, 0, 0, 128)
      shade.addColorStop(0, 'rgba(17,44,41,.92)')
      shade.addColorStop(0.7, 'rgba(20,56,37,.43)')
      shade.addColorStop(1, 'rgba(17,44,41,0)')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, 1536, 128)
      texture.refresh()
    }
    layer(silhouettes.length, 0, -117, -2, key)
  }
  const halo = scene.add.ellipse(0, 0, 36, 55, 0xffef95, 0.54).setVisible(false)
  function update(w: Point) {
    let hidden = false
    for (const layer of layers) {
      if (!layer) continue
      // Keep a readable silhouette beneath the leaves and arch.
      const behind =
        w.y <= layer.depth &&
        w.y >= layer.y - 4 &&
        w.x > layer.x - 12 &&
        w.x < layer.x + layer.width + 12
      if (behind && layer.depth === 450) hidden = true
      layer.setAlpha(behind ? 0.55 : 1)
    }
    halo.setVisible(hidden)
    if (hidden) halo.setPosition(w.x, w.y - 25).setDepth(w.y - 0.1)
  }
  return { display, update }
}
