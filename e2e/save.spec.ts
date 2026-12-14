import { test, expect } from '@playwright/test'
test('reload an inspection, export it, and deliberately import that moment again', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Take the apron/ }).click()
  await page.getByRole('button', { name: /Breakfast counter/ }).click()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('button', { name: 'Save now' }).click()
  await expect(page.getByRole('status')).toContainText('Saved')
  const time = await page.locator('time').innerText()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export save' }).click()
  const file = await (await downloading).path()
  await page.reload()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Breakfast counter')
  await expect(page.locator('time')).toHaveText(time)
  await page.keyboard.press('Escape')
  await expect(page.locator('time')).not.toHaveText(time)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByLabel('Import save').setInputFiles(file)
  await page.getByRole('button', { name: 'Restore this save' }).click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.locator('time')).toHaveText(time)
  await expect(page.getByRole('dialog')).toContainText('Breakfast counter')
})

test('a stale tab pauses without overwriting the latest walk', async ({ page, context }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Take the apron/ }).click()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('button', { name: 'Save now' }).click()
  await expect(page.getByRole('status')).toContainText('Saved')
  const second = await context.newPage()
  await second.goto('/')
  await second.getByRole('button', { name: 'Continue', exact: true }).click()
  await second.keyboard.down('d')
  await second.getByRole('button', { name: /Kitchen garden/ }).click()
  await second.keyboard.up('d')
  await second.getByRole('button', { name: 'Pause', exact: true }).click()
  await second.getByRole('button', { name: 'Save now' }).click()
  await expect(second.getByRole('status')).toContainText('Saved')
  await page.bringToFront()
  await page.getByRole('button', { name: 'Save now' }).click()
  await expect(page.getByRole('dialog')).toContainText('another tab')
  await page.reload()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Kitchen garden')
})

test('a newer save remains untouched until an explicit restore from a good export', async ({
  page,
}) => {
  await page.goto('/')
  const button = (name: RegExp) => page.getByRole('button', { name })
  await button(/Take the apron/).click()
  await button(/Breakfast counter/).click()
  await button(/^Pause$/).click()
  await button(/Save now/).click()
  await expect(page.getByRole('status')).toContainText('Saved')
  const download = page.waitForEvent('download')
  await button(/Export save/).click()
  const file = await (await download).path()
  // This is an isolated Playwright browser context. Install a future-version
  // fixture in its own local database and test the ordinary recovery UI.
  const original = '{"version":99,"content":"keep this copy"}'
  const slot = (id: string, value?: string) =>
    page.evaluate(
      ({ id, value }) =>
        new Promise<string>((resolve, reject) => {
          const req = indexedDB.open('lotus.v1')
          req.onsuccess = () => {
            const db = req.result
            const tx = db.transaction('slots', value === undefined ? 'readonly' : 'readwrite')
            const store = tx.objectStore('slots')
            if (value !== undefined) store.put(value, id)
            const read = store.get(id)
            tx.oncomplete = () => {
              db.close()
              resolve(read.result)
            }
            tx.onerror = () => reject(tx.error)
          }
          req.onerror = () => reject(req.error)
        }),
      { id, value },
    )
  await slot('current', original)
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('needs attention')
  await button(/Previous save/).click()
  await expect(page.getByRole('dialog')).toContainText('Day 1')
  await button(/Cancel/).click()
  expect(await slot('current')).toBe(original)
  await page.getByLabel('Import save').setInputFiles(file)
  await button(/Restore this save/).click()
  await button(/^Continue$/).click()
  await expect(page.getByRole('dialog')).toContainText('Breakfast counter')
  expect(await slot('quarantine')).toBe(original)
})
