import { resolve } from 'node:path'
import { defineConfig, configDefaults, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sitemap(),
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
