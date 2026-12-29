import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

function injectProductionCspMeta() {
  const cspContent = [
    "default-src 'self'",
    "script-src 'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://db.onlinewebfonts.com",
    "font-src 'self' data: https://fonts.gstatic.com https://db.onlinewebfonts.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "connect-src 'self' https://www.google.com/recaptcha/ https://fcm.googleapis.com https://firebaseinstallations.googleapis.com https://fcmregistrations.googleapis.com",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://drive.google.com https://docs.google.com https:",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ')

  return {
    name: 'inject-production-csp-meta',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: cspContent,
          },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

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
  plugins: [react(), tailwindcss(), preloadHeroLcpImages(), injectProductionCspMeta()],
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
