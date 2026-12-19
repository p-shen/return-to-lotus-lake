import { expect, test } from '@playwright/test'
import { player } from './player'
import { flavors, recommended } from '../src/square/flavors'

test('ten art directions share the same square and open the selected live game', async ({
  page,
}) => {
  test.setTimeout(80000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/?view=3d&flavors')
  const dialog = page.locator('dialog.studies')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('h2')).toHaveText('Lotus Porcelain')
  await expect(dialog.locator('.study-grid button')).toHaveCount(10)
  await expect(dialog.locator('.study-grid button').first()).toHaveAttribute('aria-pressed', 'true')
  for (const f of flavors) {
    await dialog.getByRole('button', { name: new RegExp(f.name) }).click()
    await expect(dialog.locator('h2')).toHaveText(f.name)
    await dialog.locator('.study-scene').evaluate((img: HTMLImageElement) => img.decode())
  }
  await dialog.getByRole('button', { name: 'Walk the square' }).click()
  await expect(page).toHaveURL(/flavor=plum/)
  await page.keyboard.press('c')
  for (const f of flavors) {
    await page.keyboard.press(']')
    await expect(page.locator('.study-open')).toContainText(f.name)
    await expect(page.getByText('67°')).toBeVisible()
  }
  await page.keyboard.press('f')
  await dialog.getByRole('button', { name: /Lotus Porcelain/ }).click()
  await expect(dialog.getByRole('link', { name: /Play story/ })).toHaveAttribute(
    'href',
    /flavor=lotus/,
  )
  await expect(await page.evaluate(() => indexedDB.databases())).toEqual([])
  await dialog.getByRole('link', { name: /Explore town/ }).click()
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('aria-description', /Lotus Porcelain .*town in 3D/, {
    timeout: 16000,
  })
  // Pick the chess player in the live game by his projected body.
  await canvas.click({ position: { x: 378, y: 340 } })
  await expect(page.getByRole('dialog', { name: 'Talking to Chess player' })).toBeVisible({
    timeout: 10000,
  })
  await player(page).click(/Visit Old camphor/)
  await expect(page.locator('.page-camphor')).toBeVisible({ timeout: 14000 })
  await player(page).click(/Take the red pieces/)
  await expect(page.getByRole('dialog')).toContainText('cannon')
  await player(page).leave()
  for (const [key, region] of [
    ['m', 'courtyard'],
    ['m', 'canal'],
    ['b', 'market'],
    ['v', 'town'],
  ]) {
    await page.keyboard.press(key)
    await expect(canvas).toHaveAttribute('aria-description', new RegExp(region + ' in 3D'), {
      timeout: 10000,
    })
  }
  expect(errors).toEqual([])
})

test('3D courtyard uses the story, garden, and save slot', async ({ page }) => {
  test.setTimeout(50000)
  const { click, saveReload } = player(page)
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  await click(/Take the apron/)
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('aria-description', /Lotus Porcelain .*courtyard in 3D/)
  await page.screenshot({ path: 'test-results/lotus-courtyard.png' })
  await canvas.click({ position: { x: 1066, y: 347 } })
  await expect(page.getByRole('dialog')).toContainText('Scallion beds', { timeout: 13000 })
  await saveReload()
  await expect(page.getByRole('dialog')).toContainText('Scallion beds')
  expect(recommended).toBe('indigo')
})
