import { test, expect } from '@playwright/test'

test('promise three portions, sleep, and honor a price-locked pickup with the board switched off', async ({
  page,
}) => {
  test.setTimeout(85000)
  const button = (name: RegExp) => page.getByRole('button', { name })
  const click = (name: RegExp) => button(name).click({ timeout: 9500 })
  await page.goto('/')
  await click(/Take the apron/)
  const box = (await page.locator('canvas').boundingBox())!
  const go = async (x: number, y: number) =>
    page
      .locator('canvas')
      .click({ position: { x: (box.width * x) / 960, y: (box.height * y) / 540 } })
  for (let i = 0; i < 2; i++) {
    await click(/Breakfast counter/)
    if (i === 0) {
      await click(/Steam 4/)
      await click(/Wait until/)
      await click(/Breakfast counter/)
    }
    await click(/Plan service/)
    await click(/Open at/)
    await click(/Wait until/)
    await click(/Accept ticket/)
    await click(/Pack 2/)
    await click(/Brew house tea/i)
    await click(/Wait until/)
    await click(/Hand over/)
    if (!i) {
      await click(/Close after/)
      await click(/^Home$/)
      await click(/Rest until/)
    }
  }
  await click(/Breakfast counter/)
  await click(/Close service/)
  await go(92, 362)
  await click(/Buy tuanzi kit/i)
  await page.keyboard.press('Escape')
  await go(220, 240)
  await click(/Steam 4/)
  await click(/Wait until/)
  await click(/Breakfast counter/)
  await expect(page.getByRole('dialog')).toContainText('guest')
  await click(/Promise 3/)
  await expect(page.getByRole('dialog')).toContainText('3 promised · 1 free')
  await page.keyboard.press('Escape')
  await click(/^Home$/)
  await click(/Rest until/)
  await click(/Breakfast counter/)
  await click(/Plan service/)
  await page.getByLabel(/Tuanzi quantity/i).selectOption('0')
  await page.screenshot({ path: 'test-results/plan.png' })
  await click(/Open at/)
  await click(/Wait until/)
  await click(/Accept ticket/)
  await click(/Pack 3/)
  await click(/Hand over · \+18/)
  await click(/Ledger/)
  await expect(page.getByRole('dialog')).toContainText('3 × Grandma’s tuanzi')
})
