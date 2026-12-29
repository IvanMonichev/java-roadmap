import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { assets, files, publicRoot } from './ui.js'

const types = {
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  txt: 'text/plain',
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
}
export const server = http.createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html'
  if (!files.has(name) && !assets.has(name)) {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  try {
    const body = assets.get(name) ?? (await readFile(new URL(name, publicRoot)))
    res.writeHead(200, {
      'Content-Type': `${types[name.split('.').pop()]}; charset=utf-8`,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(body)
  } catch {
    res.writeHead(500)
    res.end('Unable to read file')
  }
})
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.listen(Number(process.env.PORT) || 3000, '127.0.0.1', () =>
    console.log(`Java Path: http://localhost:${server.address().port}`),
  )
}
