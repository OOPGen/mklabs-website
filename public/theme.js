/*
 * Applies the saved or system theme before the page paints, so dark-mode
 * visitors never see a white flash. Loaded as a blocking <script> in <head>;
 * kept as a file rather than inline so the Content-Security-Policy can forbid
 * inline scripts. Must stay tiny and must never throw.
 *
 * It also picks the colour palette, purple or navy & teal, flipping it on
 * every page load, every 10 seconds and (through window.mklabsFlipPalette)
 * each time a visitor comes back to the home page. With it goes the home hero photo, which
 * takes turns between two pictures, each tinted for the palette; it is
 * handed to the CSS as --hero-photo and, on the home page, downloaded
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

  // a "look" is a palette (purple or teal) with one of the two hero photos
  // (the mouse with the portal, or the arch with the moon), each photo tinted
  // for the palette. Every switch flips the palette, and every other switch
  // the photo too, so a visitor goes round all four:
  //   purple portal -> teal arch -> purple arch -> teal portal -> ...
  function other(palette) {
    return palette === 'teal' ? 'purple' : 'teal'
  }
  function nextLook(look) {
    var palette = other(look.palette)
    var photo = palette === 'teal' ? (look.photo === 'arch' ? 'portal' : 'arch') : look.photo
    return { palette: palette, photo: photo }
  }

  // the hero photo for a look, at the smallest size that is sharp here:
  // it fills the screen on a phone and 64% of it on a wide screen
  function heroPhoto(look) {
    var wide = window.matchMedia('(min-width: 1024px), (orientation: landscape) and (min-width: 640px)').matches
    var needed = window.innerWidth * (wide ? 0.64 : 1) * (window.devicePixelRatio || 1)
    if (look.photo === 'arch') return '/hero-arch-' + look.palette + (needed <= 640 ? '-640' : '') + '.webp'
    var size = needed <= 640 ? '-640' : needed <= 768 ? '-768' : ''
    return '/hero-portal' + (look.palette === 'teal' ? '-teal' : '') + size + '.webp'
  }

  function apply(look, previous) {
    if (look.palette === 'teal') root.classList.add('palette-teal')
    else root.classList.remove('palette-teal')
    if (look.photo === 'arch') root.classList.add('hero-arch')
    else root.classList.remove('hero-arch')
    try {
      root.style.setProperty('--hero-photo', 'url(' + heroPhoto(look) + ')')
    } catch (error) {
      /* the CSS falls back to the full-size portal photo */
    }
    try {
      localStorage.setItem('mklabs-palette', look.palette)
      localStorage.setItem('mklabs-hero', look.photo)
    } catch (error) {
      /* storage blocked — the switch just is not remembered */
    }
    // tell the home page, which animates its picture from the old to the new
    if (previous) {
      try {
        window.dispatchEvent(
          new CustomEvent('mklabs:look', {
            detail: { photo: heroPhoto(look), previous: heroPhoto(previous), previousKind: previous.photo }
          })
        )
      } catch (error) {
        /* very old browser: the picture just switches */
      }
    }
    return look
  }

  // every page load moves on from the look saved by the last one; with
  // storage blocked there is nothing to move on from, so the site stays on
  // the purple portal
  var last = { palette: 'teal', photo: 'portal' }
  try {
    last = {
      palette: localStorage.getItem('mklabs-palette') === 'teal' ? 'teal' : 'purple',
      photo: localStorage.getItem('mklabs-hero') === 'arch' ? 'arch' : 'portal'
    }
  } catch (error) {
    /* storage blocked */
  }
  var current = apply(nextLook(last))

  function fetchPhoto(look) {
    var image = new Image()
    image.decoding = 'async'
    image.src = heroPhoto(look)
    return image
  }

  // moves the site on to the next look: on a return to the home page
  // (src/pages/Home.jsx) and every 10 seconds. The colours fade across for a
  // second (html.palette-fading, src/index.css). On the home page they wait
  // for the new photo (up to 1.5s), so the two change together instead of
  // the colours switching while the old photo, or none, still shows.
  var fading = 0
  window.mklabsFlipPalette = function () {
    var next = nextLook(current)
    var done = false
    function flip() {
      if (done) return
      done = true
      root.classList.add('palette-fading')
      clearTimeout(fading)
      fading = setTimeout(function () {
        root.classList.remove('palette-fading')
      }, 1100)
      current = apply(next, current)
      // and fetch the photo after it, ready for the next switch
      if (location.pathname === '/') fetchPhoto(nextLook(current))
    }
    if (location.pathname !== '/') return flip()
    var image = fetchPhoto(next)
    if (image.complete) flip()
    else {
      image.onload = flip
      image.onerror = flip
      setTimeout(flip, 1500)
    }
  }

  // every 10 seconds, while the tab is in view; not for visitors who ask
  // their device for reduced motion, who see a new look on each visit instead
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) {
    setInterval(function () {
      if (!document.hidden) window.mklabsFlipPalette()
    }, 10000)
  }

  // the next refresh, or the next return to the home page, shows the next
  // look: once this page has loaded and the phone is idle, fetch that
  // look's photo into the cache so the switch is instant. Skipped for
  // visitors who have asked to save data.
  window.addEventListener('load', function () {
    var connection = navigator.connection
    if (connection && connection.saveData) return
    var fetchOther = function () {
      fetchPhoto(nextLook(current))
    }
    if (window.requestIdleCallback) window.requestIdleCallback(fetchOther, { timeout: 5000 })
    else setTimeout(fetchOther, 2000)
  })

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
