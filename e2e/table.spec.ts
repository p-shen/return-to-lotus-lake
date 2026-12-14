import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('choose hotpot and a contribution, save on both sides of a meal and attend four gatherings', async ({
  page,
}) => {
  test.setTimeout(106000)
  const { explore, across, go, rest, leave } = neighbors(page)
  const { click, saveReload } = player(page)
  await explore()
  await go('bank')
  await click(/Pick four seed pods/)
  await leave()
  const pots = ['grass carp', 'duck', 'lamb', 'goose']
  const dialog = page.getByRole('dialog')
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < (i === 0 ? 6 : 8); j++) await rest()
    await across()
    await go('bridge')
    await click(/Join the gathering/)
    await page.getByLabel('Hotpot with seasonal vegetables').selectOption(pots[i])
    if (!i) {
      await page.getByLabel(/Bring lotus seeds/).check()
      await saveReload()
      await expect(page.getByLabel(/Bring lotus seeds/)).toBeChecked()
    }
    await click(i % 2 ? /Tell a story/ : /Listen to Grandma/)
    if (!i) await saveReload()
    await expect(dialog).toContainText(pots[i])
    await page.screenshot({ path: 'test-results/gathering-' + i + '.png' })
    await leave()
    await go('bridge')
    await expect(dialog).toContainText('already')
    await leave()
    if (!i) {
      await go('bank')
      await expect(dialog).toContainText('Lotus seeds × 3')
      await leave()
    }
  }
  await click(/^Ledger$/)
  await page.getByText('Family notebook').click()
  await expect(dialog).toContainText('Four seasons at the table')
  for (const pot of pots) await expect(dialog).toContainText(pot)
  await leave()
  await rest()
  await click(/^Home$/)
  await click(/Share a meal at home/)
  await page.getByLabel('Hotpot with seasonal vegetables').selectOption('turtle')
  await click(/Listen to Grandma/)
  await expect(dialog).toContainText('turtle')
})
