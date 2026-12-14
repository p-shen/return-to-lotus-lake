import { expect, test } from '@playwright/test'
import { player } from './player'

test('keyboard focus follows the kitchen, comes back from planning, and survives pause', async ({
  page,
}) => {
  const { button, click } = player(page)
  await page.goto('/')
  await expect(button(/Take the apron/)).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('e')
  await expect(button(/Steam 4/)).toBeFocused()
  await click(/Plan service/)
  await expect(page.getByLabel('Service period')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(/Plan service/)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(/Breakfast counter/)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(/^Resume$/)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(/Breakfast counter/)).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a complete folding lesson can be followed from the keyboard without tabbing out', async ({
  page,
}) => {
  const { visit, leave, start, click, button } = player(page)
  await start()
  await visit('garden')
  await click(/Harvest north/)
  await leave()
  await visit('counter')
  await click(/Try light/)
  for (const title of [/Spread filling/, /Fold left/, /Fold right/, /Record and bake/]) {
    await expect(button(title)).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(button(/Wait until/)).toBeVisible()
})
