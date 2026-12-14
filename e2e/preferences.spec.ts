import { test, expect, type Page } from '@playwright/test'
import { neighbors } from './town'
import { player } from './player'

test('sound, motion and day length are remembered on this device without advancing a paused game', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { click, start, button } = player(page)
  await start()
  await click(/^Pause$/)
  const clock = page.locator('time')
  const at = await clock.innerText()
  const music = page.getByRole('slider', { name: /Music/ })
  const ambience = page.getByRole('slider', { name: /Ambience/ })
  const reduced = page.getByLabel('Reduced motion')
  await expect(reduced).toBeChecked()
  await reduced.uncheck()
  await music.fill('0')
  await ambience.fill('35')
  await page.getByLabel('Day length').selectOption('0.5')
  await page.screenshot({ path: 'test-results/settings.png' })
  await click(/Save now/)
  await expect(page.getByRole('status')).toContainText('Saved')
  await expect(clock).toHaveText(at)
  await page.reload()
  await click(/Save book/)
  await expect(music).toHaveValue('0')
  await expect(ambience).toHaveValue('35')
  await expect(reduced).not.toBeChecked()
  await expect(page.getByLabel('Day length')).toHaveValue('0.5')
  await expect(clock).toHaveText(at)
  await button(/^Resume$/).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(clock).not.toHaveText(at)
})

async function watchSounds(page: Page) {
  const starts: string[] = []
  page.on('console', (msg) => {
    if (msg.text().startsWith('audio-check ')) starts.push(msg.text().slice(12))
  })
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer)
        console.debug(
          'audio-check ' + (this.loop ? 'loop ' : 'cue ') + this.buffer.duration.toFixed(2),
        )
      return start.apply(this, args)
    }
  })
  return starts
}

test('a real Web Audio graph plays loops and a single lid and sale chime', async ({ page }) => {
  const starts = await watchSounds(page)
  const offThread: string[] = []
  page.on('console', (msg) => {
    if (msg.text().startsWith('samples-ready ')) offThread.push(msg.text().slice(14))
  })
  await page.addInitScript(() => {
    // Listen for actual transferred samples. Loop playback alone also succeeds
    // via the compatibility path and cannot prove the game thread stayed free.
    const Renderer = window.Worker
    window.Worker = class extends Renderer {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options)
        this.addEventListener('message', ({ data }) => {
          if (data.samples instanceof Float32Array) console.debug('samples-ready ' + data.name)
        })
      }
    }
  })
  const { click, start, wait, open, tea } = player(page)
  await start()
  await click(/Breakfast counter/)
  await click(/Steam 4/)
  await wait()
  await click(/Breakfast counter/)
  await open()
  await tea()
  await expect.poll(() => starts.filter((s) => s === 'cue 1.50').length).toBe(1)
  await expect.poll(() => offThread).toEqual(['kitchen', 'water', 'music'])
  await expect
    .poll(() => starts.filter((s) => s.startsWith('loop')))
    .toEqual(['loop 13.00', 'loop 17.00', 'loop 48.00'])
  expect(starts.filter((s) => s === 'cue 0.68')).toHaveLength(2)
})

test('a browser that forbids workers still has music and an interactive counter', async ({
  page,
}) => {
  const starts = await watchSounds(page)
  await page.addInitScript(() => {
    Object.defineProperty(window, 'Worker', {
      value: class {
        constructor() {
          throw new DOMException('Worker disallowed', 'SecurityError')
        }
      },
    })
  })
  const { start, click } = player(page)
  await start()
  await click(/Breakfast counter/)
  await expect(page.getByRole('dialog')).toContainText('Breakfast counter')
  await expect.poll(() => starts.filter((s) => s === 'loop 48.00')).toHaveLength(1)
})

test('stay out for the lanterns, walk at night and rest when ready', async ({ page }) => {
  const { start, click, visit, leave, rest } = player(page)
  await start()
  await click(/^Home$/)
  await click(/Wait for lanterns/)
  await expect(page.locator('time')).toHaveText(/19:3/)
  await page.screenshot({ path: 'test-results/lanterns.png' })
  await visit('garden')
  await leave()
  await rest()
  await expect(page.getByText('Late summer · Day 2')).toBeVisible()
})

test('dusk and rain layers start only on demand and stay single across pause and another rain day', async ({
  page,
}) => {
  const starts = await watchSounds(page)
  const { explore, rest } = neighbors(page)
  const { click } = player(page)
  await explore()
  // The imported supper is already at dusk. Rain is still two mornings away.
  expect(starts.filter((s) => s === 'loop 19.00')).toHaveLength(0)
  await click(/^Home$/)
  await click(/Wait for lanterns/)
  await expect.poll(() => starts.filter((s) => s === 'loop 23.00').length).toBe(1)
  await rest()
  await rest()
  await expect.poll(() => starts.filter((s) => s === 'loop 19.00').length).toBe(1)
  await click(/^Pause$/)
  await click(/^Resume$/)
  for (let i = 0; i < 3; i++) await rest()
  await expect(page.getByText(/Summer 6 · Year 1 · Rain/)).toBeVisible()
  expect(starts.filter((s) => s === 'loop 19.00')).toHaveLength(1)
  expect(starts.filter((s) => s === 'loop 23.00')).toHaveLength(1)
})
