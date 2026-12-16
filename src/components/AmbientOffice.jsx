import { useEffect, useState } from 'react'
import useReducedMotion from './useReducedMotion.js'

/**
 * Blurred office scenery behind the page headers — misted pale by day, smoked
 * dark by night.
 *
 * MKLabs client photography — glass-walled boardroom, classroom, retail
 * counter — pushed far out of focus so it reads as ambience rather than a
 * picture. Frosted glass panels then sit on top of it.
 *
 * `cycle` slowly crossfades between the three scenes. With Reduce Motion on it
 * holds the first frame, which still looks finished — nothing disappears.
 *
 * Under that much blur a full-size photo is wasted bytes, so each scene is
 * drawn from a small "-ambient" copy of the picture in /public. `priority`
 * marks the backdrop of a page's opening header, which is usually the
 * largest thing on screen at first paint.
 */

const ambient = (src) => src.replace(/\.webp$/, '-ambient.webp')

const scenes = [
  { src: '/client-accounting-boardroom.webp', label: 'boardroom' },
  { src: '/client-school-classroom.webp', label: 'classroom' },
  { src: '/client-pos-cashier.webp', label: 'retail counter' },
]

export default function AmbientOffice({
  cycle = false,
  interval = 7500,
  intensity = 'normal',
  src,
  priority = false,
}) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)

  /* a still backdrop only needs one frame — don't fetch the other two */
  const frames = cycle ? scenes : [{ src: src || scenes[0].src, label: 'office' }]

  useEffect(() => {
    if (!cycle || reduced) return

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % scenes.length)
    }, interval)

    return () => clearInterval(timer)
  }, [cycle, reduced, interval])

  const scrim = intensity === 'strong' ? 'bg-paper/85 dark:bg-void/78' : 'bg-paper/70 dark:bg-void/58'

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* the scenery itself */}
      {frames.map((scene, position) => (
        <img
          key={scene.src}
          src={ambient(scene.src)}
          alt=""
          loading={position === 0 ? 'eager' : 'lazy'}
          fetchPriority={position === 0 && priority ? 'high' : undefined}
          decoding="async"
          className="absolute inset-0 h-full w-full scale-110 object-cover transition-opacity duration-[2500ms] ease-in-out"
          style={{
            filter: 'blur(14px) saturate(125%)',
            opacity: position === index ? 0.9 : 0,
          }}
        />
      ))}

      {/* scrim — keeps every headline readable over a busy photo */}
      <div className={`absolute inset-0 ${scrim}`} />
      {/* anchors the top behind the nav and blends the bottom into the next section */}
      <div className="absolute inset-0 bg-gradient-to-b from-paper/80 via-transparent to-paper dark:from-void/80 dark:to-void" />
      {/* extra shade on the left, where the copy sits */}
      <div className="absolute inset-0 bg-gradient-to-r from-paper/85 via-paper/10 to-transparent dark:from-void/85 dark:via-void/10" />

      {/* the logo's light: cyan from the bottom left, magenta from the top right,
          and faint lines at the angle of its strokes */}
      <div className="orb-a absolute -bottom-[35%] -left-[12%] h-[min(640px,100vw)] w-[min(640px,100vw)] rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-cyan)/0.26),transparent_68%)] blur-3xl" />
      <div className="orb-b absolute -right-[10%] -top-[40%] h-[min(680px,105vw)] w-[min(680px,105vw)] rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-magenta)/0.24),transparent_68%)] blur-3xl" />
      <div className="logo-slant absolute inset-0" />
    </div>
  )
}
