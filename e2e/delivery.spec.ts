import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('a supplier visit opens a voluntary morning delivery with a visible price and cancellation', async ({
  page,
}) => {
  const { explore, across } = neighbors(page)
  const { click, visit, leave, saveReload } = player(page)
  const sheet = page.getByRole('dialog')
  await explore()
  await across()
  await click(/^Home$/)
  await expect(sheet.getByRole('heading', { name: 'At home' })).toBeVisible()
  await leave()
  await visit('supplier')
  await expect(sheet).not.toContainText('Standing order')
  await click(/Draw the first stop/)
  await expect(sheet).toContainText('standing order')
  await leave()
  await click(/Supplier/)
  await page.locator('summary').filter({ hasText: 'Standing order' }).click()
  await click(/Start deliveries · Household breakfast/)
  await expect(sheet).toContainText(
    'Tomorrow at 06:00 · 1 × Tuanzi kit, 1 × Prepared tea · −9 coins',
  )
  await leave()
  await click(/^Home$/)
  await saveReload()
  await expect(sheet).toContainText(
    'Tomorrow at 06:00 · 1 × Tuanzi kit, 1 × Prepared tea · −9 coins',
  )
  await click(/Rest until/)
  await click(/^Ledger$/)
  await expect(sheet).toContainText('Morning delivery · 1 × Tuanzi kit, 1 × Prepared tea')
  await expect(sheet).toContainText('80 coins')
  await leave()
  await click(/^Home$/)
  await expect(sheet).toContainText('No charge tomorrow')
  await click(/Cancel standing order/)
  await expect(sheet).not.toContainText('Morning delivery')
  await click(/Rest until/)
  await expect(page.locator('header .cash')).toHaveText('80')
})
