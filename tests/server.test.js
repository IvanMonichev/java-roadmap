import test from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../server/index.js'
test('server serves browser modules and rejects private files', async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const origin = `http://127.0.0.1:${server.address().port}`
    for (const path of ['/', '/ui/app.js', '/styles/styles.css']) {
      const res = await fetch(origin + path)
      assert.equal(res.status, 200)
      assert.match(res.headers.get('content-type'), /text\/(html|css|javascript)/)
      assert.ok((await res.text()).length > 0)
    }
    for (const path of [
      '/package.json',
      '/.git/config',
      '/server/index.js',
      '/tests/state.test.js',
      '/node_modules/esbuild/package.json',
      '/missing',
    ])
      assert.equal((await fetch(origin + path)).status, 404)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
