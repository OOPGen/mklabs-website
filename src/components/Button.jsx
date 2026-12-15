import { Link } from 'react-router-dom'

const base =
  'inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full font-semibold text-[15px] ' +
  'transition-transform transition-shadow duration-200 active:scale-[0.98] whitespace-nowrap'

const variants = {
  // the logo's cyan → violet → magenta — the main action everywhere
  solid: 'logo-gradient text-white shadow-lg shadow-violet/30 hover:shadow-xl hover:shadow-violet/40',
  ghost:
    'border border-purple/25 text-purple hover:bg-purple/5 ' +
    'dark:border-white/20 dark:text-lavender dark:hover:bg-white/10',
  white: 'bg-white text-purple shadow-lg shadow-black/10 hover:shadow-xl',
  whatsapp: 'bg-whatsapp text-white shadow-lg shadow-whatsapp/30 hover:shadow-xl hover:brightness-110',
  // same as solid, with a stronger glow for dark sections
  brand: 'logo-gradient text-white shadow-lg shadow-violet/35 hover:shadow-xl hover:shadow-violet/45',
  // quiet partner to `brand`: frosted white by day, smoked glass by night
  glass:
    'border border-night/15 bg-white/70 text-night hover:bg-white ' +
    'dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10',
}

/**
 * One button for internal routes (`to`), external links (`href`) and actions (`onClick`).
 * Minimum 48px tall so every target is comfortably tappable on a phone.
 */
export default function Button({
  children,
  to,
  href,
  variant = 'solid',
  className = '',
  ...rest
}) {
  const classes = `${base} ${variants[variant] ?? variants.solid} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  if (href) {
    const external = href.startsWith('http')
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  )
}
