import { expect, test } from '@playwright/test'

test('compare six live render sizes without moving the player or resetting the camera', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/?view=3d&res=1080&compare')
  const panel = page.getByRole('dialog', { name: 'Render resolution' })
  await expect(panel).toBeVisible({ timeout: 15000 })
  const cards = panel.getByRole('button', { name: /Play at/ })
  await expect(cards).toHaveCount(6)
  const previews = await panel
    .locator('canvas')
    .evaluateAll((tiles) => tiles.map((tile) => (tile as HTMLCanvasElement).toDataURL()))
  expect(new Set(previews).size).toBe(6)
  await panel.getByRole('button', { name: 'Play at 540p' }).click()
  const canvas = page.getByLabel('Camphor Square in 3D')
  const hud = page.getByRole('button', { name: 'Compare resolutions' })
  await expect(hud).toContainText('960 × 540')
  await expect(page.getByText('49°')).toBeVisible()
  await expect(hud).toContainText(/[1-9]\d* FPS/, { timeout: 8000 })
  await page.keyboard.down('w')
  try {
    await expect(page.getByRole('button', { name: /Talk to Chess/ })).toBeVisible()
  } finally {
    await page.keyboard.up('w')
  }
  await page.keyboard.press('c')
  for (const [i, h] of [360, 540, 720, 1080, 1440, 2160].entries()) {
    await page.keyboard.press(String(i + 1))
    await expect(canvas).toHaveAttribute('height', String(h))
    await expect(canvas).toHaveAttribute('width', String((h * 16) / 9))
    await expect(page.getByText('67°')).toBeVisible()
    await expect(page.getByRole('button', { name: /Talk to Chess/ })).toBeVisible()
  }
  await expect(page).toHaveURL(/res=2160/)
  await page.keyboard.press('0')
  await expect(hud).toContainText('Auto')
  await expect(page).not.toHaveURL(/res=/)
  await page.setViewportSize({ width: 390, height: 844 })
  await hud.click()
  await expect(panel).toBeVisible()
  await panel.getByRole('button', { name: 'Play at 1080p' }).click()
  await expect(canvas).toHaveAttribute('height', '1080')
  await expect(hud).toContainText('499 × 1080')
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog')).toContainText('Chess player')
  expect(errors).toEqual([])
})
