import { expect, test, type Page } from '@playwright/test'
import preview from '../src/tales/preview.json' with { type: 'json' }
import { doorstep, streetPoint, type Address } from '../src/sim/streets'
import { player } from './player'

// Import a normal save to put the player within reach of each doorway.
// No controls or time shortcuts are exposed by the production game.
async function arrive(page: Page, at: Address | { x: number; y: number }, flat = false) {
  const { click } = player(page)
  await page.goto(flat ? '/?view=flat' : '/')
  await click(/^Pause$/)
  const world = { ...preview, ...(typeof at === 'string' ? doorstep(at) : at), panel: '' }
  await page.getByLabel('Import save').evaluate(
    (input: HTMLInputElement, json) => {
      const transfer = new DataTransfer()
      transfer.items.add(new File([json], 'town.json', { type: 'application/json' }))
      input.files = transfer.files
      input.dispatchEvent(new Event('change', { bubbles: true }))
    },
    JSON.stringify({ version: 2, revision: 0, world }),
  )
  await click(/Restore this save/)
  await click(/^Continue$/)
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', /Lotus Lake town/, {
    timeout: 14000,
  })
}
for (const flat of [false, true]) {
  test(
    'visit a tailor, inspect a sewing machine and reload inside ' +
      (flat ? 'the flat room' : 'a cutaway'),
    async ({ page }) => {
      const { saveReload, click, leave } = player(page)
      await arrive(page, 'tailor', flat)
      await page.keyboard.press('e')
      await click(/Step inside/)
      const interior = page.locator('[data-interior="tailor"]')
      await expect(interior).toBeVisible()
      if (!flat) await expect(interior).toHaveAttribute('aria-label', /Cutaway/)
      else
        await page.locator('.indoor-flat > div').evaluate(async (node) => {
          const img = new Image()
          img.src = getComputedStyle(node).backgroundImage.split('"')[1]
          await img.decode()
        })
      await page.screenshot({ path: 'test-results/tailor-' + (flat ? 'flat' : 'cutaway') + '.png' })
      const box = (await page.locator(flat ? '.indoor-flat > div' : 'canvas').boundingBox())!
      await page.mouse.click(box.x + box.width * 0.54, box.y + box.height * (flat ? 0.56 : 0.49))
      await expect(page.locator('.indoor-detail')).toContainText('blue apron', { timeout: 6500 })
      await saveReload()
      await expect(interior).toBeVisible()
      await page.keyboard.press('e')
      await expect(page.getByRole('dialog')).toContainText('Mend the little tear')
      await leave()
      await page.keyboard.press('r')
      await expect(interior).toHaveCount(0)
      await expect(page.locator('.room-door')).toContainText('Enter')
    },
  )
}
test('walk through the restaurant, speak with Lan and leave through the same door', async ({
  page,
}) => {
  await arrive(page, 'noodleHouse')
  await page.keyboard.press('r')
  const room = page.locator('canvas[data-interior="noodleHouse"]')
  await expect(room).toHaveAttribute('aria-label', /Interior/)
  await page.keyboard.down('w')
  await page.waitForTimeout(380)
  await page.keyboard.up('w')
  await page.screenshot({ path: 'test-results/noodle-house.png' })
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog')).toContainText('Share the steamed tuanzi')
  await expect(page.getByRole('dialog')).toContainText('Sit by the basket')
  await page.keyboard.press('Escape')
  await page.keyboard.down('s')
  await expect(room).toHaveCount(0)
  await page.keyboard.up('s')
})
test('cast and feed ducks at the promenade and keep both memories', async ({ page }) => {
  const { click, saveReload } = player(page)
  await arrive(page, 'gallery')
  await page.keyboard.press('e')
  await click(/Cast beside the lilies/)
  await click(/Reel in gently/)
  await click(/Scatter a little grain/)
  await saveReload()
  await expect(page.getByRole('dialog')).toContainText('grass carp')
  await expect(page.getByRole('dialog')).toContainText('last duck')
  await expect(page.getByRole('button', { name: /Cast beside/ })).toHaveCount(0)
})
test('a shortcut through flowers leads to a discovery in the character book', async ({ page }) => {
  await arrive(page, streetPoint(582, 247))
  await expect(page.locator('.hidden-corner')).toContainText('pocket garden')
  await page.keyboard.press('e')
  await player(page).click(/Look under the leaves/)
  await expect(page.getByRole('dialog')).toContainText('ceramic frog')
  await page.keyboard.press('Escape')
  await page.keyboard.press('c')
  await page.locator('.town-notes summary').click()
  await expect(page.locator('.town-notes')).toContainText('✓ The pocket garden')
})

test('a market purchase updates stock once and the bookseller remembers a visitor', async ({
  page,
}) => {
  const { click, saveReload } = player(page)
  await arrive(page, 'camphor')
  await page.keyboard.press('e')
  await click(/Buy · .*2 coins/)
  await expect(page.getByRole('dialog')).toContainText('went straight into the café basket')
  await saveReload()
  await expect(page.getByRole('button', { name: /Buy · .*2 coins/ })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.keyboard.press('g')
  await click(/Walk to Bookbinder’s home/)
  await expect(page.getByRole('dialog')).toContainText('Out for the day', { timeout: 19000 })
  await click(/Read a letter from the lake/)
  await expect(page.getByRole('dialog')).toContainText('I’ll be waving')
  await click(/Step inside/)
  await expect(page.locator('[data-interior="binderHome"]')).toBeVisible()
})

test('the striped canopy itself opens the seasonal cart on the flat map', async ({ page }) => {
  const delivered = page.waitForResponse(
    (response) => response.url().endsWith('growth-market-summer.webp') && response.ok(),
  )
  await arrive(page, 'camphor', true)
  await delivered
  const canvas = page.locator('canvas')
  const box = (await canvas.boundingBox())!
  await page.evaluate(async () => {
    const canopy = new Image()
    canopy.src = '/art/growth-market-summer.webp'
    await canopy.decode()
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  // Phaser uses a double-resolution canvas for its flat sprites.
  await canvas.click({ position: { x: (box.width * 749) / 1920, y: (box.height * 607) / 1080 } })
  await expect(page.locator('.page-camphor')).toContainText('Chilled lotus seeds')
})

for (const flat of [false, true]) {
  test(
    'click the summer skiff beside the north pier in ' + (flat ? 'flat' : '3D'),
    async ({ page }) => {
      const basket =
        flat && page.waitForResponse((r) => r.url().endsWith('/shore-pods-unload.webp') && r.ok())
      await arrive(page, 'northFerry', flat)
      if (basket) await (await basket).finished()
      const canvas = page.locator('canvas')
      const box = (await canvas.boundingBox())!
      // The middle basket is over open water, outside the ferry's normal hit area.
      await expect(async () => {
        await canvas.click({
          position: { x: box.width * 0.33, y: box.height * 0.495 },
          timeout: 1200,
        })
        await expect(page.getByRole('button', { name: /Buy lotus seeds/ })).toBeVisible({
          timeout: 1200,
        })
      }).toPass({ timeout: 9000 })
      await expect(page.getByRole('button', { name: /Listen to the oars/ })).toBeVisible()
    },
  )
}
