import { expect, test } from '@playwright/test'
import { player } from './player'

test('a missing map explains the problem and retry can load the game', async ({ page }) => {
  await page.route('**/art/courtyard.webp', (route) => route.abort())
  await page.goto('/?view=flat')
  await expect(page.getByRole('alert')).toContainText('courtyard')
  await page.unroute('**/art/courtyard.webp')
  await page.getByRole('button', { name: /Retry/ }).click()
  await expect(page.getByRole('button', { name: /Take the apron/ })).toBeVisible()
})

test('without a WebGL context the same courtyard can still be visited', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        if (type.includes('webgl')) return null
        return Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  const { start, visit } = player(page)
  await start()
  await visit('garden')
  await expect(page.getByRole('dialog')).toContainText('Scallion beds')
})

test('the supplier and Grandma are clickable even outside the station rectangles', async ({
  page,
}) => {
  test.setTimeout(40000)
  const { start, rest, leave } = player(page)
  await start()
  const canvas = page.locator('canvas')
  const rect = (await canvas.boundingBox())!
  const go = (x: number, y: number) =>
    canvas.click({ position: { x: (rect.width * x) / 960, y: (rect.height * y) / 540 } })
  await go(186, 374)
  await expect(page.getByRole('dialog')).toContainText('The morning cart', { timeout: 9000 })
  await leave()
  await rest()
  await go(672, 172)
  await expect(page.getByRole('dialog')).toContainText('lotus seeds', { timeout: 9000 })
})

test('optional scenery never downloads or blocks a new breakfast', async ({ page }) => {
  const optional: string[] = []
  await page.route('**/art/canal*.webp', (route) => {
    optional.push(route.request().url())
    return route.abort()
  })
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Take the apron/ })).toBeVisible({ timeout: 3000 })
  expect(optional).toEqual([])
})

test('the tab has a local lotus icon and opening the game has no missing resources', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text())
  })
  page.on('response', (res) => {
    if (res.status() >= 400) problems.push(res.url())
  })
  const { start, click } = player(page)
  await start()
  await click(/Breakfast counter/)
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/lotus.svg', {
    timeout: 800,
  })
  const icon = await page.request.get('/lotus.svg')
  expect(icon.ok()).toBe(true)
  expect(icon.headers()['content-type']).toMatch(/image\/svg\+xml/)
  expect(problems).toEqual([])
})
