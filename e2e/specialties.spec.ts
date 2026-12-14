import { test, expect } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('learn both breakfasts, reload a step and pick the third line of the board', async ({
  page,
}) => {
  test.setTimeout(64000)
  const { explore, rest, leave } = neighbors(page)
  const { visit, click, wait, saveReload } = player(page)
  await explore()
  await rest()
  await visit('supplier')
  await expect(page.getByRole('button', { name: /Buy rice noodle kit/ })).toBeVisible({
    timeout: 2200,
  })
  await click(/Buy flour/)
  await click(/Buy rice noodle kit/)
  await leave()
  await visit('counter')
  await click(/Town breakfasts/)
  await click(/Learn youtiao/i)
  await click(/Pair the strips/)
  await saveReload()
  await click(/Stretch the pairs/)
  await click(/Record and fry/)
  await wait()
  await click(/Breakfast counter/)
  await click(/Town breakfasts/)
  await click(/Learn rice noodles/i)
  await expect(page.getByRole('dialog')).toContainText(
    /Flat rice noodles.*stewed beef.*light beef-bone broth/,
  )
  await click(/Lay out three bowls/)
  await page.screenshot({ path: 'test-results/lesson.png' })
  await click(/Add stewed beef and broth/)
  await click(/Record and assemble/)
  await wait()
  await click(/Breakfast counter/)
  await click(/Plan service/)
  await expect(page.getByLabel('Today’s specialty')).toHaveValue('noodles')
  await page.getByLabel('Today’s specialty').selectOption('youtiao')
  await expect(page.getByLabel('Youtiao quantity')).toBeVisible()
  await expect(page.getByLabel('Rice noodles quantity')).toHaveCount(0)
  await page.screenshot({ path: 'test-results/expanded-plan.png' })
  await click(/Open at/)
  await wait()
  await wait()
  await click(/Accept ticket/)
  await click(/Pack 2 · Youtiao/)
  await click(/Hand over/)
  await click(/Ledger/)
  await expect(page.getByRole('dialog')).toContainText(/Ferry household.*2 × Youtiao/)
})
