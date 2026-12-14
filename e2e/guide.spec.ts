import { expect, test } from '@playwright/test'
import { player } from './player'
import { neighbors } from './town'

test('a keyboard walk from the guide uses real time, and the guide can be saved', async ({
  page,
}) => {
  const { start, button, saveReload } = player(page)
  await start()
  await page.keyboard.press('g')
  const here = page.getByRole('dialog')
  await expect(here).toContainText('Courtyard map')
  await expect(button(/Walk to Breakfast counter/)).toBeFocused()
  const time = page.locator('header time')
  const paused = await time.innerText()
  await saveReload()
  await expect(here).toContainText('Courtyard map')
  await expect(time).toHaveText(paused)
  await page.keyboard.press('Tab')
  await expect(button(/Walk to Kitchen garden/)).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(button(/Walk to Breakfast counter/)).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(here).toHaveCount(0)
  await expect(button(/Harvest north/)).toBeVisible({ timeout: 12000 })
  await expect(time).not.toHaveText(paused)
  await page.keyboard.press('Escape')
  await expect(button(/Kitchen garden/)).toBeFocused()
  await page.keyboard.press('g')
  await expect(here).toContainText('You’re at the kitchen garden')
  await page.keyboard.press('Escape')
  await expect(here).toHaveCount(0)
})

test('the map on a small laptop follows residents across town and throughout the day', async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 600 })
  const { explore, leave } = neighbors(page)
  const { click, button } = player(page)
  await explore()
  await click(/Guide & map/)
  const here = page.getByRole('dialog')
  await expect(here).toContainText('Canal map')
  await expect(button(/Walk to Stone bridge/)).toContainText('Grandma')
  await expect(button(/Walk to Boat landing/)).toContainText('Boatwright')
  await expect(button(/Walk to Bookbindery/)).toContainText('Bookbinder')
  const boxes = await here
    .getByRole('button', { name: /Walk to/ })
    .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().toJSON()))
  expect(boxes.length).toBe(5)
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1))
      expect(a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left).toBe(
        true,
      )
  }
  await here.locator('.walk-map img').evaluate((image: HTMLImageElement) => image.decode())
  await page.screenshot({ path: 'test-results/guide.png' })
  await click(/Walk to Stone bridge/)
  await expect(here).toContainText('The walking club')
  await leave()
  await page.keyboard.press('m')
  await click(/^Home$/)
  await click(/Wait for lunch/)
  await click(/Guide & map/)
  await expect(button(/Walk to Courtyard tables/)).toContainText('Grandma')
  await here.locator('.walk-map img').evaluate((image: HTMLImageElement) => image.decode())
  await page.screenshot({ path: 'test-results/guide-yard.png' })
  expect(await here.evaluate((d) => d.scrollHeight - d.clientHeight)).toBe(0)
})
