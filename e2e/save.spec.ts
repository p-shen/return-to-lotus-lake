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
  await second.keyboard.press('g')
  await second.getByRole('button', { name: /Walk to Kitchen garden/ }).click()
  await expect(second.getByRole('dialog')).toContainText('Scallion beds', { timeout: 12000 })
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

test('after a failed recovery write, offline play resumes the chosen backup and exports live progress', async ({
  page,
}) => {
  test.setTimeout(50000)
  const click = (name: RegExp) => page.getByRole('button', { name }).click({ timeout: 6500 })
  await page.goto('/')
  await click(/Take the apron/)
  await click(/Breakfast counter/)
  await click(/^Pause$/)
  await click(/Save now/)
  await expect(page.getByRole('status')).toContainText('Saved')
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('lotus.v1')
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction('slots', 'readwrite')
          tx.objectStore('slots').put('{"version":99}', 'current')
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
          tx.onerror = () => reject(tx.error)
        }
        req.onerror = () => reject(req.error)
      }),
  )
  await page.reload()
  await click(/Previous save/)
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('Full test device', 'QuotaExceededError')
    }
  })
  await click(/Restore this save/)
  await click(/Continue without saving/)
  await expect(page.getByRole('dialog')).toContainText('Breakfast counter')
  await click(/Steam 4/)
  await click(/Wait until/)
  await click(/^Pause$/)
  const downloaded = page.waitForEvent('download')
  await click(/^Export save$/)
  const file = await (await downloaded).path()
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('needs attention')
  await page.getByLabel('Import save').setInputFiles(file)
  await click(/Restore this save/)
  await click(/^Continue$/)
  await expect(page.getByText(/tuanzi ready/)).toBeVisible()
  await click(/Breakfast counter/)
  await page.getByText(/Preparation shelf/).click()
  await expect(page.getByRole('dialog')).toContainText('4 portions · 0 held')
})
