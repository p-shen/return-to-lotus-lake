import { test, expect } from '@playwright/test'

test('compare real tree and shop meshes, mix styles and keep walking at the same resolution', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1280, height: 768 })
  await page.goto('/?view=3d&res=720&models')
  const gallery = page.getByRole('dialog', { name: 'Art detail' })
  await expect(gallery).toBeVisible({ timeout: 15000 })
  const shots = gallery.locator('img')
  await expect(shots).toHaveCount(8)
  const images = await shots.evaluateAll((items) => items.map((i) => (i as HTMLImageElement).src))
  expect(new Set(images).size).toBe(8)
  for (const kind of ['Camphor', 'Tea house']) {
    const labels = await gallery
      .getByRole('button', { name: new RegExp(kind) })
      .locator('b')
      .allTextContents()
    const counts = labels.map((text) => Number(text.replace(/\D/g, '')))
    expect(counts.length).toBe(4)
    counts.forEach((value, i) => expect(value).toBeGreaterThan(counts[i - 1] ?? 0))
  }
  const button = (name: string) => gallery.getByRole('button', { name })
  await expect(button('Default')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Layered Camphor')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Ornate Tea house')).toHaveAttribute('aria-pressed', 'true')
  await button('Layered for both').click()
  await expect(button('Default')).toHaveAttribute('aria-pressed', 'false')
  await button('Ornate Tea house').click()
  await expect(button('Layered Camphor')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Ornate Tea house')).toHaveAttribute('aria-pressed', 'true')
  await button('Walk the square').click()
  const canvas = page.getByLabel('Camphor Square in 3D')
  await expect(canvas).toHaveAttribute('height', '720')
  await expect(page.getByText('49°')).toBeVisible()
  await expect(page).toHaveURL(/tree=layered&house=ornate/)
  await page.reload()
  const art = page.getByRole('button', { name: 'Compare art detail' })
  await expect(art).toContainText('Default')
  // Wait for the renderer after reload, then walk into the table so the
  // prompt remains available even on a slow browser test worker.
  await expect(page.getByRole('button', { name: 'Compare resolutions' })).toContainText(
    '1200 × 720',
  )
  await page.keyboard.down('w')
  await page.keyboard.down('a')
  try {
    await expect(page.getByRole('button', { name: /Talk to Chess/ })).toBeVisible()
  } finally {
    await page.keyboard.up('w')
    await page.keyboard.up('a')
  }
  await page.keyboard.press('c')
  for (const style of ['Ornate', 'Simple', 'Original', 'Layered']) {
    await page.keyboard.press('l')
    await expect(art).toContainText(style)
    await expect(canvas).toHaveAttribute('height', '720')
    await expect(page.getByText('67°')).toBeVisible()
    await expect(page.getByRole('button', { name: /Talk to Chess/ })).toBeVisible()
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await art.click()
  await button('Original for both').click()
  await button('Default').click()
  await expect(button('Layered Camphor')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Ornate Tea house')).toHaveAttribute('aria-pressed', 'true')
  await button('Original for both').click()
  await page.keyboard.press('Escape')
  await expect(gallery).not.toBeVisible()
  await expect(art).toContainText('Original')
  await page.keyboard.press('e')
  await expect(page.getByRole('dialog')).toContainText('Chess player')
  expect(errors).toEqual([])
})
