// Pre-renders the background textures used by the hero atmosphere into PNGs.
// Images are far cheaper for the browser to rasterize than stacked CSS gradients
// (this keeps the first frame light and Lighthouse mobile performance high).
// Run with `npm run assets`.
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { Resvg } from '@resvg/resvg-js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'src/assets')
await mkdir(out, { recursive: true })
const png = (svg) => new Resvg(svg).render().asPng()

const BG = '#0a0a0b'
const TEAL = '#2dd4bf'

// 1. Film grain tile (white specks at low alpha)
await writeFile(
  path.join(out, 'noise.png'),
  png(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
    <filter id="n" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0"/>
    </filter>
    <rect width="128" height="128" filter="url(#n)"/>
  </svg>`),
)

// 2. Dot-grid tile: one soft dot per 44px cell, rendered at 2x for a 22px CSS tile
await writeFile(
  path.join(out, 'dot.png'),
  png(`<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44">
    <circle cx="22" cy="22" r="2.1" fill="#fff" fill-opacity=".13"/>
  </svg>`),
)

// 3. Atmosphere: edge vignette (fades the dots into the background) + two teal light leaks.
//    Low resolution on purpose: it is stretched over the hero and is soft anyway.
await writeFile(
  path.join(out, 'atmosphere.png'),
  png(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 400 300">
    <defs>
      <radialGradient id="v" cx="50%" cy="40%" r="62%">
        <stop offset="0.3" stop-color="${BG}" stop-opacity="0"/>
        <stop offset="1" stop-color="${BG}" stop-opacity="1"/>
      </radialGradient>
      <radialGradient id="a" cx="78%" cy="30%" r="42%">
        <stop offset="0" stop-color="${TEAL}" stop-opacity=".14"/>
        <stop offset=".55" stop-color="${TEAL}" stop-opacity=".045"/>
        <stop offset="1" stop-color="${TEAL}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="b" cx="0%" cy="62%" r="34%">
        <stop offset="0" stop-color="${TEAL}" stop-opacity=".08"/>
        <stop offset="1" stop-color="${TEAL}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="400" height="300" fill="url(#v)"/>
    <rect width="400" height="300" fill="url(#a)"/>
    <rect width="400" height="300" fill="url(#b)"/>
  </svg>`),
)

console.log('Generated src/assets/noise.png, dot.png, atmosphere.png')
