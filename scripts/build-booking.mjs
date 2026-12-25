// Builds booking.barugamedicalcenter.com into dist-booking/ (GitHub Pages, repo garlan730/baruga-booking).
import { copyFile, mkdir, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { build } from 'vite'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'dist-booking')

// publicDir is off: the main site's photos, videos and TV pages don't belong here.
await build({
  root,
  publicDir: false,
  build: { outDir: out, emptyOutDir: true, rollupOptions: { input: path.join(root, 'booking.html') } },
})

await rename(path.join(out, 'booking.html'), path.join(out, 'index.html'))
await copyFile(path.join(out, 'index.html'), path.join(out, '404.html')) // any path opens the form
await mkdir(path.join(out, 'img'), { recursive: true })
for (const f of ['img/logo.png', 'favicon.ico', 'favicon-96.png', 'favicon-192.png', 'apple-touch-icon.png']) {
  await copyFile(path.join(root, 'public', f), path.join(out, f))
}
await writeFile(path.join(out, 'CNAME'), 'booking.barugamedicalcenter.com\n')
await writeFile(path.join(out, '.nojekyll'), '')
console.log('built dist-booking/')
