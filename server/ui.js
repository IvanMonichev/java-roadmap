import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'

const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
  entryPoints: ['public/js/app.jsx'],
  bundle: true,
  jsx: 'automatic',
  format: 'esm',
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
})
export const assets = new Map([['ui/app.js', outputFiles[0].contents]])

export const publicRoot = new URL('../public/', import.meta.url)
export const files = new Set([
  'assets/fonts/cyrillic.woff2',
  'assets/fonts/latin.woff2',
  'assets/images/icons.svg',
  'assets/images/peak.svg',
  'assets/licenses/Lucide-LICENSE.txt',
  'assets/licenses/Manrope-LICENSE.txt',
  'index.html',
  'styles/styles.css',
])
