import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises'
import { assets, files, publicRoot } from './ui.js'

const dist = new URL('../dist/', import.meta.url)
await rm(dist, { recursive: true, force: true })

for (const name of [...files, ...assets.keys()]) {
  const target = new URL(name, dist)
  await mkdir(new URL('.', target), { recursive: true })
  if (assets.has(name)) await writeFile(target, assets.get(name))
  else await copyFile(new URL(name, publicRoot), target)
}
