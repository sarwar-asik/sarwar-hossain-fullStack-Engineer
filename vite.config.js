import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import chat from './api/chat.js'
import match from './api/match.js'
import visitors from './api/visitors.js'
import vercel from './vercel.json' with { type: 'json' }

/** Runs the real functions from api/ during `npm run dev` and `npm run preview`, so there is one copy of their logic. */
function localApi(env) {
  const visitor = `local-${Date.now()}` // each start gets its own question limit
  function use(server) {
    for (const [path, { fetch: handle }] of Object.entries({ '/api/chat': chat, '/api/match': match, '/api/visitors': visitors })) {
      server.middlewares.use(path, async (req, res) => {
        const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
        const request = new Request(`http://${req.headers.host}${path}`, {
          method: req.method,
          headers: { ...req.headers, 'x-real-ip': visitor },
          body: hasBody ? Readable.toWeb(req) : undefined,
          duplex: 'half',
        })
        const response = await handle(request)
        res.writeHead(response.status, Object.fromEntries(response.headers))
        if (response.body) Readable.fromWeb(response.body).pipe(res)
        else res.end()
      })
    }
  }
  return {
    name: 'local-api',
    config() {
      // A name server that drops a question costs 5 seconds on Linux, which looks like a broken chat. Ask again after one.
      process.env.RES_OPTIONS ??= 'timeout:1 attempts:3'
      for (const name of ['GROQ_API_KEY', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'IP_HASH_SECRET']) {
        if (env[name]) process.env[name] ??= env[name]
      }
    },
    configureServer: use,
    configurePreviewServer: use,
  }
}

/** Gives `npm run preview` the headers that Vercel sends, so the security policy is tested before a deploy. */
function vercelHeaders() {
  const rules = vercel.headers.map(({ source, headers }) => ({ matches: new RegExp(`^${source}$`), headers }))
  return {
    name: 'vercel-headers',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const { pathname } = new URL(req.url, 'http://localhost')
        for (const rule of rules) if (rule.matches.test(pathname)) rule.headers.forEach(({ key, value }) => res.setHeader(key, value))
        next()
      })
    },
  }
}

/** During `npm run dev` the page is rendered in the browser; the build prerenders it instead (scripts/build.mjs). */
function devPage() {
  return {
    name: 'dev-page',
    apply: 'serve',
    async transformIndexHtml(html) {
      const boot = await readFile('src/boot.js', 'utf8')
      const layouts = ['web', 'phone'].map((name) => `<meta name="layout-${name}" content="/src/${name}/main.jsx">`)
      return html.replace('<!--head-->', () => `${layouts.join('')}<script>${boot}</script>`).replace(/<!--(web|phone)-->/g, '')
    },
  }
}

export default defineConfig(({ mode, isSsrBuild }) => ({
  plugins: [localApi(loadEnv(mode, process.cwd(), '')), vercelHeaders(), devPage()],
  oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
  resolve: {
    // The code is written for React. Preact runs it in 7 KB instead of 60 KB; remove these lines to go back.
    alias: [
      { find: /^react\/jsx-(dev-)?runtime$/, replacement: 'preact/jsx-runtime' },
      { find: 'react-dom/client', replacement: 'preact/compat/client' },
      { find: 'react-dom/server', replacement: 'preact/compat/server' },
      { find: /^react(-dom)?$/, replacement: 'preact/compat' },
    ],
  },
  ssr: { noExternal: true },
  build: {
    target: 'es2020',
    cssTarget: ['chrome90', 'safari15', 'firefox100'],
    modulePreload: { polyfill: false },
    assetsInlineLimit: 0,
    ...(!isSsrBuild && {
      manifest: true,
      rolldownOptions: { input: { web: 'src/web/main.jsx', phone: 'src/phone/main.jsx' } },
    }),
  },
}))
