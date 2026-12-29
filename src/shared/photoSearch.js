import gallery from '../data/gallery.json'

const { photos } = gallery
const SKIP = new Set(['the', 'and', 'a', 'my', 'with', 'of', 'at', 'in', 'photo', 'photos'])
const knownTags = new Set(photos.flatMap((photo) => photo.tags))

function matches(tag, word) {
  if (knownTags.has(word)) return tag === word
  return word.length > 2 && (tag.startsWith(word) || (tag.length > 2 && word.startsWith(tag)))
}

/** Photo indexes that fit the typed words, best first. Null when nothing was searched for. */
export function findPhotos(text) {
  const words = text.toLowerCase().split(/[^a-z]+/).filter((word) => word.length > 1 && !SKIP.has(word))
  if (!words.length) return null
  return photos
    .map((photo, index) => {
      const places = words.map((word) => photo.tags.findIndex((tag) => matches(tag, word))).filter((at) => at >= 0)
      return { index, score: places.reduce((sum, at) => sum + 10 - at, 0) }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.index)
}

export function describeSearch(text, found, focus) {
  const word = text.trim()
  if (focus >= 0) return 'Tap the photo again to put it back.'
  if (!found) return `All ${photos.length} photos. Drag to spin, tap to open.`
  if (!found.length) return `Nothing close to “${word}”. Try tea.`
  return `${found.length} ${found.length === 1 ? 'photo is' : 'photos are'} close to “${word}”.`
}
