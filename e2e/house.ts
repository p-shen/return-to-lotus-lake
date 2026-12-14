import { expect, type Page } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

export async function wedding(page: Page) {
  const { explore, go, across, rest, leave } = neighbors(page)
  const { click, saveReload } = player(page)
  await explore()
  const meet = async () => {
    await go('landing')
    await click(/Talk to the boatwright/)
  }
  const tomorrow = async () => {
    await leave()
    await rest()
    await across()
    await meet()
  }
  await meet()
  await click(/Hold the measuring cord/)
  await tomorrow()
  await click(/A low seat up front/)
  await tomorrow()
  await click(/Watch the launch/)
  await tomorrow()
  await click(/Ask on a date/)
  await expect(page.getByRole('dialog')).toContainText(/start dating/i)
  await click(/Yes, ask on a date/)
  await tomorrow()
  await click(/Visit the busy market/)
  await tomorrow()
  await click(/Talk about marriage/)
  await saveReload()
  await page.screenshot({ path: 'test-results/proposal.png' })
  await click(/Make our vows/)
  await expect(page.getByRole('dialog')).toContainText(/Married/)
  await leave()
  await rest()
}
