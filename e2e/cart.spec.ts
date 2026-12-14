import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('a shop that skipped the pond can buy summer lotus seeds and sell the cakes, including the supplier cost', async ({
  page,
}) => {
  test.setTimeout(50000)
  const { explore, across, leave } = neighbors(page)
  const { click, visit, wait, saveReload } = player(page)
  await explore()
  await across()
  await visit('supplier')
  await click(/Buy flour/i)
  await click(/Buy lotus seeds/i)
  await expect(page.getByRole('dialog')).toContainText('1 batch in the pantry')
  await leave()
  await visit('counter')
  await click(/Town breakfasts/)
  await click(/Learn lotus seed cake/)
  await click(/Divide the dough/)
  await click(/Add lotus seeds/)
  await click(/Record and bake/)
  await saveReload()
  await wait()
  await click(/Breakfast counter/)
  await page.getByText(/Preparation shelf/).click()
  await expect(page.getByRole('dialog')).toContainText(/cart filling · 2 cost each/i)
  await click(/Plan service/)
  await page.getByLabel('Tea quantity').selectOption('0')
  await page.getByLabel('Service period').selectOption('afternoon')
  await expect(page.getByRole('region', { name: 'Service estimate' })).toContainText(
    /14 sales · 4 ingredients/,
  )
  await click(/Open at/)
  await wait()
  await click(/Accept ticket/)
  await click(/Pack 1/)
  await click(/Hand over/)
  await click(/^Ledger$/)
  await expect(page.getByRole('dialog')).toContainText('Book club')
  await expect(page.getByRole('dialog')).toContainText('Cost 2')
})
