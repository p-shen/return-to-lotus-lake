import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('seasonal views arrive on demand, keep their landmarks and return to the original art', async ({
  page,
}) => {
  test.setTimeout(125000)
  const requested: string[] = []
  page.on('response', (r) => {
    if (r.url().includes('/art/')) requested.push(r.url().split('/').at(-1)!)
  })
  const { explore, go, across, leave, rest } = neighbors(page)
  const { visit } = player(page)
  await explore('/?view=flat')
  expect(requested.filter((s) => /-(winter|spring|autumn)/.test(s))).toEqual([])
  for (const season of ['autumn', 'winter', 'spring', 'summer']) {
    for (let i = 0; i < 8; i++) await rest()
    const label = season[0].toUpperCase() + season.slice(1)
    const variant = season === 'summer' ? '' : '-' + season
    await expect
      .poll(() => requested.includes('courtyard' + variant + '.webp'), { timeout: 2500 })
      .toBe(true)
    await expect(page.locator('canvas')).toHaveAccessibleName(label + ' · Breakfast courtyard')
    await visit('garden')
    await expect(page.getByRole('dialog')).toContainText('Scallion beds')
    await leave()
    await page.screenshot({ path: 'test-results/yard-' + season + '.png' })
    await across()
    await expect.poll(() => requested.includes('canal' + variant + '.webp')).toBe(true)
    await expect(page.locator('canvas')).toHaveAccessibleName(label + ' · Canal lane')
    await go('bank')
    await expect(page.getByRole('dialog')).toContainText('Lotus bank')
    await leave()
    await page.screenshot({ path: 'test-results/canal-' + season + '.png' })
  }
  await expect(page.getByText(/Summer 1 · Year 2/)).toBeVisible()
  expect(requested.filter((s) => /^canal(-\w+)?\.webp/.test(s))).toHaveLength(4)
})
