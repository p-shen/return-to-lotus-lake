import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('open the canal after supper, reload there and supervise breakfast from the bridge', async ({
  page,
}) => {
  test.setTimeout(76000)
  const { explore, go, across, rest, leave } = neighbors(page)
  const { click, saveReload, visit, wait } = player(page)
  await explore()
  await expect(page.locator('canvas')).toHaveAccessibleName('Summer · Canal lane')
  await page.screenshot({ path: 'test-results/canal.png' })
  await go('bindery')
  await expect(page.getByRole('dialog')).toContainText(/Bookbindery|Bookbinder/)
  await saveReload()
  await expect(page.getByRole('dialog')).toContainText(/Bookbindery|Bookbinder/)
  await leave()
  await across()
  await visit('supplier')
  await click(/Buy tuanzi kit/i)
  await click(/Buy prepared tea/i)
  await leave()
  await visit('counter')
  await click(/Steam 4/)
  await wait()
  await click(/Breakfast counter/)
  await click(/Plan service/)
  await page.getByLabel('Counter coverage').selectOption('full')
  await click(/Open at/)
  await across()
  await go('bridge')
  const clock = page.locator('time')
  const time = await clock.innerText()
  await page.waitForTimeout(1650)
  await expect(clock).toHaveText(time)
  await leave()
  for (let i = 0; i < 3; i++) {
    if (await page.getByText(/1 paid/).isVisible()) break
    await wait()
  }
  await click(/Ledger/)
  await expect(page.getByRole('dialog')).toContainText('Assistant · Stone bridge')
  await leave()
  await rest()
  await expect(page.getByText('Summer 2 · Year 1')).toBeVisible()
})

test('a missing canal painting leaves a walkable street and a route home', async ({ page }) => {
  let requests = 0
  await page.route('**/art/canal.webp', (route) => {
    requests++
    return route.abort()
  })
  const { explore, go, leave, across } = neighbors(page)
  await explore('/?view=flat')
  await go('landing')
  await expect(page.getByRole('dialog')).toContainText('Boat landing')
  expect(requests).toEqual(1)
  await expect(page.locator('canvas')).toHaveAccessibleName('Canal street plan')
  await leave()
  await across()
  await expect(page.getByRole('button', { name: /Canal lane/ })).toBeVisible()
})
