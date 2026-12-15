import { useEffect, useRef, useState } from 'react'

import { waLink } from '../data/site.js'
import Icon from './Icon.jsx'
import Magnetic from './Magnetic.jsx'
import useTheme from './useTheme.js'

/**
 * The round buttons stacked in the bottom-right corner of every page:
 *
 * - WhatsApp — the one WhatsApp entry that is always on screen. The top bars
 *   deliberately carry no WhatsApp button of their own, so there is never a
 *   second one competing with it. It opens the channel MKLabs actually
 *   answers on.
 * - Night mode — the site's one theme switch (the top bar has none).
 * - Back to top — shows once the page has been scrolled, and its ring fills
 *   as the visitor reads further down.
 */

const RING = 2 * Math.PI * 25 // circumference of the progress ring (r = 25)

export default function FloatingActions() {
  const [dark, toggleTheme] = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const ringRef = useRef(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0
      ringRef.current?.setAttribute('stroke-dashoffset', (RING * (1 - progress)).toFixed(2))
      setScrolled(window.scrollY > 400)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const toTop = () => {
    window.scrollTo({ top: 0 })
    // keyboard users land back at the start of the page, not on a button that has gone
    document.querySelector('a[href], button')?.focus({ preventScroll: true })
  }

  const round = 'grid h-14 w-14 place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-95'

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3 sm:bottom-7 sm:right-7">
      <Magnetic>
        <a
          href={waLink('Hello MKLabs! I saw your website and I have a question.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with MKLabs on WhatsApp"
          className={`${round} bg-whatsapp shadow-2xl shadow-whatsapp/40`}
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white" aria-hidden="true">
            <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.86 1.21 3.06c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 5.83 2.42 8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23z" />
          </svg>
        </a>
      </Magnetic>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={dark ? 'Switch to light mode' : 'Switch to night mode'}
        className={`${round} logo-gradient text-white shadow-2xl shadow-violet/40`}
      >
        <Icon name={dark ? 'sun' : 'moon'} className="h-6 w-6" />
      </button>

      {/* back to top: the ring around it fills as the page is read */}
      <button
        type="button"
        onClick={toTop}
        aria-label="Back to the top of the page"
        tabIndex={scrolled ? 0 : -1}
        aria-hidden={!scrolled}
        className={`${round} relative bg-void-2/80 text-white shadow-xl shadow-black/30 backdrop-blur-md ${
          scrolled ? 'opacity-100' : 'pointer-events-none translate-y-3 scale-75 opacity-0'
        } transition-[opacity,transform] duration-300`}
      >
        <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="fab-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--color-cyan)' }} />
              <stop offset=".55" style={{ stopColor: 'var(--color-violet)' }} />
              <stop offset="1" style={{ stopColor: 'var(--color-magenta)' }} />
            </linearGradient>
          </defs>
          <circle cx="28" cy="28" r="25" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2.5" />
          <circle
            ref={ringRef}
            cx="28"
            cy="28"
            r="25"
            fill="none"
            stroke="url(#fab-ring)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={RING.toFixed(2)}
            strokeDashoffset={RING.toFixed(2)}
          />
        </svg>
        <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </div>
  )
}
