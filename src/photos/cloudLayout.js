import gallery from '../data/gallery.json'
import images from '../data/images.json'

export const ratios = gallery.photos.map(({ image }) => images[image].width / images[image].height)
const COUNT = ratios.length
const GOLDEN_ANGLE = 2.39996

/** All photos on a slowly turning globe: near ones are large and clear, far ones small and faint. */
export function globe(turn, width, height, isSmall) {
  const tall = isSmall ? Math.min(height * 0.27, width * 0.36) : height * 0.39
  const radiusX = Math.min(width * 0.5 - tall * 0.34, height * 0.94)
  const radiusY = height * 0.5 - tall * 0.36
  return ratios.map((_, i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT
    const ring = Math.sqrt(1 - y * y)
    const angle = i * GOLDEN_ANGLE + turn.y
    const depth = Math.sin(angle) * ring
    const seenY = y * Math.cos(turn.x) - depth * Math.sin(turn.x)
    const seenDepth = y * Math.sin(turn.x) + depth * Math.cos(turn.x)
    const near = (seenDepth + 1) / 2
    return {
      x: Math.cos(angle) * ring * radiusX,
      y: seenY * radiusY,
      height: tall * (0.34 + 0.66 * near),
      opacity: 0.38 + 0.62 * near,
      layer: Math.round(near * 100),
    }
  })
}

function bestRows(chosen, room, width, pad, gap) {
  let best = null
  for (let count = 1; count <= Math.min(4, chosen.length); count++) {
    const rows = Array.from({ length: count }, (_, k) =>
      chosen.slice(Math.round((k * chosen.length) / count), Math.round(((k + 1) * chosen.length) / count)),
    )
    const heights = rows.map((row) => (width - 2 * pad - (row.length - 1) * gap) / row.reduce((sum, i) => sum + ratios[i], 0))
    const height = Math.min((room - (count - 1) * gap) / count, ...heights)
    if (!best || height > best.height) best = { height, rows }
  }
  return best
}

/** The chosen photos as large as they fit, with the others lined up small underneath. */
export function rows(chosen, isOpen, width, height, isSmall) {
  const small = isSmall ? 46 : 74
  const caption = isOpen ? (isSmall ? 64 : 76) : 0
  const pad = isSmall ? 14 : 48
  const gap = isSmall ? 8 : 16
  const room = height - small - (isSmall ? 34 : 56) - caption
  const best = bestRows(chosen, room, width, pad, gap)
  const goal = []

  const total = best.rows.length * best.height + (best.rows.length - 1) * gap
  let y = -height / 2 + (isSmall ? 6 : 12) + (room - total) / 2 + best.height / 2
  for (const row of best.rows) {
    const rowWidth = row.reduce((sum, i) => sum + ratios[i] * best.height, 0) + (row.length - 1) * gap
    let x = -rowWidth / 2
    for (const i of row) {
      const own = ratios[i] * best.height
      goal[i] = { x: x + own / 2, y, height: best.height, opacity: 1, layer: 200 }
      x += own + gap
    }
    y += best.height + gap
  }

  const rest = ratios.map((_, i) => i).filter((i) => !chosen.includes(i))
  const span = width - 2 * pad - small
  rest.forEach((i, k) => {
    goal[i] = {
      x: -width / 2 + pad + small / 2 + (rest.length > 1 ? (span * k) / (rest.length - 1) : span / 2),
      y: height / 2 - small / 2 - (isSmall ? 8 : 18),
      height: small,
      opacity: 0.9,
      layer: 100 + k,
    }
  })
  return goal
}
