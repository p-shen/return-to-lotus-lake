import { test, expect } from '@playwright/test'
import { player } from './player'
import { designs } from '../src/square/characters/designs'
import { wardrobeSheets } from '../src/square/characters/assets'

test('the entire wardrobe library decodes, with the same atlas dimensions as the game', async ({
  page,
}) => {
  test.setTimeout(100000)
  await page.goto('/?view=characters')
  expect(wardrobeSheets).toHaveLength(123)
  const problems = await page.evaluate(async (files) => {
    const sizes = new Map<string, string>()
    async function size(src: string) {
      const img = new Image()
      img.src = src
      await img.decode()
      return img.naturalWidth + 'x' + img.naturalHeight
    }
    const bad: string[] = []
    for (const path of files) {
      const name = path.split('/')[2]
      if (!sizes.has(name)) sizes.set(name, await size('/art/' + name + '.webp'))
      if ((await size('/' + path + '.webp')) !== sizes.get(name)) bad.push(path)
    }
    return bad
  }, wardrobeSheets)
  expect(problems).toEqual([])
})
test('each look works at the town camera and one can be worn, previewed and removed independently', async ({
  page,
}) => {
  test.setTimeout(125000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const dialog = page.getByRole('dialog')
  const canvas = page.locator('canvas')
  for (const design of designs) {
    await page.goto('/?view=characters&cast=' + design.id)
    await expect(dialog.locator('h2')).toHaveText(design.name)
    if (design.id === 'counter') await dialog.getByText('Wear everywhere').click()
    await dialog.getByText('Try in town', { exact: false }).click()
    await expect(canvas).toHaveAttribute(
      'aria-description',
      new RegExp('town in 3D · ' + design.name),
      { timeout: 15000 },
    )
    await expect(canvas).toHaveAttribute('data-wardrobe', design.id)
  }
  await page.goto('/?view=3d')
  await expect(page.getByText('Camphor Square', { exact: true })).toBeVisible()
  await page.locator('.cast-exit').click()
  await expect(dialog.getByText('Use automatic outfits')).toBeVisible()
  await dialog.getByText('Use automatic outfits').click()
  await page.goto('/?town')
  await expect(canvas).toHaveAttribute('aria-description', /town in 3D · Linen & Tea$/, {
    timeout: 15000,
  })
  await expect(canvas).toHaveAttribute('data-wardrobe', 'linen')
  expect(errors).toEqual([])
})
test('a wardrobe follows service, the bench scene, reload and the flat renderer', async ({
  page,
}) => {
  test.setTimeout(100000)
  const { click, recruit, visit, saveReload } = player(page)
  await page.goto('/?view=characters&cast=denim')
  await page.getByRole('button', { name: 'Wear everywhere' }).click()
  await recruit()
  await click(/Open at/)
  await visit('bench')
  await click(/Sit quietly/)
  const memory = page.locator('img.painting')
  await expect(memory).toHaveAttribute('src', '/characters/denim/lotus.webp')
  await saveReload()
  await expect(memory).toHaveCSS('opacity', '1')
  await expect(page.locator('canvas')).toHaveAttribute('data-wardrobe', 'denim')
  const loaded: string[] = []
  page.on('response', (r) => {
    if (r.ok()) loaded.push(new URL(r.url()).pathname)
  })
  await page.goto('/?view=flat')
  await click(/^Continue$/)
  await expect(memory).toHaveCSS('opacity', '1')
  expect(loaded).toContain('/characters/denim/walk.webp')
  expect(loaded).toContain('/characters/denim/townspeople.webp')
  await click(/Back to the lake/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

for (const flat of [false, true]) {
  test(
    'automatic work and everyday outfits switch on district changes in ' +
      (flat ? 'the flat renderer' : '3D'),
    async ({ page }) => {
      test.setTimeout(60000)
      const broken: string[] = []
      page.on('pageerror', (e) => broken.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) broken.push(r.url())
      })
      await page.goto('/?town' + (flat ? '&view=flat' : ''))
      const canvas = page.locator('canvas')
      for (const [key, location, look] of [
        ['', 'Lotus Lake town', 'linen'],
        ['m', 'Breakfast courtyard', 'counter'],
        ['m', 'Canal lane', 'linen'],
        ['b', 'Market lane', 'linen'],
        ['v', 'Lotus Lake town', 'linen'],
        ['m', 'Breakfast courtyard', 'counter'],
      ]) {
        if (key) await page.keyboard.press(key)
        await expect(canvas).toHaveAttribute('aria-label', new RegExp(location), { timeout: 12000 })
        await expect(canvas).toHaveAttribute('data-wardrobe', look)
        if (!flat)
          await expect(canvas).toHaveAttribute(
            'aria-description',
            look === 'linen' ? /Linen & Tea$/ : /First Shift$/,
          )
        const portrait = page.locator('.character-link .portrait').first()
        await expect(portrait).toHaveCSS(
          'background-image',
          new RegExp(
            look === 'linen' ? '/art/townspeople.webp' : '/characters/counter/townspeople.webp',
          ),
        )
      }
      expect(broken).toEqual([])
    },
  )
}
