import { copyFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import chatHandler from './api/chat.js'

/** Serves the real edge function during `npm run dev`, so there is only one copy of its logic. */
function localChatApi(env) {
  return {
    name: 'local-chat-api',
    apply: 'serve',
    configureServer(server) {
      process.env.GROQ_API_KEY ??= env.GROQ_API_KEY
      process.env.GROQ_MODEL ??= env.GROQ_MODEL

      server.middlewares.use('/api/chat', async (req, res) => {
        const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
        const response = await chatHandler(
          new Request(`http://${req.headers.host}/api/chat`, {
            method: req.method,
            headers: { ...req.headers },
            body: hasBody ? Readable.toWeb(req) : undefined,
            duplex: 'half',
          }),
        )
        res.writeHead(response.status, Object.fromEntries(response.headers))
        if (response.body) Readable.fromWeb(response.body).pipe(res)
        else res.end()
      })
    },
  }
}

/** Vercel serves 404.html, with a 404 status, for unknown paths. The router then shows the NotFound page. */
function notFoundPage() {
  return {
    name: 'not-found-page',
    apply: 'build',
    writeBundle: ({ dir }) => copyFile(`${dir}/index.html`, `${dir}/404.html`),
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      injectRegister: 'script-defer',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,woff2}', 'favicon.svg', 'portrait.webp'],
        // Only the basic Latin font is worth downloading ahead of time
        globIgnores: ['404.html', '**/*latin-ext*', '**/*vietnamese*', '**/anek-latin-extra*'],
      },
      manifest: {
        name: 'Sarwar Hossain, senior backend engineer',
        short_name: 'Sarwar',
        description: 'Portfolio of Sarwar Hossain, a senior backend engineer in Dhaka.',
        theme_color: '#1d4a86',
        background_color: '#dee6e5',
        display: 'standalone',
        scope: '/',
        start_url: '/?source=pwa',
        categories: ['portfolio'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
    notFoundPage(),
    localChatApi(loadEnv(mode, process.cwd(), '')),
  ],
}))
