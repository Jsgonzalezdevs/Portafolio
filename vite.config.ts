import { resolve } from 'node:path'
import { defineConfig, configDefaults, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { negocio, jsonLd } from './src/wilcar/data/negocio.ts'

// sitemap.xml se genera en cada build para que <lastmod> sea siempre la fecha
// del último despliegue (a mano se quedaba meses atrás).
const sitemap = (): Plugin => ({
  name: 'sitemap',
  apply: 'build',
  generateBundle() {
    const hoy = new Date().toISOString().slice(0, 10)
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://juliangonzalez.lat/</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
    })
  },
})

// /wilcar-ibague: title, description, Open Graph y JSON-LD salen del mismo
// archivo que usa la página (negocio.ts), así no hay dos copias que se desfasen.
const wilcarHead = (): Plugin => ({
  name: 'wilcar-head',
  transformIndexHtml(html, ctx) {
    if (!html.includes('<!--wilcar:head-->')) return html
    // Precarga la fuente del titular: sin ella el H1 cambia de alto al llegar
    // la fuente y mueve el hero (CLS).
    const fuente = Object.keys(ctx.bundle ?? {}).find((f) => /big-shoulders-display-latin-900-normal-.*\.woff2$/.test(f))
    const { sitio } = negocio
    const e = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
    const head = [
      fuente ? `<link rel="preload" href="/${fuente}" as="font" type="font/woff2" crossorigin />` : '',
      `<title>${e(sitio.titulo)}</title>`,
      `<meta name="description" content="${e(sitio.descripcion)}" />`,
      sitio.indexar ? '' : '<meta name="robots" content="noindex, nofollow" />',
      `<link rel="canonical" href="${sitio.url}" />`,
      '<meta property="og:type" content="website" />',
      '<meta property="og:locale" content="es_CO" />',
      `<meta property="og:site_name" content="${e(negocio.nombreLargo)}" />`,
      `<meta property="og:url" content="${sitio.url}" />`,
      `<meta property="og:title" content="${e(sitio.titulo)}" />`,
      `<meta property="og:description" content="${e(sitio.descripcion)}" />`,
      `<meta property="og:image" content="${sitio.ogImagen}" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`,
    ].filter(Boolean)
    return html.replace('<!--wilcar:head-->', head.join('\n    '))
  },
})

// En dev y preview, lo mismo que hacen los rewrites de vercel.json: /wilcar-ibague
// (sin barra) y cualquier subruta sirven la página de Wilcar, que pinta su 404.
const wilcarRutas = (): Plugin => {
  const reescribir = (req: { url?: string }, _res: unknown, next: () => void) => {
    const [ruta, query = ''] = (req.url ?? '').split('?')
    if (/^\/wilcar-ibague(\/[^.]*)?$/.test(ruta) && ruta !== '/wilcar-ibague/') {
      req.url = '/wilcar-ibague/' + (ruta === '/wilcar-ibague' ? '' : 'index.html') + (query ? `?${query}` : '')
    }
    next()
  }
  return {
    name: 'wilcar-rutas',
    configureServer: (server) => void server.middlewares.use(reescribir),
    configurePreviewServer: (server) => void server.middlewares.use(reescribir),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sitemap(),
    wilcarHead(),
    wilcarRutas(),
  ],
  build: {
    sourcemap: false,
    // chrome106: techo de Chrome/WebView en Android 6 (tablet del asistente, /app).
    target: ['es2020', 'chrome106'],
    cssTarget: ['chrome106'],
    cssMinify: true,
    rollupOptions: {
      // /app es una página aparte (dashboard de la tablet): no carga nada del portafolio.
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        app: resolve(import.meta.dirname, 'app/index.html'),
        // Propuesta de sitio para Wilcar (taller en Ibagué): página aparte, bundle propio.
        wilcar: resolve(import.meta.dirname, 'wilcar-ibague/index.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    // mac-agent usa node:test y corre aparte (npm test dentro de mac-agent/).
    exclude: [...configDefaults.exclude, 'mac-agent/**'],
  },
})
