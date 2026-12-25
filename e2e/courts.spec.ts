import { expect, test, type Page } from '@playwright/test'
import { player } from './player'

async function start(page: Page) {
  await page.goto('/?town')
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', 'Summer · Lotus Lake town', {
    timeout: 14000,
  })
  return async (name: string) => {
    await page.keyboard.press('g')
    await page.getByRole('button', { name: 'Walk to ' + name, exact: true }).click()
    await page.getByRole('dialog').waitFor({ timeout: 45000 })
  }
}

test('a sheet in the yard becomes the cinema screen and the brewer opens the orchard', async ({
  page,
}) => {
  test.setTimeout(125000)
  const walk = await start(page)
  const { click, leave, saveReload } = player(page)
  const scene = page.getByRole('dialog')
  await walk('Drying yard')
  await click(/Mend the little tear/)
  await expect(scene).toContainText('Linen gate')
  await saveReload()
  await click(/Through the gate to the cinema/)
  await expect(scene).toContainText('Rehearsal', { timeout: 26000 })
  await click(/Let it pour/)
  await leave()
  await click(/^Home$/)
  await click(/Wait for lanterns/)
  await page.keyboard.press('e')
  await expect(scene).toContainText('red fish')
  await leave()
  await walk('Brew house')
  await click(/Try the cloudy/)
  await click(/Through the Pear gate/)
  await expect(page.locator('.page-allotment')).toBeVisible({ timeout: 18000 })
})
test('save mid-crossing and sit with the breakfast family at supper', async ({ page }) => {
  test.setTimeout(105000)
  const walk = await start(page)
  const { click, leave, saveReload } = player(page)
  const scene = page.getByRole('dialog')
  await walk('North ferry')
  await click(/Buy lotus seeds/)
  await expect(scene).toContainText('1 in stock')
  await saveReload()
  await expect(scene).toContainText('1 in stock')
  await click(/Fold a paper boat/)
  await expect(page.locator('.crossing')).toContainText('Southbound')
  await saveReload()
  await expect(scene).toContainText('Back on dry land', { timeout: 15000 })
  await click(/Walk to Lan’s/)
  await expect(scene).toContainText('Sit by the basket', { timeout: 30000 })
  await click(/Sit by the basket/)
  await leave()
  await click(/^Home$/)
  await click(/Wait for lanterns/)
  await page.keyboard.press('e')
  await expect(scene).toContainText('Your seat is saved')
  await click(/Sit with the family/)
  await expect(scene).toContainText('green ends')
  await saveReload()
  await expect(scene).toContainText('green ends')
})
