/**
 * Turns the originals in media/ into the pictures the site ships: AVIF and WebP at several widths, without metadata.
 * Run `npm run images` after adding or changing an original, then commit public/img and src/data/images.json.
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'

const OUT = 'public/img'
// Leaves half the processor free; each worker encodes on a single thread
const WORKERS = Math.max(1, Math.floor(availableParallelism() / 2))
sharp.concurrency(1)

const GROUPS = [
  { files: ['media/portrait.webp'], widths: [480, 720, 864], avif: 58, webp: 78 },
  { dir: 'media/photos', widths: [320, 640, 1000], avif: 48, webp: 70 },
  { dir: 'media/projects', widths: [288, 580, 900, 1400], avif: 52, webp: 74 },
]

/** Reads one original and lists the files it should become. */
async function describe(file, { widths, avif, webp }) {
  const name = path.basename(file, path.extname(file))
  const source = await readFile(file)
  const hash = createHash('sha256').update(source).update(JSON.stringify([widths, avif, webp])).digest('hex').slice(0, 8)
  const { width, height } = await sharp(source).metadata()

  // Never enlarge. A width close to the original is replaced by the original itself.
  const fitting = widths.filter((w) => w < width * 0.9)
  const sizes = fitting.length < widths.length ? [...fitting, Math.min(width, widths.at(-1))] : fitting

  const encodings = sizes.flatMap((w) => [
    { file: `${name}-${w}.${hash}.avif`, w, format: 'avif', options: { quality: avif, effort: 4 } },
    { file: `${name}-${w}.${hash}.webp`, w, format: 'webp', options: { quality: webp, effort: 5 } },
  ])
  return { name, source, encodings, facts: { width, height, widths: sizes, hash } }
}

async function encode({ source, file, w, format, options }) {
  const target = path.join(OUT, file)
  // The name holds a hash of the original and its settings, so an existing file is already right
  if (!existsSync(target)) await sharp(source).resize({ width: w }).toFormat(format, options).toFile(target)
}

await mkdir(OUT, { recursive: true })

const pictures = []
for (const group of GROUPS) {
  const files = group.files ?? (await readdir(group.dir)).sort().map((f) => path.join(group.dir, f))
  pictures.push(...(await Promise.all(files.map((file) => describe(file, group)))))
}

const queue = pictures.flatMap((p) => p.encodings.map((e) => ({ ...e, source: p.source })))
const wanted = new Set(queue.map((job) => job.file))
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await encode(job)
  }),
)
for (const file of await readdir(OUT)) if (!wanted.has(file)) await rm(path.join(OUT, file))

const index = Object.fromEntries(pictures.map((p) => [p.name, p.facts]))
await writeFile('src/data/images.json', `${JSON.stringify(index, null, 2)}\n`)
console.log(`${pictures.length} pictures, ${wanted.size} files in ${OUT}`)
