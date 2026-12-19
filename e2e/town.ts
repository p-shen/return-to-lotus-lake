import { expect, type Page } from '@playwright/test'
import { player } from './player'

export function neighbors(page: Page) {
  const { click, leave, rest } = player(page)
  const explore = async (url = '/') => {
    await page.goto(url)
    await click(/^Pause$/)
    await page.getByLabel('Import save').setInputFiles('test/fixtures/v1-meal.json')
    await click(/Restore this save/)
    await click(/^Continue$/)
    await click(/Linger/)
    await click(/Rest until/)
    await click(/^Home$/)
    await click(/Follow the canal/)
    await expect(page.getByText(/Summer 1 · Year 1/)).toBeVisible()
  }
  const go = async (id: 'bindery' | 'allotment' | 'bridge' | 'landing' | 'bank') => {
    const [x, y] = {
      bindery: [203, 150],
      allotment: [740, 130],
      bridge: [464, 400],
      landing: [209, 402],
      bank: [778, 403],
    }[id]
    const canvas = page.locator('canvas')
    const box = (await canvas.boundingBox())!
    await canvas.click({ position: { x: (box.width * x) / 960, y: (box.height * y) / 540 } })
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 12000 })
  }
  const across = async () => {
    await click(/Canal lane|Back to courtyard/)
  }
  return { explore, go, across, leave, rest }
}
