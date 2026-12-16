/*
 * Applies the saved or system theme before the page paints, so dark-mode
 * visitors never see a white flash. Loaded as a blocking <script> in <head>;
 * kept as a file rather than inline so the Content-Security-Policy can forbid
 * inline scripts. Must stay tiny and must never throw.
 *
 * It also picks the colour palette, purple or navy & teal, flipping it on
 * every page load (and, through window.mklabsFlipPalette, each time a visitor
 * comes back to the home page). With it goes the home hero photo for that
 * palette (the teal one is the same picture with its purple light turned
 * teal), handed to the CSS as --hero-photo and, on the home page, downloaded
 * straight away.
 */
(function () {
  var saved = null
  try {
    saved = localStorage.getItem('mklabs-theme')
  } catch (error) {
    /* storage blocked — fall back to the system setting */
  }
  var dark =
    saved === 'dark' ||
    (saved !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  if (dark) document.documentElement.classList.add('dark')

  var root = document.documentElement

  // the hero photo for a palette, at the smallest size that is sharp here:
  // it fills the screen on a phone and 64% of it on a wide screen
  function heroPhoto(palette) {
    var wide = window.matchMedia('(min-width: 1024px), (orientation: landscape) and (min-width: 640px)').matches
    var needed = window.innerWidth * (wide ? 0.64 : 1) * (window.devicePixelRatio || 1)
    var size = needed <= 640 ? '-640' : needed <= 768 ? '-768' : ''
    return '/hero-portal' + (palette === 'teal' ? '-teal' : '') + size + '.webp'
  }

  function apply(palette) {
    if (palette === 'teal') root.classList.add('palette-teal')
    else root.classList.remove('palette-teal')
    try {
      root.style.setProperty('--hero-photo', 'url(' + heroPhoto(palette) + ')')
    } catch (error) {
      /* the CSS falls back to the full-size purple photo */
    }
    try {
      localStorage.setItem('mklabs-palette', palette)
    } catch (error) {
      /* storage blocked — the flip just is not remembered */
    }
    return palette
  }

  // every page load flips the palette saved by the last one; with storage
  // blocked there is nothing to flip from, so the site stays purple
  var last = 'teal'
  try {
    last = localStorage.getItem('mklabs-palette') === 'teal' ? 'teal' : 'purple'
  } catch (error) {
    /* storage blocked */
  }
  var current = apply(last === 'teal' ? 'purple' : 'teal')

  // the home page calls this when a visitor comes back to it (src/pages/Home.jsx)
  window.mklabsFlipPalette = function () {
    current = apply(current === 'teal' ? 'purple' : 'teal')
  }

  // a browser that restores the home page from its back-forward cache (as
  // Safari and Firefox do) runs no script again: count that as a return too
  window.addEventListener('pageshow', function (event) {
    if (event.persisted && location.pathname === '/') window.mklabsFlipPalette()
  })

  // the home page opens on its photo: start downloading it now
  if (location.pathname === '/') {
    try {
      var link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.type = 'image/webp'
      link.href = heroPhoto(current)
      link.setAttribute('fetchpriority', 'high')
      document.head.appendChild(link)
    } catch (error) {
      /* the photo still loads from the CSS */
    }
  }
})()
