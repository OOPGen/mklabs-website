import { useEffect, useRef } from 'react'

/**
 * A moving background for the site's plainer sections: a dotted globe that
 * turns slowly, with lines of code and maths symbols drifting up past it.
 *
 * It is drawn on a <canvas>, in the palette's own colours (read from the
 * --rgb-* variables, so it turns purple or teal with the site) and fainter in
 * day mode than at night. It stops drawing while off screen or in a hidden
 * tab, and a visitor who asks for reduced motion gets one still frame.
 * Place it first inside a `relative overflow-hidden` section, with the
 * content after it in a positioned container. `globe` says where the globe
 * itself is drawn: 'always', or only on 'wide' screens (1024px and up) or
 * 'narrow' ones; the drifting code shows everywhere.
 */

const SNIPPETS = [
  'const', 'let x = 0', '=>', '{ }', '</>', '( )', '[ ]', 'f(x)', 'x² + y²', '∑', 'π', 'λ', '∫ dx',
  '√2', 'Δt', '∞', '≠', '≥', '0101', '1100', '0x1F', 'if (ok)', 'return', 'async', 'await',
  'SELECT *', 'git push', 'npm run', 'import', 'export', 'true', 'null', '&&', '||', '!==', '++i',
  'sin θ', 'cos θ', 'e = mc²', 'O(n)', 'log n', 'a + b = c', '200 OK', 'def', 'fn()', '#!/', ';',
  'while', 'for (i)', 'class', 'new', '{ id }', '.map()', '%', '∂', 'Σx', 'yield', 'query', 'POS',
]

/* the globe's points, spread evenly over a sphere; `land` marks the ones in
   made-up continents, drawn larger and brighter than the sea */
function makeSphere(count) {
  const points = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2
    const ring = Math.sqrt(1 - y * y)
    const theta = golden * i
    const x = Math.cos(theta) * ring
    const z = Math.sin(theta) * ring
    const lat = Math.asin(y)
    const lon = Math.atan2(z, x)
    const noise =
      Math.sin(lat * 3.1 + 0.6) * Math.cos(lon * 2.0) +
      0.55 * Math.sin(lat * 6.3 + lon * 3.7) +
      0.35 * Math.cos(lon * 7.1 - lat * 4.2)
    points.push({ x, y, z, land: noise > 0.25 })
  }
  return points
}

function rgbVar(style, name, fallback) {
  const value = style.getPropertyValue(name).trim()
  return value ? value.split(/\s+/).join(',') : fallback
}

export default function CodeGlobe({ className = '', globe = 'always' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null
    if (!ctx) return undefined

    const root = document.documentElement
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sphere = makeSphere(4500)
    let width = 0
    let height = 0
    let glyphs = []
    let colours = null
    let angle = 0.8
    let last = 0
    let frame = 0
    let onScreen = true

    function readColours() {
      const style = getComputedStyle(root)
      colours = {
        dark: root.classList.contains('dark'),
        cyan: rgbVar(style, '--rgb-cyan', '18,161,255'),
        violet: rgbVar(style, '--rgb-violet', '116,67,247'),
        magenta: rgbVar(style, '--rgb-magenta', '204,97,252'),
        base: rgbVar(style, '--rgb-void', '5,4,15'),
      }
    }

    function newGlyph(anywhere) {
      const size = 11 + Math.random() * 9
      return {
        text: SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)],
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 20,
        vx: (Math.random() - 0.5) * 6,
        vy: -(5 + Math.random() * 12),
        size,
        age: anywhere ? Math.random() * 10 : 0,
        life: 9 + Math.random() * 9,
        tint: Math.random(),
      }
    }

    function resize() {
      const box = canvas.parentElement.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, Math.round(box.width))
      height = Math.max(1, Math.round(box.height))
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.min(70, Math.round((width * height) / 15000))
      glyphs = Array.from({ length: count }, () => newGlyph(true))
    }

    function drawGlobe() {
      const wide = width >= 1024
      if ((globe === 'wide' && !wide) || (globe === 'narrow' && wide)) return
      // on a wide screen it rises from the right-hand edge, beside the form;
      // on a phone it sits off the right edge, half in view
      // in a short section (a page header on a phone) it rises from the
      // bottom right corner instead, as big as the width allows
      const short = !wide && height < width * 1.4
      const radius = wide
        ? Math.min(width * 0.3, height * 0.46)
        : short
          ? width * 0.5
          : Math.min(width * 0.7, height * 0.3)
      const cx = wide ? width * 0.88 : short ? width * 0.86 : width * 0.92
      const cy = wide ? height * 0.55 : short ? height * 0.92 : height * 0.55
      const { dark, cyan, violet, base } = colours
      const strength = dark ? 1 : 0.85

      // the glow of the atmosphere, a ring just outside its edge
      const halo = ctx.createRadialGradient(cx, cy, radius, cx, cy, radius * 1.22)
      halo.addColorStop(0, `rgba(${cyan},${0.4 * strength})`)
      halo.addColorStop(1, `rgba(${cyan},0)`)
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.22, 0, Math.PI * 2)
      ctx.arc(cx, cy, radius, 0, Math.PI * 2, true)
      ctx.fill()

      // the body of the globe: the page's own dark (or, by day, white) so
      // the points stand out, lit by the palette's colour from the right
      ctx.fillStyle = dark ? `rgba(${base},0.92)` : 'rgba(255,255,255,0.6)'
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()
      const lit = ctx.createRadialGradient(cx + radius * 0.55, cy - radius * 0.25, 0, cx + radius * 0.2, cy, radius * 1.1)
      lit.addColorStop(0, `rgba(${cyan},${0.3 * strength})`)
      lit.addColorStop(1, `rgba(${violet},0)`)
      ctx.fillStyle = lit
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()

      // the points, turned about the tilted axis; only the near side shows
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      const tilt = 0.35
      const cosT = Math.cos(tilt)
      const sinT = Math.sin(tilt)
      for (const point of sphere) {
        const x1 = point.x * cos - point.z * sin
        const z1 = point.x * sin + point.z * cos
        const y2 = point.y * cosT - z1 * sinT
        const z2 = point.y * sinT + z1 * cosT
        if (z2 < 0) continue
        const light = 0.35 + 0.65 * Math.max(0, (x1 + 0.4) / 1.4)
        const alpha = (point.land ? 1 : 0.3) * (0.25 + 0.75 * z2) * light * strength
        const size = point.land ? 2.6 : 1
        ctx.fillStyle = `rgba(${point.land === dark ? cyan : violet},${alpha})`
        ctx.fillRect(cx + x1 * radius - size / 2, cy - y2 * radius - size / 2, size, size)
      }

      // a bright rim on the lit side
      ctx.strokeStyle = `rgba(${cyan},${0.7 * strength})`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cx, cy, radius, -Math.PI * 0.42, Math.PI * 0.42)
      ctx.stroke()
    }

    function drawGlyphs(step) {
      const { dark, cyan, violet, magenta } = colours
      for (let i = 0; i < glyphs.length; i += 1) {
        const glyph = glyphs[i]
        glyph.age += step
        glyph.x += glyph.vx * step
        glyph.y += glyph.vy * step
        if (glyph.age > glyph.life || glyph.y < -30) {
          glyphs[i] = newGlyph(false)
          continue
        }
        // fade in, hold, fade out
        const t = glyph.age / glyph.life
        const fade = Math.min(1, t * 5, (1 - t) * 4)
        const colour = glyph.tint < 0.5 ? cyan : glyph.tint < 0.8 ? violet : magenta
        ctx.fillStyle = `rgba(${colour},${fade * (dark ? 0.42 : 0.3)})`
        ctx.font = `${glyph.size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
        ctx.fillText(glyph.text, glyph.x, glyph.y)
      }
    }

    function draw(time) {
      const step = last ? Math.min((time - last) / 1000, 0.1) : 0
      last = time
      angle += step * 0.12
      ctx.clearRect(0, 0, width, height)
      drawGlobe()
      drawGlyphs(step)
    }

    function loop(time) {
      frame = 0
      if (!onScreen || document.hidden) {
        last = 0
        return
      }
      draw(time)
      frame = requestAnimationFrame(loop)
    }

    function start() {
      if (still || frame) return
      frame = requestAnimationFrame(loop)
    }

    readColours()
    resize()
    draw(0)

    const sizes = new ResizeObserver(() => {
      resize()
      if (still) draw(0)
    })
    sizes.observe(canvas.parentElement)

    // follow the palette and day/night switches
    const themes = new MutationObserver(() => {
      readColours()
      if (still) draw(0)
    })
    themes.observe(root, { attributes: true, attributeFilter: ['class'] })

    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) start()
    })
    visible.observe(canvas)

    const onVisibility = () => {
      if (!document.hidden) start()
    }
    document.addEventListener('visibilitychange', onVisibility)
    start()

    return () => {
      if (frame) cancelAnimationFrame(frame)
      sizes.disconnect()
      themes.disconnect()
      visible.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [globe])

  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
