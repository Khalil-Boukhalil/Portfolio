import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { hero, site } from '../data/content'
import { Magnetic } from './fx/Magnetic'
import { Typed } from './fx/Typed'
import { CareerGraph } from './graph/CareerGraph'
import { ArrowRight, Download } from './Icons'
import { Button, cvHref } from './ui'

/** Splits the name into letters that rise in one after another (pure CSS, runs before JS). */
function NameReveal({ name }: { name: string }) {
  let n = 0
  return (
    <h1
      id="hero-title"
      className="text-[clamp(2.75rem,20.5cqi,8rem)] font-semibold leading-[0.9] tracking-[-0.055em]"
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {name.split(' ').reduce<string[][]>((lines, word, i) => {
          // "Khalil" / "Bou Khalil"
          if (i === 0) lines.push([word])
          else if (lines.length === 1) lines.push([word])
          else lines[1].push(word)
          return lines
        }, []).map((words, li) => (
          <span key={li} className="block overflow-hidden whitespace-nowrap pb-[0.08em]">
            {words.map((w, wi) => (
              <span key={wi}>
                {wi > 0 && ' '}
                <span
                  className="inline-block animate-rise text-[#f4f4f5]"
                  style={{ animationDelay: `${100 + n++ * 110}ms` }}
                >
                  {w}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  // Parallax only on large screens (on mobile it just opens gaps between stacked blocks)
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const vizY = useTransform(scrollYProgress, [0, 1], [0, -70])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 50])
  const fade = useTransform(scrollYProgress, [0.2, 0.85], [1, 0.25])
  const p = (v: unknown) => (reduce || !wide ? undefined : v)

  return (
    <section id="top" ref={ref} aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* atmosphere */}
      {/* atmosphere: dots + edge fade + light leaks, painted as one layer */}
      <m.div
        aria-hidden="true"
        style={{ y: p(gridY) as never }}
        className="dot-grid absolute inset-x-0 -top-10 -z-10 h-[115%]"
      />

      <div className="wrap pb-14 pt-28 sm:pt-32 lg:pb-20 lg:pt-36">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,31rem)] lg:gap-14 xl:gap-20">
          <m.div className="@container" style={{ y: p(textY) as never, opacity: p(fade) as never }}>
            <p
              className="chip animate-fade gap-2 py-1.5 pl-2 pr-3 text-[11px]"
              style={{ animationDelay: '60ms' }}
            >
              <span className="live-dot" aria-hidden="true" />
              <span className="text-subtle">sys.status:</span>
              <span className="text-fg">{hero.status}</span>
            </p>

            <div className="mt-8">
              <NameReveal name={hero.name} />
            </div>

            <p
              className="mt-7 flex animate-fade flex-wrap items-center gap-x-3 gap-y-1 text-lg text-muted sm:text-xl"
              style={{ animationDelay: '650ms' }}
            >
              {hero.roles.map((r, i) => (
                <span key={r} className={`flex items-center gap-3 ${i === 0 ? 'basis-full sm:basis-auto' : ''}`}>
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className={`h-1 w-1 rounded-full bg-accent/80 ${i === 1 ? 'hidden sm:block' : ''}`}
                    />
                  )}
                  <span className={i === 0 ? 'text-fg' : undefined}>{r}</span>
                </span>
              ))}
            </p>

            <p
              className="mt-6 animate-fade font-mono text-[13px] text-subtle sm:text-sm"
              style={{ animationDelay: '780ms' }}
            >
              <span className="text-accent">$</span> {hero.typed.prefix}{' '}
              <Typed words={hero.typed.words} className="text-fg" />
            </p>

            <p
              className="mt-6 max-w-[34rem] animate-fade text-[1.0625rem] leading-relaxed text-pretty text-muted"
              style={{ animationDelay: '880ms' }}
            >
              {hero.pitch}
            </p>

            <div
              className="mt-10 flex animate-fade flex-wrap items-center gap-3"
              style={{ animationDelay: '1000ms' }}
            >
              <Magnetic>
                <Button variant="primary" href={hero.cta.primary.href}>
                  {hero.cta.primary.label}
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </Button>
              </Magnetic>
              <Magnetic>
                <Button href={cvHref(site.cvFile)} download>
                  <Download />
                  {hero.cta.cv.label}
                </Button>
              </Magnetic>
              <Magnetic>
                <Button variant="ghost" href={hero.cta.contact.href} className="px-1 sm:px-5">
                  {hero.cta.contact.label}
                  <ArrowRight className="opacity-60 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Button>
              </Magnetic>
            </div>

            {/* stacked layouts: the graph sits below, so point to it */}
            <a
              href="#career-graph"
              className="group mt-9 inline-flex animate-fade items-center gap-2 font-mono text-[12px] text-subtle transition-colors hover:text-fg lg:hidden"
              style={{ animationDelay: '1100ms' }}
            >
              <span aria-hidden="true" className="nudge-down text-accent">
                ↓
              </span>
              explore my career graph
            </a>
          </m.div>

          <m.div style={{ y: p(vizY) as never }}>
            <div
              id="career-graph"
              style={{ animationDelay: '400ms' }}
              className="relative mx-auto max-w-[34rem] animate-fade lg:max-w-none"
            >
              <div
                aria-hidden="true"
                className="absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(60%_50%_at_50%_45%,rgb(45_212_191/0.16),transparent_70%)]"
              />
              <CareerGraph />
            </div>
          </m.div>
        </div>

        {/* spec strip */}
        <div
          className="glass mt-16 grid animate-fade overflow-hidden rounded-2xl sm:grid-cols-3 lg:mt-20 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]"
          style={{ animationDelay: '1150ms' }}
        >
          {hero.specs.map((s, i) => (
            <div
              key={s.label}
              className={`flex items-baseline justify-between gap-4 px-5 py-4 sm:block sm:px-6 ${
                i > 0 ? 'border-t border-line sm:border-l sm:border-t-0' : ''
              }`}
            >
              <p className="label">{s.label}</p>
              <p className="text-right text-[15px] text-fg sm:mt-1.5 sm:text-left">{s.value}</p>
            </div>
          ))}
          <a
            href="#about"
            className="hidden items-center gap-3 border-l border-line px-6 font-mono text-[11px] tracking-[0.12em] text-subtle uppercase transition-colors hover:text-fg lg:flex"
          >
            Scroll
            <span className="relative h-8 w-px overflow-hidden bg-line" aria-hidden="true">
              <span className="absolute inset-x-0 top-0 h-3 bg-accent" />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
