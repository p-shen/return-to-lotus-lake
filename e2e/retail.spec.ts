import { test, expect } from '@playwright/test'
import { player } from './player'
import { neighbors } from './town'

test('make preserves, label a pair, then sell one jar to a homebound passenger', async ({
  page,
}) => {
  test.setTimeout(60000)
  const { explore, go, leave, across } = neighbors(page)
  const { click, button, visit, saveReload, wait } = player(page)
  await explore()
  await go('allotment')
  await click(/Pick pears/)
  await leave()
  await across()
  await visit('counter')
  await click(/^Workshop$/)
  await click(/Learn pear preserves/)
  await click(/Slice the pears/)
  await click(/Set out two jars/)
  await click(/Record and start/)
  await wait()
  await click(/Breakfast counter/)
  await click(/Town breakfasts/)
  await expect(button(/Learn pear preserve jar/)).toBeEnabled({ timeout: 1500 })
  await click(/Learn pear preserve jar/)
  await click(/Label both jars/)
  await saveReload()
  await click(/Tie the covers/)
  await page.screenshot({ path: 'test-results/retail.png' })
  await click(/Record and wrap/)
  await wait()
  await click(/Breakfast counter/)
  await click(/Plan service/)
  await page.getByLabel('Service period').selectOption('afternoon')
  await page.getByLabel('Tea quantity').selectOption('0')
  await expect(page.getByRole('dialog')).toContainText('Pear preserve jar · 2')
  await expect(page.getByRole('dialog')).toContainText('1 ticket')
  await click(/Open at/)
  for (let i = 0; i < 4; i++) await wait()
  await expect(page.getByText('Homebound passenger · Takeaway')).toBeVisible()
  await click(/Accept ticket/)
  await click(/Pack 1 · Pear preserve jar/)
  await click(/Hand over/)
  await click(/Ledger/)
  await expect(page.getByRole('dialog')).toContainText(
    'Homebound passenger • 1 × Pear preserve jar',
  )
})
