/** Stops the page behind a dialog from scrolling, without the sideways jump when a scrollbar disappears. */
export function holdPage(isHeld) {
  const { style, clientWidth } = document.documentElement
  if (isHeld && window.innerWidth > clientWidth) style.scrollbarGutter = 'stable'
  style.overflow = isHeld ? 'hidden' : ''
  if (!isHeld) style.scrollbarGutter = ''
}
