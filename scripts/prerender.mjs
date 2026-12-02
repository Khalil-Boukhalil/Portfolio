// Renders the React app to static HTML and injects it into dist/index.html,
// so content is visible to crawlers and paints before JavaScript loads.
// Also writes sitemap.xml from the site URL in src/data/content.ts.
import { readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const serverDir = path.join(root, 'dist-server')

const { render } = await import(pathToFileURL(path.join(serverDir, 'entry-server.js')).href)

const htmlPath = path.join(dist, 'index.html')
const template = await readFile(htmlPath, 'utf8')
if (!template.includes('<!--app-html-->')) throw new Error('Placeholder <!--app-html--> not found in dist/index.html')

// Preload the Latin subsets of both fonts so they arrive before first paint (avoids layout shift).
const assets = await readdir(path.join(dist, 'assets'))
const base = template.match(/src="([^"]*)assets\//)?.[1] ?? '/'
const preloads = assets
  .filter((f) => /^geist(-mono)?-latin-wght-normal-.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" href="${base}assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

const appHtml = render()
await writeFile(
  htmlPath,
  template.replace('<!--app-html-->', appHtml).replace('</title>', `</title>\n    ${preloads}`),
)

// sitemap.xml: read the canonical URL that Vite already injected.
const canonical = template.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
if (canonical) {
  const today = new Date().toISOString().slice(0, 10)
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${canonical}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap)
}

await rm(serverDir, { recursive: true, force: true })
console.log(`Prerendered dist/index.html (${(appHtml.length / 1024).toFixed(1)} KB of markup) + sitemap.xml`)
