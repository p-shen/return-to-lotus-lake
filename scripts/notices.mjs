import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// Vite walks JS modules. Font files, generated CSS and the emitter already
// inside Phaser also travel with the game. Read their installed notices.
const output = new URL('../dist/notices.md', import.meta.url)
const project = createRequire(import.meta.url)
const phaser = createRequire(project.resolve('phaser'))
let notices = readFileSync(output, 'utf8').trimEnd()
for (const name of [
  '@fontsource-variable/lora',
  '@fontsource-variable/nunito-sans',
  'tailwindcss',
  'eventemitter3',
]) {
  if (notices.includes('## ' + name + ' - ')) continue
  const owner = name === 'eventemitter3' ? phaser : project
  const manifest = owner.resolve(name + '/package.json')
  const { version, license } = owner(manifest)
  const text = readFileSync(join(dirname(manifest), 'LICENSE'), 'utf8').trim()
  notices += '\n\n## ' + name + ' - ' + version + ' (' + license + ')\n\n' + text
}
writeFileSync(output, notices + '\n')
copyFileSync(new URL('../LICENSE', import.meta.url), new URL('LICENSE.txt', output))
