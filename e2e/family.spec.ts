import { expect, test } from '@playwright/test'
import { wedding } from './house'
import { neighbors } from './town'
import { player } from './player'

test('choose family life after marriage, take five outings and keep the old memories', async ({
  page,
}) => {
  test.setTimeout(165000)
  await wedding(page)
  const { across, go, rest, leave } = neighbors(page)
  const { click, saveReload } = player(page)
  const dialog = page.getByRole('dialog')
  const family = async () => {
    await click(/^Home$/)
    await click(/Family time/)
  }
  await family()
  await click(/Talk about a child/)
  await click(/Leave it for now/)
  await click(/Family time/)
  await click(/Talk about a child/)
  await click(/Welcome a child/)
  const routes = [
    [/Hum the ferry/, 'landing', 'The pilot sings'],
    [/Trace the veins/, 'allotment', 'pear gets home'],
    [/Take the whole class/, 'bridge', 'forgot the teacher'],
    [/Go looking for the horizon/, 'bank', 'whole horizon'],
    [/Open the old school books/, 'bindery', 'Two copies'],
  ] as const
  for (const [i, [button, site, text]] of routes.entries()) {
    if (i === 1) await expect(dialog).toContainText('three notes')
    if (i === 4) await expect(dialog).toContainText('four pages')
    await click(button)
    if (i === 0 || i === 2 || i === 4) {
      await saveReload()
      await expect(page.locator('.family-room img').first()).toBeVisible()
      await page.screenshot({ path: 'test-results/family-' + i + '.png' })
    }
    await leave()
    await across()
    await go(site)
    await click(/Go together/)
    await expect(dialog).toContainText(i === 4 ? 'two copies' : text)
    await leave()
    await rest()
    await family()
    if (i !== 4) {
      await click(/Talk about growing up/)
      if (i === 2) await saveReload()
      await click(/Begin the next stage/)
    } else {
      await click(/Spend time together/)
      await expect(dialog).toContainText(/school sends back/)
    }
  }
  await leave()
  await click(/^Ledger$/)
  await page.getByText('Family notebook').click()
  await expect(dialog).toContainText(/Three notes from the ferry/)
  await expect(dialog).toContainText(/Two copies of the first book/)
})
