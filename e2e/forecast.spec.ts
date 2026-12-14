import { test, expect } from '@playwright/test'
import { player } from './player'
test('explain the effect of prices, quantities and the wage before committing', async ({
  page,
}) => {
  test.setTimeout(65000)
  const { recruit, click, button } = player(page)
  await page.setViewportSize({ width: 1280, height: 720 })
  await recruit()
  await expect(button(/Open at/)).toBeInViewport({ ratio: 1, timeout: 1500 })
  const quote = page.getByRole('region', { name: 'Service estimate' })
  await expect(quote).toContainText('3 tickets')
  await expect(quote).toContainText('+8 after costs')
  await page.getByLabel('Tuanzi quantity').selectOption('2')
  await page.getByLabel('Tea quantity').selectOption('0')
  await expect(quote).toContainText('−2 after costs')
  await page.getByLabel('Tuanzi price').selectOption('1')
  await quote.getByText('Visitor preferences').click()
  await expect(quote).toContainText('mild')
  await expect(quote).toContainText('two tuanzi')
  await expect(button(/Open at/)).toBeEnabled()
  await page.screenshot({ path: 'test-results/forecast.png' })
  await click(/Open at/)
  await click(/Wait until/)
  await expect(page.getByText(/Household.*two tuanzi/)).toBeVisible()
})

test('the opening board counts a steamer due before breakfast without finishing it early', async ({
  page,
}) => {
  const { start, click, button, wait } = player(page)
  await start()
  await click(/Breakfast counter/)
  await click(/Steam 4/)
  await click(/Breakfast counter/)
  await click(/Plan service/)
  await page.getByLabel('Tea quantity').selectOption('0')
  const board = page.getByRole('dialog')
  await expect(board).toContainText('Tuanzi · 4')
  await expect(board).toContainText('0 now · 4 by 07:00')
  await expect(button(/Open at 07:00/)).toBeEnabled()
  await expect(page.getByRole('region', { name: 'Service estimate' })).toContainText('3 tickets')
  await page.keyboard.press('Escape')
  await expect(board).toContainText(/Grandma’s tuanzi · ready at 06:2/)
  await click(/Plan service/)
  await click(/Open at 07:00/)
  await wait()
  await expect(page.getByText(/2 × Grandma’s tuanzi/)).toBeVisible()
})
