// Build original, sprite-aligned renders directly from the production meshes.
// Pass individual names (without .webp) to rebuild one sheet or scene.
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
const vite = await createServer({
  configFile: false,
  server: { host: '127.0.0.1', port: 5197, hmr: false, open: false },
  logLevel: 'error',
})
await vite.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  const page = await browser.newPage()
  page.on('pageerror', (err) => console.error(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(msg.text().slice(0, 180))
  })
  await page.goto(vite.resolvedUrls.local[0] + 'scripts/studio/')
  const all = await page.evaluate(async () => {
    window.studio = await import('./index.ts')
    return window.studio.names
  })
  const chosen = process.argv
    .slice(2)
    .flatMap((id) =>
      id === 'wardrobes'
        ? all.filter((id) => id.startsWith('characters/') && id.split('/').length === 3)
        : [id],
    )
  for (const id of chosen.length ? chosen : all) {
    if (!all.includes(id)) throw new Error('Unknown render ' + id)
    const data = await page.evaluate((name) => window.studio.render(name), id)
    if (!data.startsWith('data:image/webp;base64,')) throw new Error('Invalid render ' + id)
    const bytes = Buffer.from(data.split(',')[1], 'base64')
    const dest = (id.startsWith('characters/') ? 'public/' : 'public/art/') + id + '.webp'
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(dest, bytes)
    console.log(id, Math.round(bytes.length / 1024) + ' kB')
  }
} finally {
  await browser?.close()
  await vite.close()
}
