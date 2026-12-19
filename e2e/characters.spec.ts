import { test, expect } from '@playwright/test'
import { ranked, ballots } from '../src/square/characters/ballots'
import { designs } from '../src/square/characters/designs'

test('the three independent ballots rank each of ten designs once', () => {
  for (const b of Object.values(ballots))
    expect([...b].sort()).toEqual(designs.map((d) => d.id).sort())
  expect(ranked.slice(0, 3).map((d) => [d.name, d.score])).toEqual([
    ['First Shift', 29],
    ['East Pier Denim', 24],
    ['After Hours', 23],
  ])
})
test('inspect ten casts, compare the town view and remember a local favorite independently of saves', async ({
  page,
}) => {
  test.setTimeout(90000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/?view=characters')
  const cards = page.locator('article')
  await expect(cards).toHaveCount(3)
  await page.getByText('See all 10 looks').click()
  await expect(cards).toHaveCount(10)
  for (const title of ['Town · 49°', 'Portrait']) {
    await page.getByRole('button', { name: title, exact: true }).click()
    await cards
      .locator('img')
      .evaluateAll(async (list) =>
        Promise.all(list.map((img) => (img as HTMLImageElement).decode())),
      )
  }
  await page.getByRole('button', { name: 'Inspect ' + ranked[0].name, exact: true }).click()
  const dialog = page.getByRole('dialog')
  const canvas = dialog.locator('canvas')
  await expect(canvas).toBeVisible()
  const front = await canvas.screenshot()
  await dialog.getByText('Turn 90°').click()
  expect((await canvas.screenshot()).equals(front)).toBe(false)
  await dialog.getByText('Front').click()
  await dialog.getByText('Walk', { exact: true }).click()
  await expect(dialog.getByText('Pause')).toBeVisible()
  await dialog.getByText('Town · 49°').click()
  for (const d of ranked) {
    await expect(dialog.locator('h2')).toHaveText(d.name)
    await expect(page).toHaveURL(new RegExp('cast=' + d.id))
    await page.keyboard.press('ArrowRight')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(dialog.getByText('Next →')).toBeInViewport()
  await dialog.getByRole('button', { name: 'Favorite ' + ranked[0].name }).click()
  await page.reload()
  await expect(dialog.getByRole('button', { name: 'Favorite ' + ranked[0].name })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => indexedDB.databases())).toEqual([])
  expect(errors).toEqual([])
})
test('all the stills remain available without WebGL 2', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/?view=characters&cast=street')
  const viewer = page.getByRole('dialog')
  await expect(viewer).toContainText('WebGL 2 unavailable')
  await viewer.getByText('Town · 49°').click()
  await expect(viewer.locator('img')).toHaveAttribute('src', '/characters/street-town.webp')
  await viewer.locator('img').evaluate((img: HTMLImageElement) => img.decode())
})
