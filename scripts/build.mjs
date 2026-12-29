/**
 * npm run build, in four steps: the browser code, the page as real HTML, the not-found page and the service worker.
 */
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, transformWithOxc } from 'vite'

const DIST = 'dist'
const read = (file) => readFile(file, 'utf8')
const sha256 = (data, encoding) => createHash('sha256').update(data).digest(encoding)

process.env.VITE_VERCEL ??= process.env.VERCEL ?? ''
await build({ logLevel: 'warn' })
const manifest = JSON.parse(await read(`${DIST}/.vite/manifest.json`))
const entries = { web: manifest['src/web/main.jsx'], phone: manifest['src/phone/main.jsx'] }

// Kept out of dist, because it never ships
const serverDir = await mkdtemp(path.join(tmpdir(), 'portfolio-'))
await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.jsx', outDir: serverDir, emptyOutDir: true, copyPublicDir: false } })
await writeFile(`${serverDir}/package.json`, '{"type":"module"}')
const server = await import(pathToFileURL(`${serverDir}/entry-server.js`))
await rm(serverDir, { recursive: true })

const cssFiles = [...new Set([...collect(entries.web, 'css'), ...collect(entries.phone, 'css')])]
const css = (await Promise.all(cssFiles.map((file) => read(`${DIST}/${file}`)))).join('')
const font = `/${Object.values(manifest).flatMap((chunk) => chunk.assets ?? []).find((file) => file.endsWith('.woff2'))}`
const boot = (await transformWithOxc(await read('src/boot.js'), 'boot.js')).code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s*\n\s*/g, '\n').trim()

/** Files of one kind that a chunk needs, including those of the chunks it imports. */
function collect(chunk, kind) {
  const own = kind === 'js' ? [chunk.file] : (chunk[kind] ?? [])
  return [...(chunk.imports ?? []).flatMap((key) => collect(manifest[key], kind)), ...own]
}

/** Every script a layout can load, now or later. */
function everyScript(key, seen = new Set()) {
  if (seen.has(key)) return []
  seen.add(key)
  const { file, imports = [], dynamicImports = [] } = manifest[key]
  return [file, ...[...imports, ...dynamicImports].flatMap((next) => everyScript(next, seen))]
}

async function checkPolicy() {
  const policy = JSON.stringify(JSON.parse(await read('vercel.json')).headers)
  const hash = `'sha256-${sha256(boot, 'base64')}'`
  if (!policy.includes(hash)) throw new Error(`src/boot.js changed. Put ${hash} in script-src in vercel.json.`)
}
await checkPolicy()

const template = await read('index.html')
const { web, phone, notFound } = server.render()
const webFiles = collect(entries.web, 'js')
const phoneFiles = collect(entries.phone, 'js')
const shared = webFiles.filter((file) => phoneFiles.includes(file))

const portrait = `<link rel="preload" as="image" type="image/avif" imagesrcset="${server.srcSetOf(server.PORTRAIT, 'avif')}" imagesizes="${server.PORTRAIT_SIZES}" fetchpriority="high">`
const fontLink = `<link rel="preload" as="font" type="font/woff2" href="${font}" crossorigin>`
const fill = (html, parts) => Object.entries(parts).reduce((page, [name, value]) => page.replace(`<!--${name}-->`, () => value), html)

const content = fill(template, {
  head: [
    portrait,
    fontLink,
    ...shared.map((file) => `<link rel="modulepreload" href="/${file}">`),
    `<meta name="layout-web" content="/${entries.web.file}">`,
    `<meta name="layout-phone" content="/${entries.phone.file}">`,
    `<style>${css}</style>`,
    `<script>${boot}</script>`,
  ].join('\n    '),
  web,
  phone,
})
// Same content, same version. The page compares its own with the one of the newest service worker.
const version = sha256(content, 'hex').slice(0, 16)
const page = content.replace('</head>', `  <meta name="version" content="${version}">\n  </head>`)
await writeFile(`${DIST}/index.html`, page)

// Vercel serves 404.html, with a 404 status, for unknown addresses. It needs no JavaScript.
await writeFile(
  `${DIST}/404.html`,
  fill(template, { head: `${fontLink}\n    <meta name="robots" content="noindex">\n    <style>${css}</style>`, web: notFound })
    .replace(/<title>.*?<\/title>/, '<title>Page not found, Sarwar Hossain</title>')
    .replace(/\s*<meta name="robots" content="index[^>]*>/, '')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, ''),
)

const portraitFile = server.srcSetOf(server.PORTRAIT, 'avif').split(', ')[1].split(' ')[0]
const stored = new Set(shared)
const layouts = Object.fromEntries(
  ['web', 'phone'].map((name) => [name, everyScript(`src/${name}/main.jsx`).filter((file) => !stored.has(file)).map((file) => `/${file}`)]),
)
const precache = [
  { url: '/index.html', revision: version },
  ...[font, portraitFile, ...shared.map((file) => `/${file}`)].map((url) => ({ url, revision: null })),
]
await build({
  configFile: false,
  logLevel: 'warn',
  define: { __PRECACHE__: JSON.stringify(precache), __LAYOUTS__: JSON.stringify(layouts), __VERSION__: JSON.stringify(version), 'process.env.NODE_ENV': '"production"' },
  build: { outDir: DIST, emptyOutDir: false, copyPublicDir: false, target: 'es2020', lib: { entry: 'src/sw.js', formats: ['iife'], name: 'sw', fileName: () => 'sw.js' } },
})

await rm(`${DIST}/.vite`, { recursive: true })
console.log(`Built. index.html ${(page.length / 1024).toFixed(0)} KB, ${precache.length} files in the offline shell.`)
