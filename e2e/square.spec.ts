import { expect, test } from '@playwright/test'
test('the 3D trial can tilt, rotate, walk and talk without opening a save slot', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1280, height: 768 })
  await page.goto('/?view=3d')
  const canvas = page.getByLabel('Camphor Square in 3D')
  await expect(canvas).toBeVisible()
  await page.keyboard.press('c')
  await expect(page.getByText('67°')).toBeVisible()
  await page.keyboard.press('r')
  await page.getByRole('button', { name: 'Recenter' }).click()
  await expect(page.getByText('49°')).toBeVisible()
  await page.keyboard.down('w')
  await page.keyboard.down('a')
  try {
    await expect(page.getByRole('button', { name: /Talk to Chess player/ })).toBeVisible({
      timeout: 4000,
    })
  } finally {
    await page.keyboard.up('w')
    await page.keyboard.up('a')
  }
  await page.keyboard.press('e')
  const dialog = page.getByRole('dialog')
  await dialog.getByText('Take the red pieces').click()
  await expect(dialog).toContainText('cannon')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await page.getByRole('button', { name: 'Recenter' }).click()
  await canvas.click({ position: { x: 928, y: 415 } })
  await expect(dialog).toContainText('Fruit seller')
  expect(await page.evaluate(() => indexedDB.databases())).toEqual([])
  expect(errors).toEqual([])
  await page.getByRole('button', { name: 'Keep walking' }).click()
  await page.getByRole('link', { name: /2D town/ }).click()
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', /Lotus Lake town/, {
    timeout: 15000,
  })
})
