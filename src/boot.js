/**
 * Runs in the head, before the first paint: shows the layout that fits this screen and loads only its code.
 * It is the only inline script. Its hash is in vercel.json, and the build stops if the two differ.
 */
;(function (doc) {
  var narrow = matchMedia('(max-width: 719.98px)')
  var loaded = {}
  function load() {
    var name = narrow.matches ? 'phone' : 'web'
    if (loaded[name]) return
    loaded[name] = true
    var script = doc.createElement('script')
    script.type = 'module'
    script.src = doc.querySelector('meta[name="layout-' + name + '"]').content
    script.onerror = function () {
      loaded[name] = false
    }
    doc.head.appendChild(script)
  }
  doc.documentElement.className = 'js'
  load()
  // Turning a phone or resizing a window can cross into the other layout
  narrow.addEventListener('change', load)
})(document)
