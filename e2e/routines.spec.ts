import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('join Grandma and her friends, take a quiet midday break and hear about the assistant’s plans after work', async ({
  page,
}) => {
  test.setTimeout(63000)
  const { explore, go, rest, leave, across } = neighbors(page)
  const { click, saveReload } = player(page)
  const dialog = page.getByRole('dialog')
  await explore()
  await go('bridge')
  await click(/Follow the old footpath/)
  await saveReload()
  await expect(dialog).toContainText('apron')
  await leave()
  await page.screenshot({ path: 'test-results/bridge-walk.png' })
  await rest()
  await click(/^Home$/)
  await click(/Wait for lunch/)
  const canvas = page.locator('canvas')
  const box = (await canvas.boundingBox())!
  await canvas.click({ position: { x: (box.width * 634) / 960, y: (box.height * 328) / 540 } })
  await expect(dialog).toContainText('Grandma', { timeout: 8000 })
  await click(/Spend time with Grandma/)
  await expect(dialog).toContainText('footpath')
  await leave()
  await page.screenshot({ path: 'test-results/midday.png' })
  await click(/^Home$/)
  await click(/Wait for lanterns/)
  await across()
  await go('bindery')
  await click(/Read the first page/)
  await expect(dialog).toContainText('cinema')
  await leave()
  await go('landing')
  await click(/Count the baskets/)
  await expect(dialog).toContainText('basket')
})
