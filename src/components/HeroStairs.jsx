import { useEffect, useRef } from 'react'

/* The home hero's picture — the giant mouse with the glowing staircase up into
   its scroll wheel — with a figure walking up the stairs into the light, then
   starting again: "the future moves one step at a time".

   The photo is the original hero picture with the person who stood on the
   stairs painted out (brand/hero-portal-empty-stairs.png); the walker is an
   SVG silhouette laid over it in the photo's own pixel coordinates. The <img>
   and the <svg> both cover the frame from its centre (object-cover /
   preserveAspectRatio slice), so the two always line up, at any frame size.

   - Each frame is written straight to the SVG attributes inside
     requestAnimationFrame: no React state, nothing re-renders.
   - The loop stops while the hero is off screen.
   - Reduced motion shows one still frame: the walker part-way up, where the
     person in the original picture stood. */

// the photo's size
const W = 1024
const H = 1536

// the middle of the staircase, from the bottom step to the doorway, in photo pixels
const FROM = { x: 412, y: 1022 }
const TO = { x: 462, y: 726 }
// the walker's scale at the bottom and at the top (further away, so smaller)
const SCALE_FROM = 1.1
const SCALE_TO = 0.66

// timing of one loop, in seconds
const WALK = 8
const ENTER = 1.1 // fading into the light at the top
const REST = 0.9
const LOOP = WALK + ENTER + REST
const STEPS = 11 // steps taken on the way up

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
const f1 = (n) => n.toFixed(1)

/* The walker, seen from behind, with the feet at (0, 0) and about 220 units
   tall: legs, a hoodie, a backpack and a head, lit from the doorway ahead. */
function Walker() {
  const dark = '#060819'
  const rim = '#6E9BFF'
  return (
    <>
      <polyline data-part="legL" fill="none" stroke={dark} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <polyline data-part="legR" fill="none" stroke={dark} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse data-part="shoeL" rx="10" ry="6" fill="#0D1233" />
      <ellipse data-part="shoeR" rx="10" ry="6" fill="#0D1233" />
      <g data-part="body">
        <polyline data-part="armL" fill="none" stroke={dark} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        <polyline data-part="armR" fill="none" stroke={dark} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        {/* the hoodie: broad at the shoulders, gathered at the waist */}
        <path
          d="M-27 -174C-31 -150 -29 -124 -22 -98C-8 -94 8 -94 22 -98C29 -124 31 -150 27 -174C18 -184 -18 -184 -27 -174Z"
          fill={dark}
          stroke={rim}
          strokeOpacity=".5"
          strokeWidth="2"
        />
        {/* the hood, down on the shoulders */}
        <path d="M-17 -178C-14 -168 14 -168 17 -178" fill="none" stroke="#0D1233" strokeWidth="6" strokeLinecap="round" />
        {/* the backpack, high on the back */}
        <rect x="-15" y="-166" width="30" height="42" rx="9" fill="#0D1233" stroke={rim} strokeOpacity=".3" strokeWidth="1.5" />
        <path d="M-9 -150H9" stroke={rim} strokeOpacity=".25" strokeWidth="1.5" strokeLinecap="round" />
        {/* the head, lit from the doorway ahead */}
        <ellipse cx="0" cy="-196" rx="14" ry="16.5" fill={dark} stroke={rim} strokeOpacity=".75" strokeWidth="2" />
      </g>
    </>
  )
}

export default function HeroStairs({ className = '' }) {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const parts = {}
    root.querySelectorAll('[data-part]').forEach((el) => {
      parts[el.dataset.part] = el
    })

    const draw = (time) => {
      const t = time % LOOP
      const k = clamp(t / WALK) // how far up the stairs
      const x = FROM.x + (TO.x - FROM.x) * k
      const y = FROM.y + (TO.y - FROM.y) * k
      const scale = SCALE_FROM + (SCALE_TO - SCALE_FROM) * k

      // the stride: φ runs once per pair of steps
      const walking = t < WALK
      const phi = walking ? k * STEPS * Math.PI : 0
      const sin = Math.sin(phi)
      const liftL = Math.max(0, sin) * 26 // the foot climbing to the next step
      const liftR = Math.max(0, -sin) * 26
      const bob = Math.abs(sin) * 7

      // legs: hip, knee, foot — the lifting leg bends at the knee
      const leg = (side, lift) => {
        const hx = side * 11
        const fx = side * 12
        const kneeY = -50 - lift * 0.6
        return `${hx},${f1(-100 + bob)} ${f1(side * (13 + lift * 0.15))},${f1(kneeY + bob * 0.5)} ${fx},${f1(-lift)}`
      }
      parts.legL.setAttribute('points', leg(-1, liftL))
      parts.legR.setAttribute('points', leg(1, liftR))
      parts.shoeL.setAttribute('transform', `translate(-12 ${f1(2 - liftL)})`)
      parts.shoeR.setAttribute('transform', `translate(12 ${f1(2 - liftR)})`)

      // arms swing against the legs: seen from behind, the forward hand rises a little
      const arm = (side, swing) =>
        `${side * 28},-170 ${f1(side * 36)},${f1(-136 - swing * 4)} ${f1(side * (36 - swing * 3))},${f1(-106 - swing * 9)}`
      parts.armL.setAttribute('points', arm(-1, sin))
      parts.armR.setAttribute('points', arm(1, -sin))
      parts.body.setAttribute('transform', `translate(0 ${f1(bob)}) rotate(${f1(sin * 1.5)} 0 -100)`)

      // in at the bottom, then into the light at the top
      const fadeIn = clamp(t / 0.6)
      const enter = clamp((t - WALK) / ENTER)
      const opacity = t > WALK + ENTER ? 0 : fadeIn * (1 - enter)
      parts.walker.setAttribute(
        'transform',
        `translate(${f1(x)} ${f1(y - enter * 18)}) scale(${(scale * (1 - enter * 0.12)).toFixed(3)})`
      )
      parts.walker.setAttribute('opacity', opacity.toFixed(3))
      // the doorway flares as they step through
      parts.flare.setAttribute('opacity', (Math.sin(Math.PI * enter) * 0.85).toFixed(3))
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(WALK * 0.29)
      return
    }

    let raf = 0
    let start = 0
    let offset = 0
    const tick = (now) => {
      if (!start) start = now
      draw(offset + (now - start) / 1000)
      raf = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!raf) {
          start = 0
          raf = requestAnimationFrame(tick)
        }
      } else if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
        offset += start ? (performance.now() - start) / 1000 : 0
      }
    })
    draw(0)
    observer.observe(root)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={rootRef} className={`relative overflow-hidden ${className}`}>
      <img
        src="/hero-stairs.webp"
        srcSet="/hero-stairs-640.webp 640w, /hero-stairs-768.webp 768w, /hero-stairs.webp 1024w"
        sizes="(min-width: 1024px) 540px, (orientation: landscape) and (min-width: 640px) 50vw, 100vw"
        alt="A giant computer mouse with a glowing staircase leading up into its scroll wheel"
        width={W}
        height={H}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hs-flare" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#fff" stopOpacity=".95" />
            <stop offset=".4" stopColor="#9CC4FF" stopOpacity=".5" />
            <stop offset="1" stopColor="#12A1FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* nothing until the script runs, so the prerendered page shows the empty stairs */}
        <g data-part="walker" opacity="0">
          <Walker />
        </g>
        <ellipse data-part="flare" cx={TO.x} cy={TO.y - 30} rx="120" ry="70" fill="url(#hs-flare)" opacity="0" />
      </svg>
    </div>
  )
}
