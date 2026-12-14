import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('the plan names the work left for the proprietor. Waiting pauses at the hour handover before a late customer', async ({
  page,
}) => {
  test.setTimeout(59000)
  const { explore, across, leave } = neighbors(page)
  const { visit, click, wait, saveReload } = player(page)
  await explore()
  await across()
  await visit('supplier')
  for (let i = 0; i < 3; i++) await click(/Buy prepared tea/i)
  await leave()
  await visit('counter')
  await click(/Plan service/)
  await page.getByLabel('Service length').selectOption('120')
  await page.getByLabel('Counter coverage').selectOption('hour')
  const quote = page.getByRole('region', { name: 'Service estimate' })
  await expect(quote).toContainText('Return for 1 ticket after the first hour')
  await click(/Open at/)
  await visit('garden')
  await leave()
  for (let i = 0; i < 12; i++) {
    if (await page.getByText(/Your turn/).isVisible()) break
    await wait()
  }
  await expect(page.locator('time')).toHaveText('08:00')
  await expect(page.getByText(/Your turn/)).toBeVisible()
  await saveReload()
  await visit('counter')
  await wait()
  await expect(page.getByText(/Market porter/)).toBeVisible()
  await click(/Accept ticket/)
  await click(/Brew house tea/i)
  await wait()
  await click(/Hand over/)
  await click(/^Ledger$/)
  await expect(page.getByRole('dialog')).toContainText('Market porter')
  await expect(page.getByRole('dialog')).toContainText('Assistant wages')
})
