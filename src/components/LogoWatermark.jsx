/**
 * The MKLabs mark, large and faint, behind a page's opening section.
 *
 * It is a shape, not a picture: /mklabs-mark-mask.webp is the logo's strokes
 * cut out of the official artwork (brand/mklabs-logo-original.jpg) and used as
 * a CSS mask, so it is filled with the palette's own sweep — cyan to violet to
 * magenta in purple, cyan to teal in navy & teal — and follows day and night
 * mode. `className` places and sizes it; `fade={false}` drops the fade at
 * the section's bottom edge, for a mark placed well clear of it. Place it first inside a `relative overflow-hidden` section, after its
 * background, with the content after it in a positioned container.
 */
export default function LogoWatermark({ className = '', fade = true }) {
  return (
    // the outer layer fades the mark out towards the section's bottom edge,
    // so it never ends in a hard line where the section is cut off
    <div
      className={`pointer-events-none absolute inset-0 ${fade ? '[mask-image:linear-gradient(to_bottom,#000_45%,transparent_96%)]' : ''}`}
      aria-hidden="true"
    >
      <div className={`absolute ${className}`}>
        <div className="logo-watermark float w-full" />
      </div>
    </div>
  )
}
