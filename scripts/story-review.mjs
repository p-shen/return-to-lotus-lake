// Local-only story review. Serve both drafts and keep explicit review snapshots outside git.
import { createServer } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'

const root = new URL('../', import.meta.url)
const notes = new URL('.lotus-review/', root)
const host = '127.0.0.1:4182'
const origin = 'http://' + host
async function standalone(name) {
  const file = new URL('docs/lotus-lake/' + name, root)
  let html = await readFile(file, 'utf8')
  for (const path of new Set(html.match(/\.\.\/\.\.\/public\/art\/[a-z-]+\.webp/g))) {
    const image = await readFile(new URL(path, file))
    html = html.replaceAll(path, 'data:image/webp;base64,' + image.toString('base64'))
  }
  return html
}
const current = await standalone('town-stories-02.html')
const original = await standalone('town-stories.html')
createServer(async (req, res) => {
  const end = (code, text = '') => {
    res.statusCode = code
    res.end(text)
  }
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  )
  if (req.headers.host !== host) return end(403)
  if (req.method === 'GET' && ['/', '/town-stories.html', '/draft-01'].includes(req.url)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    if (req.url === '/town-stories.html')
      res.setHeader('Content-Disposition', 'attachment; filename="town-stories.html"')
    return end(200, req.url === '/draft-01' ? original : current)
  }
  if (req.method !== 'POST' || req.url !== '/notes') return end(404)
  if (req.headers.origin !== origin || req.headers['x-lotus-review'] !== '1') return end(403)
  try {
    const buffers = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > 256 * 1024) return end(413)
      buffers.push(chunk)
    }
    const text = Buffer.concat(buffers).toString('utf8')
    if (!/^# Return to Lotus Lake · Town story review · Draft 0[12]\n/.test(text)) return end(400)
    await mkdir(notes, { recursive: true, mode: 0o700 })
    const name = Date.now() + '-' + randomUUID() + '.md'
    await writeFile(new URL(name, notes), text, { flag: 'wx', mode: 0o600 })
    console.log('Saved .lotus-review/' + name)
    end(201)
  } catch {
    end(500)
  }
}).listen(4182, '127.0.0.1', () => console.log('Story review at ' + origin))
