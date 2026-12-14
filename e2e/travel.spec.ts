import { test, expect } from '@playwright/test'
test('click travel follows the paving and opens the selected destination', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Take the apron/ }).click()
  const canvas = page.locator('canvas')
  const rect = await canvas.boundingBox()
  const at = async (x: number, y: number) =>
    canvas.click({ position: { x: (rect!.width * x) / 960, y: (rect!.height * y) / 540 } })
  await at(810, 232)
  await expect(page.getByRole('dialog')).toContainText('Kitchen garden', { timeout: 8000 })
  await page.keyboard.press('Escape')
  await at(202, 240)
  await expect(page.getByRole('dialog')).toContainText('Breakfast counter', { timeout: 8000 })
})
