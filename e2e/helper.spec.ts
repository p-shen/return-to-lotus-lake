import { test, expect } from '@playwright/test'
import { player } from './player'
test('leave the counter before a household arrives and verify a real assistant receipt after reload', async ({
  page,
}) => {
  test.setTimeout(105000)
  const { click, recruit, visit, leave, saveReload } = player(page)
  await recruit()
  await page.screenshot({ path: 'test-results/coverage.png' })
  await click(/Open at/)
  await visit('bench')
  const clock = page.locator('time')
  const before = await clock.innerText()
  expect(before < '07:05').toBe(true)
  await page.waitForTimeout(1800)
  await expect(clock).toHaveText(before)
  await leave()
  await expect(page.getByText(/House tea · ready at/)).toBeVisible({ timeout: 21000 })
  await expect(page.getByText(/2 portions free · 0 paid/)).toBeVisible()
  await page.screenshot({ path: 'test-results/away.png' })
  await saveReload()
  await expect(page.getByText(/Covered · 2 portions free · 1 paid/)).toBeVisible({ timeout: 15000 })
  await click(/Ledger/)
  const report = page.getByRole('dialog')
  await expect(report).toContainText('Assistant · Lakeside bench')
  await expect(report).toContainText('2 × Grandma’s tuanzi · House tea')
  await expect(report).toContainText('15 coins')
})
