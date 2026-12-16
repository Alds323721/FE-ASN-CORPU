import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

function preloadHeroLcpImages() {
  return {
    name: 'preload-hero-lcp-images',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx?.bundle) return []
        const files = Object.keys(ctx.bundle)
        const mobileLcp = files.find((name) => /^assets\/slogan_asn_buleleng_white-.*\.webp$/.test(name))
        const desktopLcp = files.find((name) => /^assets\/asn_workers_team-.*\.webp$/.test(name))
        const tags = []
        if (mobileLcp) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: `/${mobileLcp}`,
              media: '(max-width: 1023px)',
              fetchpriority: 'high',
            },
            injectTo: 'head',
          })
        }
        if (desktopLcp) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              href: `/${desktopLcp}`,
              media: '(min-width: 1024px)',
              fetchpriority: 'high',
            },
            injectTo: 'head',
          })
        }
        return tags
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadHeroLcpImages()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      '.ngrok-free.app'
    ]
  }
})
