# Khalil Bou Khalil · Portfolio

Vite + React + TypeScript + Tailwind CSS v4. Static, prerendered at build time, deployed to GitHub Pages at
https://khalil-boukhalil.github.io/Portfolio/

## Edit content
All text lives in `src/data/content.ts` (search for `TODO`). SEO meta tags and JSON-LD are generated from the same file.

## Commands
```bash
npm install
npm run dev       # local dev server
npm run build     # typecheck → client build → SSR prerender → dist/ (+ sitemap.xml)
npm run preview   # serve dist/ at http://localhost:4173/Portfolio/
npm run assets    # regenerate og-image.png + favicons in public/
```

## Deploy
1. Create the repo `Khalil-Boukhalil/Portfolio` on GitHub and push to `main`.
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`.

## Notes
- `package.json` overrides `rollup` with `@rollup/wasm-node` (and Vite is pinned to v7) because Windows
  Smart App Control on the dev machine blocks the native Rollup/Rolldown binaries. If that policy is off,
  you can remove the override and upgrade Vite.
- Project screenshots go in `public/` and are referenced by the `image` field of each project.
