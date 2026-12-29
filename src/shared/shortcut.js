/**
 * Long-pressing the icon of the installed app offers "Ask my AI", "My work" and "Contact" (manifest.webmanifest).
 * Each opens the page with ?go=…. Gives that word once and takes it out of the address.
 */
export function takeShortcut() {
  const url = new URL(location.href)
  const go = url.searchParams.get('go')
  if (go) {
    url.searchParams.delete('go')
    history.replaceState(history.state, '', url)
  }
  return go
}
