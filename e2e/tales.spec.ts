import { test, expect } from '@playwright/test'
import { player } from './player'

for (const alternate of [false, true]) {
  test(
    'three stories from the preview to Grandma’s walk · ' +
      (alternate ? 'boat, last ferry and chair' : 'basket, window and spares'),
    async ({ page }) => {
      test.setTimeout(165000)
      await page.setViewportSize(
        alternate ? { width: 960, height: 600 } : { width: 1280, height: 720 },
      )
      const { click, saveReload, rest, leave } = player(page)
      const sheet = page.locator('.page-tale')
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const capture = async (name: string) =>
        page.screenshot({
          path: 'test-results/tale-' + name + (alternate ? '-small' : '') + '.png',
        })
      const next = async (n = 1) => {
        for (let j = 0; j < n; j++)
          await sheet.locator('.scene-page button').first().click({ timeout: 3500 })
      }
      const guide = async () => {
        if (!(await page.locator('.page-stories').count())) await page.keyboard.press('t')
        await expect(page.locator('.page-stories')).toBeVisible()
      }
      const go = async (title: RegExp, site: RegExp) => {
        await guide()
        await page
          .locator('.story-row')
          .filter({ hasText: title })
          .getByRole('button', { name: site })
          .click()
        await expect(page.getByRole('dialog')).toBeVisible({ timeout: 14000 })
      }
      const evening = async () => {
        await guide()
        await click(/Wait for 17:00/)
      }
      const start = async (title: RegExp, site: RegExp, visit: RegExp) => {
        await go(title, site)
        await page
          .locator('.story-offer')
          .getByRole('button', { name: visit })
          .click({ timeout: 4000 })
        await expect(sheet).toBeVisible()
      }
      const bowl = /First Bowl/,
        ferry = /Ferry to a Field/,
        film = /Laugh Too Soon/,
        bindery = /Bookbindery/,
        landing = /Boat landing/
      await page.goto('/?stories')
      await expect(page.locator('.page-stories')).toContainText('Separate save')
      await capture('guide')
      await start(bowl, /Breakfast counter/, /First where/)
      await next(3)
      await start(bowl, bindery, /first pupil/)
      await capture('lesson')
      await next(4)
      await start(ferry, bindery, /red pencil/)
      await next(3)
      await start(ferry, landing, /Paper and pencil/)
      await next()
      for (const spot of alternate ? [/allotment/i, /bank/i] : [/bank/i, /allotment/i]) {
        await start(ferry, spot, /Rub the ramp|Trace the gate/)
        await next(3)
      }
      await start(ferry, landing, /Fit the tracks/)
      await click(/Align both sheets/)
      await next(2)
      await start(ferry, /Supplier/, /Six little shoes/)
      await next(2)
      if (alternate) await click(/Hang all six/)
      else await next(6)
      await capture('cart')
      await saveReload()
      await next(6)
      await next(2)
      await expect(sheet).toContainText('Now it counts me')
      await next()
      await evening()
      await start(film, bindery, /One seat/)
      await next()
      await capture('duck')
      await next(2)
      await start(bowl, landing, /Ask her/)
      await next(3)
      await rest()
      await start(bowl, /Breakfast counter/, /Share Rice noodles.*3 → 2/)
      await click(alternate ? /Take the next table/ : /Sit back down/)
      await saveReload()
      await next()
      await capture('breakfast')
      await next(3)
      await start(bowl, /Breakfast counter/, /Share Rice noodles.*2 → 1/)
      await next(2)
      await start(ferry, bindery, /Leave room/)
      await next()
      await click(alternate ? /Make the last ferry wait/ : /Draw from the window/)
      await next(alternate ? 4 : 3)
      await start(ferry, /bank/i, /Upper Landing walk/)
      await next(2)
      await evening()
      await start(ferry, alternate ? landing : /bridge/i, /The last crossing|The window walk/)
      await next(3)
      await start(film, landing, /Take her place/)
      await next()
      await click(alternate ? /Let the film run/ : /Tap the clapper/)
      await next()
      await rest()
      await evening()
      await start(film, bindery, /second reel/)
      await next(3)
      await rest()
      await evening()
      await start(film, landing, /Opening night/)
      await click(alternate ? /On the farthest boat/ : /In Grandma’s basket/)
      await next(3)
      await start(film, landing, /Night shows/)
      await next(3)
      await go(/walk to your gate/i, /bridge/i)
      await click(/Join the gathering/)
      await click(/Listen to Grandma/)
      await expect(page.getByRole('dialog')).toContainText('We’re picking you up')
      await click(/Put the bowls away/)
      await rest()
      await click(/^Home$/)
      await click(/Unhook the gate/)
      await expect(sheet).toContainText('I said I’d come')
      await next()
      await capture('gate')
      await click(alternate ? /Long way/ : /Short way/)
      await leave()
      await guide()
      await expect(page.locator('.page-stories')).toContainText('3/3 stories')
      expect(errors).toEqual([])
      await page.goto('/')
      await expect(page.getByRole('button', { name: /Take the apron/ })).toBeVisible()
    },
  )
}
