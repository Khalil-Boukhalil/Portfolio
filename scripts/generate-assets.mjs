// Generates public/og-image.png, public/favicon.svg, public/favicon-32.png and
// public/apple-touch-icon.png. Run with `npm run assets` after changing name/roles.
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { Resvg } from '@resvg/resvg-js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = path.join(root, 'public')
await mkdir(pub, { recursive: true })

const fontDir = path.join(root, 'node_modules/geist/dist/fonts')
const fontFiles = [
  'geist-sans/Geist-Regular.ttf',
  'geist-sans/Geist-Medium.ttf',
  'geist-sans/Geist-SemiBold.ttf',
  'geist-mono/GeistMono-Regular.ttf',
  'geist-mono/GeistMono-Medium.ttf',
].map((f) => path.join(fontDir, f))

// Keep in sync with src/data/content.ts and the dark tokens in src/index.css
const C = {
  bg: '#0b0c0e',
  surface: '#111317',
  line: '#1f2329',
  lineStrong: '#2c323a',
  fg: '#e8eaed',
  muted: '#a0a6af',
  subtle: '#7f858f',
  accent: '#3ddcc4',
}
const name = 'Khalil Bou Khalil'
const roles = ['AI Engineer', 'AI Business Analysis', 'Generative AI']
const pitch = ['I turn business needs into production AI systems:', 'agents, RAG, LLM routing and automation.']
const url = 'khalil-boukhalil.github.io/Portfolio'

const render = (svg, width) =>
  new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Geist' },
  })
    .render()
    .asPng()

/* ── OG image ─────────────────────────────────────────────────────────── */
const W = 1200
const H = 630
let grid = ''
for (let x = 0; x <= W; x += 48) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`
for (let y = 0; y <= H; y += 48) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`

const curve = (a, b) => {
  const dx = (b[0] - a[0]) * 0.55
  return `M${a[0]},${a[1]} C${a[0] + dx},${a[1]} ${b[0] - dx},${b[1]} ${b[0]},${b[1]}`
}
// Diagram panel geometry
const px = 760
const py = 150
const pw = 360
const ph = 330
const srcs = [0.27, 0.5, 0.73].map((t) => [px + 40, py + ph * t])
const rtr = [px + pw / 2, py + ph / 2]
const mdls = [0.2, 0.5, 0.8].map((t) => [px + pw - 40, py + ph * t])
const edges =
  srcs.map((s) => `<path d="${curve(s, rtr)}" stroke="${C.lineStrong}"/>`).join('') +
  mdls.map((m, i) => `<path d="${curve(rtr, m)}" stroke="${i === 1 ? C.accent : C.lineStrong}" ${i === 1 ? 'stroke-opacity="0.7"' : ''}/>`).join('') +
  `<path d="${curve(srcs[1], rtr)}" stroke="${C.accent}" stroke-opacity="0.7"/>`
const nodes =
  srcs.map((s) => `<circle cx="${s[0]}" cy="${s[1]}" r="5" fill="${C.surface}" stroke="${C.lineStrong}"/>`).join('') +
  `<rect x="${rtr[0] - 19}" y="${rtr[1] - 19}" width="38" height="38" fill="${C.surface}" stroke="${C.accent}"/>` +
  [0, 1].flatMap((gx) => [0, 1].map((gy) => `<rect x="${rtr[0] - 7 + gx * 9}" y="${rtr[1] - 7 + gy * 9}" width="5" height="5" fill="${C.accent}"/>`)).join('') +
  mdls.map((m, i) => `<rect x="${m[0] - 6}" y="${m[1] - 6}" width="12" height="12" fill="${C.surface}" stroke="${i === 1 ? C.accent : C.lineStrong}"/>${i === 1 ? `<rect x="${m[0] - 3}" y="${m[1] - 3}" width="6" height="6" fill="${C.accent}"/>` : ''}`).join('')

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="fade" cx="35%" cy="40%" r="75%">
      <stop offset="0" stop-color="${C.bg}" stop-opacity="0"/>
      <stop offset="1" stop-color="${C.bg}" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <g stroke="#ffffff" stroke-opacity="0.04">${grid}</g>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <rect x="40.5" y="40.5" width="${W - 81}" height="${H - 81}" fill="none" stroke="${C.line}"/>

  <circle cx="86" cy="104" r="4" fill="${C.accent}"/>
  <text x="102" y="109" font-family="Geist Mono" font-weight="500" font-size="15" letter-spacing="2.2" fill="${C.subtle}">AI ENGINEER · PARIS</text>

  <text x="80" y="232" font-family="Geist" font-weight="600" font-size="92" letter-spacing="-4" fill="${C.fg}">Khalil</text>
  <text x="80" y="326" font-family="Geist" font-weight="600" font-size="92" letter-spacing="-4" fill="${C.fg}">Bou Khalil</text>

  <text x="82" y="384" font-family="Geist Mono" font-size="18" fill="${C.muted}">${roles.join(`  <tspan fill="${C.accent}">·</tspan>  `)}</text>
  <text font-family="Geist" font-size="23" fill="${C.muted}">
    <tspan x="80" y="452">${pitch[0]}</tspan>
    <tspan x="80" y="484">${pitch[1]}</tspan>
  </text>

  <line x1="40" y1="${H - 100}" x2="${W - 40}" y2="${H - 100}" stroke="${C.line}"/>
  <text x="80" y="${H - 62}" font-family="Geist Mono" font-size="15" fill="${C.subtle}">${url}</text>
  <text x="${W - 80}" y="${H - 62}" text-anchor="end" font-family="Geist Mono" font-size="15" fill="${C.subtle}">Agents · RAG · LLM routing · Governance</text>

  <rect x="${px + 0.5}" y="${py + 0.5}" width="${pw}" height="${ph}" fill="${C.surface}" fill-opacity="0.75" stroke="${C.line}"/>
  <text x="${px + 18}" y="${py - 14}" font-family="Geist Mono" font-size="13" fill="${C.subtle}">fig.01 · intent-based LLM routing</text>
  <g fill="none" stroke-width="1.4">${edges}</g>
  ${nodes}
</svg>`
await writeFile(path.join(pub, 'og-image.png'), render(og, W))

/* ── Favicon ──────────────────────────────────────────────────────────── */
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill="${C.bg}" stroke="${C.lineStrong}"/>
  <rect x="8" y="8" width="7" height="7" rx="1" fill="${C.subtle}"/>
  <rect x="17" y="8" width="7" height="7" rx="1" fill="${C.subtle}"/>
  <rect x="8" y="17" width="7" height="7" rx="1" fill="${C.subtle}"/>
  <rect x="17" y="17" width="7" height="7" rx="1" fill="${C.accent}"/>
</svg>
`
await writeFile(path.join(pub, 'favicon.svg'), favicon)
await writeFile(path.join(pub, 'favicon-32.png'), render(favicon, 32))

const touch = favicon.replace('rx="7"', 'rx="0"')
await writeFile(path.join(pub, 'apple-touch-icon.png'), render(touch, 180))

console.log('Generated og-image.png, favicon.svg, favicon-32.png, apple-touch-icon.png in /public')
