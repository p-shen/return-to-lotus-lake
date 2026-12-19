import { expect, test } from '@playwright/test'
import { player } from './player'

test('walk the bridges, share tea, and come back to the same table after a reload', async ({
  page,
}) => {
  test.setTimeout(95000)
  const { click, button, leave, saveReload, rest } = player(page)
  const canvas = page.locator('canvas')
  const shot = (id: string) => page.screenshot({ path: 'test-results/town-' + id + '.png' })
  await page.goto('/?town')
  await expect(canvas).toHaveAttribute('aria-label', 'Summer · Lotus Lake town', { timeout: 12000 })
  await page.keyboard.down('a')
  await expect(button(/^E\s*Old camphor/)).toBeVisible({ timeout: 8000 })
  await page.keyboard.up('a')
  await page.keyboard.press('e')
  await click(/Take the red pieces/)
  await expect(page.getByRole('dialog')).toContainText('cannon')
  await leave()
  await page.keyboard.press('g')
  await expect(page.locator('.atlas-pin')).toHaveCount(32)
  await expect(button(/Walk to Willow promenade/)).toBeVisible()
  await page.locator('.atlas img').evaluate((i: HTMLImageElement) => i.decode())
  await button(/Walk to Tea island/).hover()
  await expect(page.locator('.atlas-copy h3')).toHaveText('Tea island')
  await shot('atlas')
  const time = page.locator('header time')
  const paused = await time.innerText()
  await page.setViewportSize({ width: 960, height: 600 })
  await click(/Walk to Tea island/)
  await expect(time).not.toHaveText(paused)
  await expect(page.locator('.page-teaIsle')).toBeVisible({ timeout: 35000 })
  await click(/Watch the float/)
  await expect(page.getByRole('dialog')).toContainText('perfectly round lotus leaf')
  await shot('visit')
  await saveReload()
  await expect(page.getByRole('dialog')).toContainText('perfectly round lotus leaf')
  await leave()
  await expect(page.locator('.date strong')).toHaveText('Tea island')
  await shot('island')
  await rest()
  await expect(button(/Close view/)).toBeVisible()
  await page.keyboard.press('v')
  await expect(canvas).toHaveAttribute('aria-label', /Breakfast courtyard/)
  await page.keyboard.press('g')
  await click(/Whole town/)
  await expect(page.locator('.town-book')).toBeVisible()
  await click(/Walk to Breakfast counter/)
  await expect(page.locator('.page-counter')).toBeVisible()
  await leave()
  await click(/^Home$/)
  await click(/Wait for lanterns/)
  await expect(time).toContainText('19:')
  await shot('night')
})

test('the town changes with the calendar while preserving the same address', async ({ page }) => {
  test.setTimeout(70000)
  const { rest } = player(page)
  for (const season of ['summer', 'autumn', 'winter', 'spring']) {
    const art = '/art/lotus-town' + (season === 'summer' ? '' : '-' + season) + '.webp'
    const loaded = page.waitForResponse((r) => r.url().endsWith(art) && r.ok(), { timeout: 25000 })
    if (season === 'summer') await page.goto('/?town&view=flat')
    for (let i = 0; i < (season === 'summer' ? 1 : 8); i++) await rest()
    await loaded
    await expect(page.locator('canvas')).toHaveAttribute(
      'aria-label',
      new RegExp(season + ' · Lotus Lake town', 'i'),
    )
    await expect(page.locator('.date strong')).toHaveText('Breakfast courtyard')
    await page.screenshot({ path: 'test-results/town-' + season + '.png' })
  }
})

test('walk into town from the family supper save and find a neighbor on the square', async ({
  page,
}) => {
  test.setTimeout(50000)
  const { click, leave, saveReload } = player(page)
  await page.goto('/')
  await click(/^Pause$/)
  await page.getByLabel('Import save').setInputFiles('test/fixtures/v1-meal.json')
  await click(/Restore this save/)
  await click(/^Continue$/)
  await click(/Linger/)
  await click(/Rest until/)
  await click(/^Home$/)
  await click(/Walk into town/)
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', 'Summer · Lotus Lake town')
  await page.keyboard.press('g')
  await click(/Walk to Old camphor/)
  await page.locator('.page-camphor').waitFor({ timeout: 24000 })
  await click(/quiet side/)
  await leave()
  await saveReload()
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog')).toContainText('melon seeds')
})
