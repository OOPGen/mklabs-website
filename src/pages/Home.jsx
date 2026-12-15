import { Link } from 'react-router-dom'

import { getProduct, platform, products } from '../data/products.js'
import { services } from '../data/services.js'
import { founder, waLink } from '../data/site.js'

import BrandGlow from '../components/BrandGlow.jsx'
import Button from '../components/Button.jsx'
import ClientGallery from '../components/ClientGallery.jsx'
import DashboardPreview from '../components/DashboardPreview.jsx'
import Icon from '../components/Icon.jsx'
import Logo from '../components/Logo.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Promotions from '../components/Promotions.jsx'
import Reveal from '../components/Reveal.jsx'
import { Container } from '../components/Section.jsx'
import Magnetic from '../components/Magnetic.jsx'
import HeroStairs from '../components/HeroStairs.jsx'

const pos = getProduct('pos')

/* the glass cards floating around the hero illustration — each one names
   something MKLabs really does */
const heroCards = [
  { icon: 'devices', title: platform.name, sub: 'POS · Accounting · Schools', position: 'left-2 top-[8%] sm:-left-10', delay: '0s' },
  { icon: 'offline', title: 'Back online', sub: 'Every sale synced', position: 'max-sm:hidden bottom-[18%] -left-12', delay: '-2.5s' },
  { icon: 'headset', title: 'Trained and supported', sub: 'By a team in Bulawayo', position: 'max-sm:hidden bottom-[6%] -right-10', delay: '-5s' },
]

/* the four services the hero strip leads with; the full six follow below */
const highlighted = ['software', 'web', 'cloud', 'support'].map((id) => services.find((service) => service.id === id))

/* why MKLabs — every line is the site's own words, gathered from the founder
   story, the products and the services */
const reasons = [
  {
    icon: 'pin',
    title: 'Local, and accountable',
    body: founder.why,
  },
  {
    icon: 'offline',
    title: 'Keeps working when the line drops',
    body: 'Sales are recorded on the device and sync automatically when the network returns. A power cut or a dead line never stops a sale.',
  },
  {
    icon: 'devices',
    title: 'One account, every device',
    body: 'Everything syncs to the same account, so the person at the counter and the person doing the books are always looking at the same numbers.',
  },
  {
    icon: 'people',
    title: 'Trained and supported',
    body: services.find((service) => service.id === 'support').blurb,
  },
]

/** Small uppercase label over each section's heading, in the logo's gradient. */
function Eyebrow({ children, center = false }) {
  return (
    <Reveal
      as="span"
      className={`block text-[11px] font-semibold uppercase tracking-[0.28em] ${center ? 'text-center' : ''}`}
    >
      <span className="logo-gradient-text">{children}</span>
    </Reveal>
  )
}

/** Moves the page on to the first section — the hero's "Scroll." made real. */
function ScrollCue({ className = '' }) {
  return (
    <a
      href="#services"
      className={`group inline-flex items-center gap-5 text-white/80 transition-colors hover:text-white ${className}`}
    >
      <span className="relative block h-14 w-px overflow-hidden bg-white/15" aria-hidden="true">
        <span className="scroll-cue-light absolute left-0 top-0 block h-6 w-px bg-gradient-to-b from-transparent via-cyan to-transparent" />
      </span>
      <span>
        <span className="block text-3xl font-normal tracking-[0.32em] sm:text-4xl">SCROLL.</span>
        <span className="mt-2 block text-sm tracking-wide text-white/55 transition-colors group-hover:text-white/75">
          The future moves one step at a time.
        </span>
        <span className="sr-only"> Go to what we do.</span>
      </span>
    </a>
  )
}

export default function Home() {
  return (
    /* The homepage is designed dark from end to end, like the picture it opens
       on — `dark` switches every shared component inside to its dark styling,
       whatever theme the rest of the site is showing. */
    <div className="dark bg-void text-lavender">
      {/* ---------------------------------------------------------- HERO */}
      {/* -mt-20 lets the backdrop run up behind the clear top bar */}
      <header className="relative -mt-20 flex min-h-[100svh] flex-col overflow-hidden bg-[#01061f] text-white">
        {/* the backdrop: a dot grid fading out around the illustration, the
            logo's colours as soft light, and the bottom sinking into the page */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(rgba(163,139,255,0.18)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_60%_55%_at_70%_50%,#000_25%,transparent_75%)]" />
          <div className="logo-slant absolute inset-0 opacity-60" />
          <div className="orb-a absolute -bottom-[20%] -left-[15%] h-[min(640px,110vw)] w-[min(640px,110vw)] rounded-full bg-[radial-gradient(circle,rgba(116,67,247,0.24),transparent_68%)] blur-3xl" />
          <div className="absolute right-[-12%] top-[8%] h-[min(620px,90vw)] w-[min(620px,90vw)] rounded-full bg-[radial-gradient(circle,rgba(18,161,255,0.16),transparent_65%)] blur-3xl" />
          <div className="absolute bottom-[10%] right-[8%] h-[min(420px,70vw)] w-[min(420px,70vw)] rounded-full bg-[radial-gradient(circle,rgba(204,97,252,0.16),transparent_68%)] blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#01061f]/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-void to-transparent" />
        </div>

        <Container className="relative grid flex-1 items-center gap-6 pb-10 pt-28 wide:grid-cols-[1.08fr_1fr] wide:gap-4 wide:pt-32 short:pb-6 short:pt-24 lg:pb-12">
          <div className="max-w-2xl">
            <Reveal
              as="span"
              className="glass inline-flex items-center gap-2.5 rounded-full short:hidden border border-white/12 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white/85"
            >
              <span className="h-2 w-2 rounded-full bg-cyan shadow-[0_0_12px] shadow-cyan" />
              Bulawayo · Available for new projects
            </Reveal>

            <Reveal
              as="h1"
              delay={80}
              className="mt-6 text-[40px] font-bold leading-[1.02] tracking-[-0.02em] max-[359px]:text-[34px] sm:text-6xl lg:text-[76px] short:mt-4 short:text-[40px]"
            >
              {/* what the page is, for search engines and screen readers; the
                  headline carries it for everyone else */}
              <span className="sr-only">MKLabs, software development company in Bulawayo, Zimbabwe: </span>
              Technology that <span className="logo-gradient-text">moves your business</span> forward.
            </Reveal>

            <Reveal as="p" delay={180} className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg short:mt-3 short:max-w-md short:text-sm">
              MKLabs builds {platform.name} — point of sale, accounting and school management on one
              platform — plus the websites, networks and support behind them, for organisations across Zimbabwe.
            </Reveal>

            <Reveal delay={260} className="mt-9 flex flex-wrap gap-3 short:mt-5">
              <Magnetic>
                <Button to="/products" variant="brand">
                  Explore our products <Icon name="arrow" className="h-4 w-4" />
                </Button>
              </Magnetic>
              <Magnetic>
                <Button to="/contact" variant="glass">
                  Talk to MKLabs
                </Button>
              </Magnetic>
            </Reveal>

            <Reveal delay={400} className="mt-12 hidden lg:block short:hidden">
              <ScrollCue />
            </Reveal>
          </div>

          {/* the picture: the giant mouse with its staircase, someone walking up
              into the light — the future, one step at a time — framed as a
              card, with what MKLabs does floating beside it */}
          <Reveal delay={200} direction="zoom" className="relative mx-auto w-full max-w-[420px] wide:max-w-[500px]">
            <div className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(116,67,247,0.35),transparent_65%)] blur-2xl" aria-hidden="true" />
            <div className="relative rounded-[30px] bg-gradient-to-br from-cyan/70 via-violet/40 to-magenta/70 p-px shadow-[0_40px_120px_-30px_rgba(116,67,247,0.6)]">
              <HeroStairs className="aspect-[4/5] rounded-[29px] bg-[#01061f] short:aspect-[5/4]" />
              {/* the frame's bottom edge sinks into the page */}
              <div className="pointer-events-none absolute inset-x-px bottom-px h-1/4 rounded-b-[29px] bg-gradient-to-t from-[#01061f]/70 to-transparent" aria-hidden="true" />
            </div>
            {heroCards.map((card) => (
              <div
                key={card.title}
                aria-hidden="true"
                style={{ animationDelay: card.delay }}
                className={`float glass absolute flex items-center gap-3 rounded-2xl border border-white/12 bg-[#0C0A1E]/70 py-2.5 pl-2.5 pr-4 shadow-2xl shadow-black/50 ${card.position}`}
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-cyan">
                  <Icon name={card.icon} className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <span className="leading-tight">
                  <span className="block text-[13px] font-semibold text-white">{card.title}</span>
                  <span className="block text-[11px] text-white/55">{card.sub}</span>
                </span>
              </div>
            ))}
          </Reveal>
        </Container>

        {/* what MKLabs does, at a glance — anchors the bottom of the hero */}
        <Container className="relative pb-8">
          <Reveal
            delay={320}
            className="glass grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] lg:grid-cols-4"
          >
            {highlighted.map((service, index) => (
              <Link
                key={service.id}
                to="/#services"
                className={`group flex items-center gap-3.5 p-4 transition-colors hover:bg-white/[0.04] sm:p-5 ${
                  index % 2 ? 'border-l border-white/10' : ''
                } ${index > 1 ? 'border-t border-white/10 lg:border-t-0' : ''} ${index === 2 ? 'lg:border-l' : ''}`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-cyan transition-colors group-hover:text-magenta">
                  <Icon name={service.icon} className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-white">{service.title}</span>
                  <span className="mt-0.5 hidden text-xs text-white/50 sm:block lg:hidden xl:block">{service.short}</span>
                </span>
              </Link>
            ))}
          </Reveal>
        </Container>
      </header>

      {/* Only renders when there is a live offer — managed from /admin */}
      <Promotions />

      {/* ---------------------------------------------------- SERVICES */}
      <section id="services" className="relative overflow-hidden py-20 sm:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>What we do</Eyebrow>
              <Reveal as="h2" delay={80} className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
                Whatever you need <span className="logo-gradient-text">built, connected or supported.</span>
              </Reveal>
              <Reveal as="p" delay={160} className="mt-5 max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
                We handle the whole job end to end — from the first conversation to training your staff.
              </Reveal>
              <Reveal delay={240} className="mt-8">
                <Button to="/about" variant="glass">
                  About MKLabs &amp; our services <Icon name="arrow" className="h-4 w-4" />
                </Button>
              </Reveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {services.map((service, index) => (
                <Reveal
                  key={service.id}
                  delay={index * 60}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-violet/50 hover:bg-white/[0.05]"
                >
                  {/* a glow that wakes on hover */}
                  <span
                    className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet/0 blur-2xl transition-colors duration-500 group-hover:bg-violet/25"
                    aria-hidden="true"
                  />
                  <span className="logo-border relative grid h-12 w-12 place-items-center rounded-xl text-white [--fill:rgba(12,10,30,0.9)]">
                    <Icon name={service.icon} className="h-[22px] w-[22px]" strokeWidth={1.75} />
                  </span>
                  <h3 className="relative mt-5 text-base font-semibold text-white">{service.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-white/55">{service.blurb}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------- PRODUCTS */}
      <section id="products" className="relative overflow-hidden border-t border-white/[0.06] py-20 sm:py-28">
        <BrandGlow slant={false} />
        <Container className="relative">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow center>Our products</Eyebrow>
            <Reveal as="h2" delay={80} className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Three systems, one platform, built for how <span className="logo-gradient-text">Zimbabwe actually works.</span>
            </Reveal>
            <Reveal as="p" delay={160} className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">
              Pick the one that matches your business and start a free trial on {platform.label}. Each has its own
              page with screens, features and prices — or book a demo on WhatsApp.
            </Reveal>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <Reveal key={product.slug} delay={index * 80}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>

          <div className="mt-20">
            <Reveal as="h3" className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">
              See the software at work.
            </Reveal>
            <Reveal as="p" delay={80} className="mx-auto mt-3 max-w-xl text-center text-white/55">
              Tills, offices and classrooms — see where each system fits.
            </Reveal>
            <Reveal direction="zoom" delay={140} className="mt-10">
              <ClientGallery />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ------------------------------------- FEATURED: THE PLATFORM */}
      <section className="relative py-20 sm:py-28">
        <Container>
          <Reveal
            direction="zoom"
            className="logo-border relative overflow-hidden rounded-[28px] p-6 [--fill:#08071A] sm:p-10 lg:p-12"
          >
            <BrandGlow strength="strong" slant={false} />

            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center xl:grid-cols-[0.95fr_1.1fr_0.75fr]">
              {/* the pitch */}
              <div>
                <span className="inline-flex rounded-full border border-magenta/40 bg-magenta/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-magenta">
                  The platform
                </span>
                <div className="mt-6 flex items-center gap-4">
                  <Logo src="/mklabs-logo-128.webp" size="md" tone="bare" />
                  <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{platform.name}</h2>
                </div>
                <p className="mt-5 text-xl font-semibold text-white/90">{platform.tagline}</p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">{platform.summary}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Magnetic>
                    <Button href={platform.signup} variant="brand">
                      Start a free trial <Icon name="external" className="h-4 w-4" />
                    </Button>
                  </Magnetic>
                  <Magnetic>
                    <Button href={platform.url} variant="glass">
                      {platform.label} <Icon name="external" className="h-4 w-4" />
                    </Button>
                  </Magnetic>
                </div>
              </div>

              {/* the product itself */}
              <div className="relative pb-10 sm:pb-14">
                <DashboardPreview dashboard={pos.dashboard} logo={pos.logo} />
                <img
                  src={pos.deviceImage}
                  alt={`${pos.name} on a phone at the till`}
                  width={1408}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  className="absolute -bottom-2 right-3 w-[58%] rounded-2xl border border-white/15 shadow-2xl shadow-black/60 sm:right-6 sm:w-[52%]"
                />
              </div>

              {/* what it does */}
              <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:grid-cols-1">
                {platform.features.map((feature) => (
                  <li key={feature.title} className="flex items-start gap-3 text-sm text-white/80">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-cyan/50 text-cyan">
                      <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {feature.title}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ---------------------------------------------------- WHY MKLABS */}
      <section className="relative overflow-hidden border-t border-white/[0.06] py-20 sm:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <Eyebrow>Why MKLabs</Eyebrow>
              <Reveal as="h2" delay={80} className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
                Local understanding. <span className="logo-gradient-text">Global standards.</span>
              </Reveal>
              <Reveal as="p" delay={160} className="mt-5 max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
                {founder.bio[1]}
              </Reveal>

              {/* the founder, in his own words */}
              <Reveal
                as="figure"
                delay={240}
                className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <blockquote className="text-lg font-medium leading-snug text-white">
                  “{founder.belief}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="logo-gradient grid h-10 w-10 place-items-center rounded-full text-xs font-bold text-white">
                    {founder.initials}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{founder.name}</span>
                    <span className="block text-xs text-white/50">{founder.role}</span>
                  </span>
                </figcaption>
              </Reveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {reasons.map((reason, index) => (
                <Reveal
                  key={reason.title}
                  delay={index * 80}
                  className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-6"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/[0.06] text-cyan">
                    <Icon name={reason.icon} className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-white">{reason.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{reason.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ----------------------------------------------------------- CTA */}
      <section className="relative pb-24 pt-4 sm:pb-32">
        <Container>
          <Reveal
            direction="zoom"
            className="logo-border relative overflow-hidden rounded-[28px] px-6 py-16 text-center text-white [--fill:#05040F] sm:px-12 sm:py-24"
          >
            <BrandGlow strength="strong" />
            <div className="relative">
              <img
                src="/mklabs-logo-128.webp"
                alt=""
                width={64}
                height={64}
                loading="lazy"
                className="mx-auto h-16 w-16 rounded-[22%] shadow-xl shadow-violet/40"
              />
              <span className="mt-7 block text-[11px] font-semibold uppercase tracking-[0.28em] text-white/50">
                Let&apos;s build something better
              </span>
              <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                Have a problem <span className="logo-gradient-text">technology can solve?</span>
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-base text-white/65">
                Tell us what is slowing your business down. We will tell you honestly whether we can fix it.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button to="/contact" variant="brand">
                  Start a project <Icon name="arrow" className="h-4 w-4" />
                </Button>
                <Button href={waLink('Hello MKLabs! I have a project in mind.')} variant="whatsapp">
                  💬 WhatsApp us
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}
