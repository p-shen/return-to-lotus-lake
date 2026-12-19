import { expect, type Page } from '@playwright/test'
export function player(page: Page) {
  const button = (name: RegExp) => page.getByRole('button', { name })
  const click = (name: RegExp) => button(name).click({ timeout: 11000 })
  const leave = async () => {
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  const visit = async (place: 'garden' | 'supplier' | 'counter' | 'bench') => {
    const canvas = page.locator('canvas')
    const box = (await canvas.boundingBox())!
    const [x, y] = {
      garden: [813, 230],
      supplier: [95, 361],
      counter: [219, 242],
      // Seat at map y=146, projected at the default 49° camera angle.
      bench: [640, 190],
    }[place]
    await canvas.click({ position: { x: (box.width * x) / 960, y: (box.height * y) / 540 } })
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 11000 })
  }
  const rest = async () => {
    await click(/^Home$/)
    await click(/Rest until/)
  }
  const wait = () => click(/Wait until/)
  const saveReload = async () => {
    await click(/^Pause$/)
    await click(/Save now/)
    await expect(page.getByRole('status')).toContainText('Saved')
    await page.reload()
    await click(/^Continue$/)
  }
  const open = async () => {
    await click(/Plan service/)
    await click(/Open at/)
  }
  const tea = async () => {
    await wait()
    await click(/Accept ticket/)
    await click(/Pack 2/)
    await click(/Brew house tea/i)
    await wait()
    await click(/Hand over/)
  }
  const start = async () => {
    await page.goto('/')
    await click(/Take the apron/)
  }
  const recruit = async () => {
    await start()
    await click(/Breakfast counter/)
    await click(/Steam 4/)
    await wait()
    await click(/Breakfast counter/)
    await open()
    await tea()
    await click(/Close after/)
    await rest()
    await click(/Breakfast counter/)
    await open()
    await tea()
    await click(/Breakfast counter/)
    await click(/Close service/)
    await rest()
    await visit('supplier')
    await click(/Buy tuanzi kit/i)
    await click(/Buy prepared tea/i)
    await leave()
    await visit('counter')
    await click(/Steam 4/)
    await wait()
    await click(/Breakfast counter/)
    await click(/Meet the assistant/)
    await click(/Show ticket and hire/)
    await click(/Teach house tea/i)
    await click(/Plan service/)
    await page.getByLabel('Counter coverage').selectOption('full')
    await expect(page.getByRole('dialog')).toContainText('10 coins reserved')
  }
  return { button, click, leave, visit, rest, wait, saveReload, open, tea, start, recruit }
}
