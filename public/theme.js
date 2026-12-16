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
})()
