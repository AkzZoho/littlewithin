import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const built = new URL('../dist/', import.meta.url)
const assetFiles = (await readdir(new URL('assets/', built))).sort()
const shell = ['/index.html', '/manifest.webmanifest', '/icons/icon-192.png',
  '/icons/icon-512.png', '/icons/maskable-512.png', ...assetFiles.map((name) => '/assets/' + name)]
const template = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8')
const hash = createHash('sha256').update(template)
for (const path of shell) hash.update(await readFile(new URL(path.slice(1), built)))
const version = hash.digest('hex').slice(0, 12)

await writeFile(new URL('sw.js', built), template
  .replace('/* BUILD_VERSION */ null', JSON.stringify(version))
  .replace('/* SHELL_FILES */ null', JSON.stringify(shell)))
