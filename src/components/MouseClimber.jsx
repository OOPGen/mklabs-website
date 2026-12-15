import { useEffect, useRef } from 'react'

/* The home hero's illustration: a giant computer mouse with a small climber
   scaling its side, planting an MKLabs flag on the top, waving, then starting
   again — "the future moves one step at a time".

   The climber is drawn in code, not a sprite: every frame works out where the
   body is on the mouse's outline (an invisible <path>), plants each hand and
   foot on that same outline in turn, and bends the elbows and knees with
   two-bone inverse kinematics, so hands and feet really touch the mouse
   wherever it curves.

   - Positions are written straight to the SVG attributes inside
     requestAnimationFrame: no React state, nothing re-renders.
   - The loop stops while the hero is off screen, and the browser pauses it in
     a background tab.
   - Reduced motion gets one complete still frame: the climber on the top,
     next to the flag. The prerendered HTML shows the mouse alone until the
     script runs. */

const v = (x, y) => ({ x, y })
const add = (a, b) => v(a.x + b.x, a.y + b.y)
const sub = (a, b) => v(a.x - b.x, a.y - b.y)
const mul = (a, k) => v(a.x * k, a.y * k)
const len = (a) => Math.hypot(a.x, a.y) || 1e-6
const norm = (a) => mul(a, 1 / len(a))
const lerp = (a, b, t) => v(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const pt = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`

/** Two-bone IK: the joint between `a` and the target `b`, bent toward `bend`. */
function ik(a, b, l1, l2, bend) {
  const d = sub(b, a)
  const dist = clamp(len(d), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01)
  const dir = norm(d)
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const mid = add(a, mul(dir, x))
  const perp = v(-dir.y, dir.x)
  const side = perp.x * bend.x + perp.y * bend.y >= 0 ? 1 : -1
  return [add(mid, mul(perp, h * side)), add(a, mul(dir, dist))]
}

// One loop, in seconds
const CLIMB = 7
const SUMMIT = 3.6
const LOOP = CLIMB + SUMMIT
// The climber's size against the mouse
const K = 1.35
const STEP = 34 * K // path length between two holds of the same hand

// The mouse body, and the line the climber follows: up its right flank and over the top
const MOUSE = 'M290 190C380 190 440 250 440 360C440 480 390 560 290 560C190 560 140 480 140 360C140 250 200 190 290 190Z'
const ROUTE = 'M402.5 505C427.5 470 440 420 440 360C440 250 380 190 290 190'
const CABLE = 'M290 190C290 130 250 104 196 86S104 44 70 10'

export default function MouseClimber({ className = '' }) {
  const rootRef = useRef(null)
  const routeRef = useRef(null)
  const climberRef = useRef(null)
  const flagRef = useRef(null)

  useEffect(() => {
    const route = routeRef.current
    const root = rootRef.current
    if (!route || !root) return
    const parts = {}
    root.querySelectorAll('[data-part]').forEach((el) => {
      parts[el.dataset.part] = el
    })
    const total = route.getTotalLength()
    const at = (l) => {
      const p = route.getPointAtLength(clamp(l, 0, total))
      return v(p.x, p.y)
    }

    // where he stops: on the crown, to the right of the cable
    let pEnd = total
    for (let l = total; l > 0; l -= 1) {
      if (at(l).x >= 345) {
        pEnd = l
        break
      }
    }
    const pStart = 4

    // unit tangent (direction of travel) and outward normal
    const frame = (l) => {
      const t = norm(sub(at(l + 1), at(l - 1)))
      return { t, n: v(-t.y, t.x) }
    }

    // a limb's hold: it swings to a new hold for the first half of each cycle, then grips
    const hold = (p, phase, reach) => {
      const c = p / STEP + phase
      const k = Math.floor(c)
      const f = c - k
      const holdAt = (i) => (i + 0.75 - phase) * STEP + reach
      if (f >= 0.5) return { l: holdAt(k), lift: 0 }
      const s = ease(f / 0.5)
      return { l: holdAt(k - 1) + (holdAt(k) - holdAt(k - 1)) * s, lift: Math.sin(Math.PI * s) * 10 * K }
    }

    const line = (key, pts) => parts[key]?.setAttribute('points', pts.map(pt).join(' '))

    const draw = (time) => {
      const t = time % LOOP
      const climbing = t < CLIMB
      const pc = clamp(t / CLIMB)
      const eased = pc < 0.06 ? (pc * pc) / 0.12 : pc - 0.03
      const p = climbing ? pStart + ((pEnd - pStart) * eased) / 0.97 : pEnd
      const summitT = climbing ? 0 : t - CLIMB

      const C = at(p)
      const { t: tan, n } = frame(p)
      // 0 on a wall, 1 on a flat top, and flat once he is standing on the summit
      const s = climbing ? clamp(-n.y) ** 3 : 1
      const up = norm(lerp(tan, v(0, -1), s))
      const bob = climbing ? Math.sin((p / STEP) * Math.PI * 4) * 1.6 : 0

      const hip = add(C, add(mul(n, (17 * K + bob) * (1 - s)), mul(up, 31 * K * s)))
      const shoulder = add(hip, add(mul(up, 27 * K), mul(n, -5 * K * (1 - s))))
      const head = add(shoulder, add(mul(up, 13 * K), mul(n, -3 * K * (1 - s))))
      const outward = lerp(n, v(1, 0), s)

      let handA, handB, footA, footB
      if (climbing) {
        const grip = (phase, reach) => {
          const h = hold(p, phase, reach)
          return add(at(h.l), mul(frame(h.l).n, h.lift))
        }
        handA = grip(0, 40 * K)
        handB = grip(0.5, 40 * K)
        footA = grip(0.5, -4 * K)
        footB = grip(0, -4 * K)
      } else {
        // on the summit: feet apart, one hand on the flagpole, the other waving
        footA = at(pEnd + 9 * K)
        footB = at(pEnd - 7 * K)
        handA = add(at(pEnd + 22 * K), v(0, -40 * K))
        const wave = Math.sin(summitT * 9) * 0.5
        const raise = ease(clamp((summitT - 0.6) / 0.35))
        handB = lerp(
          add(shoulder, v(10 * K, 22 * K)),
          add(shoulder, v((14 + Math.sin(wave) * 12) * K, (-26 + Math.cos(wave) * 4) * K)),
          raise
        )
      }

      const bendArm = add(outward, mul(up, -0.4))
      const bendLeg = add(outward, mul(up, 0.6))
      const [eA, hA] = ik(shoulder, handA, 16 * K, 16 * K, bendArm)
      const [eB, hB] = ik(shoulder, handB, 16 * K, 16 * K, climbing ? bendArm : v(1, 0.4))
      const [kA, fA] = ik(hip, footA, 19 * K, 19 * K, bendLeg)
      const [kB, fB] = ik(hip, footB, 19 * K, 19 * K, bendLeg)

      line('armBack', [shoulder, eA, hA])
      line('legBack', [hip, kA, fA])
      line('torso', [hip, shoulder])
      line('legFront', [hip, kB, fB])
      line('armFront', [shoulder, eB, hB])
      const pack = add(lerp(hip, shoulder, 0.55), mul(outward, 7 * K))
      const angle = (Math.atan2(up.y, up.x) * 180) / Math.PI + 90
      parts.pack?.setAttribute('transform', `translate(${pt(pack)}) rotate(${angle.toFixed(1)})`)
      parts.head?.setAttribute('transform', `translate(${pt(head)}) rotate(${angle.toFixed(1)})`)

      // fade in at the start of the loop and out at its end
      const fade = Math.min(clamp(t / 0.45), clamp((LOOP - t) / 0.5))
      climberRef.current?.setAttribute('opacity', fade.toFixed(3))

      // the flag rises out of the crown once he arrives
      const rise = climbing ? 0 : ease(clamp(summitT / 0.5))
      const flutter = Math.sin(time * 6) * 3
      flagRef.current?.setAttribute('transform', `translate(${pt(at(pEnd + 22 * K))}) scale(1 ${rise.toFixed(3)})`)
      flagRef.current?.setAttribute('opacity', fade.toFixed(3))
      parts.cloth?.setAttribute(
        'd',
        `M0 -74 Q16 ${-77 + flutter} 34 -69 Q21 ${-61 - flutter} 34 -53 Q16 ${-50 + flutter} 0 -53Z`
      )
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(CLIMB + 1.8)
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

  const limb = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }
  return (
    <svg
      ref={rootRef}
      viewBox="60 20 480 590"
      className={className}
      role="img"
      aria-label="A small climber scaling a giant computer mouse and planting an MKLabs flag on top"
    >
      <defs>
        <linearGradient id="mc-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1E1A4A" />
          <stop offset=".55" stopColor="#0E0C26" />
          <stop offset="1" stopColor="#05040F" />
        </linearGradient>
        <linearGradient id="mc-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12A1FF" />
          <stop offset=".55" stopColor="#7443F7" stopOpacity=".6" />
          <stop offset="1" stopColor="#CC61FC" />
        </linearGradient>
        <linearGradient id="mc-logo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#12A1FF" />
          <stop offset=".55" stopColor="#7443F7" />
          <stop offset="1" stopColor="#CC61FC" />
        </linearGradient>
        <linearGradient id="mc-wheel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12A1FF" />
          <stop offset="1" stopColor="#CC61FC" />
        </linearGradient>
        <linearGradient id="mc-cable" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7443F7" />
          <stop offset="1" stopColor="#7443F7" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="mc-floor" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#CC61FC" stopOpacity=".5" />
          <stop offset=".55" stopColor="#12A1FF" stopOpacity=".16" />
          <stop offset="1" stopColor="#12A1FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mc-shine" cx=".3" cy=".18" r=".6">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="mc-clip">
          <path d={MOUSE} />
        </clipPath>
      </defs>

      {/* the glow on the floor under the mouse */}
      <ellipse cx="290" cy="566" rx="240" ry="36" fill="url(#mc-floor)" />
      <ellipse cx="290" cy="562" rx="150" ry="10" fill="#000" opacity=".45" />

      {/* the cable, with a pulse of light running along it */}
      <path d={CABLE} fill="none" stroke="url(#mc-cable)" strokeWidth="7" strokeLinecap="round" />
      <path className="mc-pulse" d={CABLE} fill="none" stroke="#12A1FF" strokeWidth="3" strokeLinecap="round" strokeDasharray="16 280" />

      {/* the mouse */}
      <path d={MOUSE} fill="url(#mc-body)" />
      <g clipPath="url(#mc-clip)">
        <path d={MOUSE} fill="url(#mc-shine)" />
        <path d="M290 190V312M140 314C220 336 360 336 440 314" fill="none" stroke="#A38BFF" strokeOpacity=".25" strokeWidth="2" />
        <ellipse cx="196" cy="420" rx="24" ry="72" fill="#12A1FF" opacity=".06" />
      </g>
      <path d={MOUSE} fill="none" stroke="url(#mc-rim)" strokeWidth="2.5" />
      <rect x="279" y="224" width="22" height="52" rx="11" fill="#05040F" stroke="#A38BFF" strokeOpacity=".4" />
      <rect className="mc-wheel" x="283" y="230" width="14" height="40" rx="7" fill="url(#mc-wheel)" />
      <text x="290" y="470" textAnchor="middle" fill="#D6CCFF" fillOpacity=".5" fontSize="20" fontWeight="700" letterSpacing="5">
        MKLABS
      </text>

      {/* the invisible route the climber follows */}
      <path ref={routeRef} d={ROUTE} fill="none" stroke="none" />

      {/* the flag he plants on top */}
      <g ref={flagRef} transform="scale(1 0)">
        <line x1="0" y1="0" x2="0" y2="-78" stroke="#E6E6FA" strokeWidth="3" strokeLinecap="round" />
        <path data-part="cloth" d="M0 -74 Q16 -77 34 -69 Q21 -61 34 -53 Q16 -50 0 -53Z" fill="url(#mc-logo)" />
      </g>

      {/* the climber */}
      <g ref={climberRef} opacity="0">
        <polyline data-part="armBack" {...limb} stroke="#8E7FD9" strokeWidth={6 * K} />
        <polyline data-part="legBack" {...limb} stroke="#8E7FD9" strokeWidth={7 * K} />
        <rect data-part="pack" x={-7 * K} y={-9 * K} width={14 * K} height={18 * K} rx={5 * K} fill="#CC61FC" />
        <polyline data-part="torso" {...limb} stroke="#F4F2FF" strokeWidth={12 * K} />
        <polyline data-part="legFront" {...limb} stroke="#D6CCFF" strokeWidth={7 * K} />
        <polyline data-part="armFront" {...limb} stroke="#F4F2FF" strokeWidth={6 * K} />
        <g data-part="head">
          <circle r={9 * K} fill="#F4F2FF" />
          {/* the helmet */}
          <path d={`M${-9.6 * K} ${-1 * K}A${9.6 * K} ${9.6 * K} 0 0 1 ${9.6 * K} ${-1 * K}Z`} fill="#12A1FF" />
        </g>
      </g>
    </svg>
  )
}
