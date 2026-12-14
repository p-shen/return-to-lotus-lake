import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('a covered holiday afternoon fills the four seats and the fifth customer buys takeaway', async ({
  page,
}) => {
  test.setTimeout(66000)
  const { explore, rest, leave } = neighbors(page)
  const { visit, click, wait, saveReload } = player(page)
  await explore()
  for (let i = 0; i < 6; i++) await rest()
  await visit('supplier')
  await click(/Buy tuanzi kit/i)
  await click(/Buy tuanzi kit/i)
  await leave()
  await visit('counter')
  await click(/Steam 4/)
  await click(/Breakfast counter/)
  await click(/Pan-fry 4/)
  await wait()
  await wait()
  await click(/Breakfast counter/)
  await click(/Plan service/)
  await expect(page.getByRole('dialog')).toContainText('household’s holiday guest')
  await page.getByLabel('Service period').selectOption('afternoon')
  await page.getByLabel('Counter coverage').selectOption('full')
  await page.getByLabel('Tea quantity').selectOption('0')
  await expect(page.getByRole('dialog')).toContainText('6 tickets')
  await click(/Open at/)
  await visit('garden')
  await leave()
  for (let i = 0; i < 14; i++) {
    if ((await page.locator('time').innerText()) >= '13:21') break
    await wait()
  }
  await expect(page.getByText(/4 paid/)).toBeVisible()
  await expect(page.locator('time')).toHaveText(/^13:2[23]$/)
  await page.screenshot({ path: 'test-results/full.png' })
  await click(/^Ledger$/)
  await page.getByText('Today’s visitors').click()
  await expect(page.getByRole('dialog')).toContainText('Full · takeaway')
  await saveReload()
  await leave()
  while (await page.getByRole('button', { name: /Wait until/ }).isVisible()) await wait()
  await click(/^Ledger$/)
  await expect(page.getByRole('dialog')).toContainText(/6 paid · 36 coins/)
  await expect(page.getByRole('dialog')).toContainText('pan-fried')
})
