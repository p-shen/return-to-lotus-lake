import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('recruit and teach the morning cook, send for a batch down the lane and pay both staff for real work', async ({
  page,
}) => {
  test.setTimeout(72000)
  const { explore, go, leave, across } = neighbors(page)
  const { visit, click, wait, saveReload } = player(page)
  const dialog = page.getByRole('dialog')
  await explore()
  await go('bindery')
  await click(/Hire the cook/)
  await click(/Teach pan-fried tuanzi/i)
  await click(/Teach light scallion bun/i)
  await saveReload()
  await expect(dialog).toContainText('Two methods')
  await leave()
  await across()
  await visit('supplier')
  await click(/Buy tuanzi kit/i)
  await leave()
  await visit('counter')
  await click(/Plan service/)
  await page.getByLabel('Counter coverage').selectOption('full')
  await click(/Open at/)
  await across()
  await click(/^Ledger$/)
  await click(/Ask the cook/)
  await click(/Make pan-fried tuanzi/i)
  await expect(page.getByText(/Cook · Pan-fried tuanzi/)).toBeVisible()
  await saveReload()
  await go('landing')
  await expect(dialog).toContainText('Boat landing')
  await leave()
  for (let i = 0; i < 12; i++) {
    if (!(await page.getByRole('button', { name: /Wait until/ }).isVisible())) break
    await wait()
  }
  await click(/^Ledger$/)
  await expect(dialog).toContainText(/Neighbor .*pan-fried/)
  await expect(dialog).toContainText('Cook · Canal lane')
  await expect(dialog).toContainText('Assistant · Boat landing')
  await expect(dialog).toContainText('Wages paid −14')
  await page.screenshot({ path: 'test-results/kitchen-team.png' })
})
