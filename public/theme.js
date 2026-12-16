/*
 * Applies the saved or system theme before the page paints, so dark-mode
 * visitors never see a white flash. Loaded as a blocking <script> in <head>;
 * kept as a file rather than inline so the Content-Security-Policy can forbid
 * inline scripts. Must stay tiny and must never throw.
 *
 * It also picks the colour palette, alternating between visits: purple on one
 * visit, navy & teal on the next. The choice is kept for the whole visit
 * (sessionStorage), so the colours never change while someone is browsing; a
 * new visit flips the last palette saved in localStorage. With storage
 * blocked, the site stays purple.
 *
 * Last, it picks the home hero photo for that palette (the teal one is the
 * same picture with its purple light turned teal) at the smallest size that
 * is sharp on this screen, hands it to the CSS as --hero-photo and, on the
 * home page, starts downloading it now — so only one photo is ever fetched.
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

  var palette = 'purple'
  try {
    palette = sessionStorage.getItem('mklabs-palette')
    if (palette !== 'teal' && palette !== 'purple') {
      palette = localStorage.getItem('mklabs-palette') === 'teal' ? 'purple' : 'teal'
      localStorage.setItem('mklabs-palette', palette)
      sessionStorage.setItem('mklabs-palette', palette)
    }
  } catch (error) {
    /* storage blocked — keep the default palette */
  }
  if (palette === 'teal') document.documentElement.classList.add('palette-teal')

  try {
    // the photo fills the screen on a phone and 64% of it on a wide screen
    var wide = window.matchMedia('(min-width: 1024px), (orientation: landscape) and (min-width: 640px)').matches
    var needed = window.innerWidth * (wide ? 0.64 : 1) * (window.devicePixelRatio || 1)
    var size = needed <= 640 ? '-640' : needed <= 768 ? '-768' : ''
    var photo = '/hero-portal' + (palette === 'teal' ? '-teal' : '') + size + '.webp'
    document.documentElement.style.setProperty('--hero-photo', 'url(' + photo + ')')
    if (location.pathname === '/') {
      var link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.type = 'image/webp'
      link.href = photo
      link.setAttribute('fetchpriority', 'high')
      document.head.appendChild(link)
    }
  } catch (error) {
    /* the CSS falls back to the full-size purple photo */
  }
})()
