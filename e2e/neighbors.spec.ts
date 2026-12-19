import { expect, test } from '@playwright/test'

for (const mode of ['3D', 'flat']) {
  test(
    'stop beside a resident and talk without spending active time in ' + mode,
    async ({ page }) => {
      test.setTimeout(50000)
      await page.goto('/?town' + (mode === 'flat' ? '&view=flat' : ''))
      await expect(page.locator('canvas').first()).toHaveAttribute(
        'aria-label',
        /Lotus Lake town/,
        { timeout: 20000 },
      )
      await page.keyboard.down('a')
      const nearby = page.getByRole('button', { name: /Talk to/ }).first()
      await expect(nearby).toBeVisible({ timeout: 6500 })
      await page.keyboard.up('a')
      await page.keyboard.press('f')
      const dialog = page.getByRole('dialog', { name: /Talking to/ })
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('blockquote')).not.toBeEmpty()
      const date = page.locator('header time')
      const started = await date.textContent()
      await page.waitForTimeout(1600)
      expect(await date.textContent()).toBe(started)
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(date).not.toHaveText(started!, { timeout: 8500 })
    },
  )
}
