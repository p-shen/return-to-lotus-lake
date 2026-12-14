import { test, expect } from '@playwright/test'
import { player } from './player'
test('the family filling and pan-fried household sale appear on screen', async ({ page }) => {
  const { start, click, wait, tea, open } = player(page)
  await start()
  await click(/Breakfast counter/)
  const card = page.getByRole('dialog')
  await expect(card).toContainText(/glutinous rice wrapper.*carrots, meat and scallions/i, {
    timeout: 1500,
  })
  await click(/Pan-fry 4 tuanzi/)
  await wait()
  await click(/Breakfast counter/)
  await open()
  await tea()
  await click(/Close after/)
  await click(/Ledger/)
  await expect(card).toContainText('2 × Grandma’s tuanzi (pan-fried)')
})
