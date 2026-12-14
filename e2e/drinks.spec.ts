import { test, expect } from '@playwright/test'
import { player } from './player'
import { neighbors } from './town'

test('two rests in paper, a choice of house teas, one trained service', async ({ page }) => {
  test.setTimeout(56000)
  const { explore, go, leave, across } = neighbors(page)
  const { click, visit, saveReload, wait } = player(page)
  await explore()
  await go('allotment')
  await click(/Pick tea leaves/)
  await leave()
  await across()
  await visit('counter')
  await click(/^Workshop$/)
  await click(/Learn yellow tea/)
  await click(/Spread the leaves/)
  await click(/Cool and partly dry/)
  await expect(page.getByRole('button', { name: /Wrap for the first yellowing/ })).toBeVisible({
    timeout: 1600,
  })
  await click(/Wrap for the first yellowing/)
  await saveReload()
  await page.screenshot({ path: 'test-results/tea-guide.png' })
  await click(/second yellowing/i)
  await click(/Finish drying and sort/)
  await click(/Record and start/)
  await wait()
  await click(/Breakfast counter/)
  await click(/Staff & training/)
  await click(/Teach Yellow tea/)
  await click(/Plan service/)
  await page.getByLabel('Service period').selectOption('afternoon')
  await page.getByLabel('Tea on the menu').selectOption('yellowTea')
  await page.getByLabel('Counter coverage').selectOption('full')
  await expect(page.getByRole('dialog')).toContainText('Yellow tea · 4')
  await click(/Open at/)
  await across()
  for (let i = 0; i < 5; i++) {
    if (await page.getByText(/1 paid/).isVisible()) break
    await wait()
  }
  await click(/Ledger/)
  await expect(page.getByRole('dialog')).toContainText(/Visitor • Yellow tea/)
  await expect(page.getByRole('dialog')).toContainText(/Assistant · Canal lane · Cost 0.5/i)
})
