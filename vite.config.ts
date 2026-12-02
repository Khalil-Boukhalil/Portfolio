import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { site, hero, contact } from './src/data/content'

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Injects SEO meta tags from src/data/content.ts into index.html, so content lives in one place. */
function siteMeta(): Plugin {
  return {
    name: 'site-meta',
    transformIndexHtml(html) {
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: site.name,
        jobTitle: hero.roles[0],
        description: site.description,
        url: site.url,
        email: `mailto:${contact.email}`,
        address: { '@type': 'PostalAddress', addressLocality: 'Paris', addressCountry: 'FR' },
        alumniOf: [
          { '@type': 'CollegeOrUniversity', name: 'CNAM Paris' },
          { '@type': 'CollegeOrUniversity', name: 'Lebanese International University' },
        ],
        sameAs: contact.links.map((l) => l.href),
      }
      const vars: Record<string, string> = {
        SITE_TITLE: escape(site.title),
        SITE_DESCRIPTION: escape(site.description),
        SITE_URL: site.url,
        SITE_NAME: escape(site.name),
        OG_IMAGE: site.url + site.ogImage,
        LOCALE: site.locale,
        THEME_COLOR: site.themeColor,
        JSON_LD: JSON.stringify(jsonLd).replace(/</g, '\u003c'),
      }
      return html.replace(/%(\w+)%/g, (m, key: string) => vars[key] ?? m)
    },
  }
}

export default defineConfig({
  base: '/Portfolio/',
  plugins: [react(), tailwindcss(), siteMeta()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
  },
})
