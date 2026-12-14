import { expect, test } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('choose a story for the ferry book, keep meeting as friends and find the bookbinder at the bridge', async ({
  page,
}) => {
  test.setTimeout(72000)
  const { explore, go, rest, across, leave } = neighbors(page)
  const { click, saveReload } = player(page)
  await explore()
  const meet = async () => {
    await go('bindery')
    await expect(page.getByRole('button', { name: /Talk to the bookbinder/ })).toBeVisible({
      timeout: 1700,
    })
    await click(/Talk to the bookbinder/)
  }
  const tomorrow = async (record = false) => {
    await leave()
    if (record) await page.screenshot({ path: 'test-results/residents.png' })
    await rest()
    await across()
    await meet()
  }
  await meet()
  await click(/Sort the ferry slips/)
  await tomorrow(true)
  await click(/First breakfast on shore/)
  await saveReload()
  await expect(page.getByRole('dialog')).toContainText('breakfast')
  await tomorrow()
  await click(/Open the finished book/)
  await expect(page.getByRole('dialog')).toContainText(/basket/)
  await tomorrow()
  await click(/Spend time as friends/)
  await expect(page.getByRole('dialog')).toContainText('Friends')
  await leave()
  await click(/Home/)
  await click(/Wait for lanterns/)
  await go('bridge')
  await expect(page.getByRole('dialog')).toContainText('Bookbinder')
})

import { wedding } from './house'
test('choose marriage explicitly and meet again at work', async ({ page }) => {
  test.setTimeout(108000)
  await wedding(page)
  const { across, go } = neighbors(page)
  const { click } = player(page)
  await across()
  await go('landing')
  await click(/Talk to the boatwright/)
  await expect(page.getByRole('dialog')).toContainText(/Married/)
  await expect(page.getByRole('dialog')).toContainText(/market/)
})
