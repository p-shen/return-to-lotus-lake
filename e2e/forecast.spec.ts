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
