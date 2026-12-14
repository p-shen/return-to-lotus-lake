import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('the small laptop layout keeps the chalkboard and ticket clear of floating controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 600 })
  const { explore, across } = neighbors(page)
  const { click, wait } = player(page)
  const screen = page.getByRole('dialog')
  const overlap = (first: string, second: string) =>
    page.evaluate(
      ([a, b]) => {
        const x = document.querySelector(a)!.getBoundingClientRect()
        const y = document.querySelector(b)!.getBoundingClientRect()
        return x.right > y.left && y.right > x.left && y.bottom > x.top && x.bottom > y.top
      },
      [first, second],
    )
  await explore()
  await across()
  await page.keyboard.press('g')
  await click(/Walk to Breakfast counter/)
  const plan = page.getByRole('button', { name: /Plan service/ })
  await expect(plan).toBeVisible()
  await page.screenshot({ path: 'test-results/laptop-kitchen.png' })
  await expect(plan).toBeInViewport({ ratio: 1 })
  await click(/Plan service/)
  await page.screenshot({ path: 'test-results/laptop-board.png' })
  expect.soft(await overlap('.page-plan', '.date')).toBe(false)
  expect.soft(await overlap('.page-plan', '.tools')).toBe(false)
  expect.soft(await screen.evaluate((s) => s.scrollWidth - s.clientWidth)).toBe(0)
  await page.getByLabel('Counter coverage').selectOption('full')
  await page.getByText('Visitor preferences').click()
  for (const width of [1024, 1184, 1280, 1440]) {
    await page.setViewportSize({ width, height: Math.round((width * 9) / 16) })
    expect.soft(await overlap('.page-plan', '.date'), 'date at ' + width).toBe(false)
    expect.soft(await overlap('.page-plan', '.tools'), 'tools at ' + width).toBe(false)
    expect.soft(await screen.evaluate((s) => s.scrollWidth - s.clientWidth)).toBe(0)
  }
  await page.setViewportSize({ width: 960, height: 600 })
  await page.getByLabel('Counter coverage').selectOption('self')
  await click(/Open at/)
  await wait()
  await page.screenshot({ path: 'test-results/laptop-ticket.png' })
  expect.soft(await overlap('.ticket', '.travel-tools')).toBe(false)
  expect.soft(await overlap('.activity', '.tools')).toBe(false)
  expect.soft(await overlap('.activity', '.date')).toBe(false)
})
