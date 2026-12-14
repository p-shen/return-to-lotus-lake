import { test, expect } from '@playwright/test'
test('walk, inspect and resume', async ({ page, browserName }) => {
  page.on('pageerror', console.error)
  await page.goto('/')
  await page.getByRole('button', { name: /Take the apron/ }).click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('footer')).toBeInViewport({ ratio: 1 })
  await expect(page.getByText('Opening the courtyard…')).toHaveCount(0)
  await page.keyboard.down('d')
  await page.getByRole('button', { name: /Courtyard tables/ }).click()
  await page.keyboard.up('d')
  await expect(page.getByRole('dialog')).toContainText('Four seats')
  const time = page.locator('time')
  const before = await time.innerText()
  await page.waitForTimeout(1700)
  await expect(time).toHaveText(before)
  await page.keyboard.press('Escape')
  await expect(time).not.toHaveText(before)
  // Chromium supports a real tab switch once forced focus is disabled. The
  // other headless engines keep both pages foregrounded, so exercise their DOM
  // visibility handler explicitly and restore the native property afterwards.
  if (browserName === 'chromium') {
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setFocusEmulationEnabled', { enabled: false })
    const other = await page.context().newPage()
    await other.bringToFront()
  } else {
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
  }
  await page.waitForFunction(() => document.hidden || !document.hasFocus(), undefined, {
    timeout: 2500,
    polling: 100,
  })
  const paused = await time.innerText()
  await page.waitForTimeout(1800)
  await expect(time).toHaveText(paused, { timeout: 500 })
  if (browserName === 'chromium') await page.bringToFront()
  else
    await page.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden')
      document.dispatchEvent(new Event('visibilitychange'))
    })
  await expect(time).not.toHaveText(paused)
  await page.screenshot({ path: 'test-results/tables.png' })
})
