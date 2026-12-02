import { m, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { experience, sections, type Experience as Exp } from '../data/content'
import { prefersReducedMotion } from './fx/effects'
import { Reveal } from './Reveal'
import { SectionHead, Shell, Tag } from './ui'

function Entry({ e, lit }: { e: Exp; lit: boolean }) {
  return (
    <li className="relative pb-16 pl-10 last:pb-0 sm:pl-14">
      {/* node on the rail */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 grid h-[15px] w-[15px] -translate-x-[7px] place-items-center rounded-full border transition-colors duration-500 ${
          lit ? 'border-accent bg-[#0b1513]' : 'border-line-strong bg-bg'
        }`}
      >
        <span className={`h-[5px] w-[5px] rounded-full transition-colors duration-500 ${lit ? 'bg-accent' : 'bg-white/30'}`} />
      </span>

      <Reveal>
        <p className="font-mono text-[12px] tracking-[0.02em] text-subtle">{e.period}</p>
        <h3 className="mt-2 text-[1.4rem] font-medium leading-snug tracking-[-0.025em] sm:text-[1.6rem]">
          {e.company}
        </h3>
        <p className="mt-1 text-[15px] text-muted">
          {e.role}
          {e.location && <span className="text-subtle"> · {e.location}</span>}
        </p>

        {e.bullets && (
          <ul className="mt-5 max-w-2xl space-y-2.5">
            {e.bullets.map((b) => (
              <li key={b} className="relative pl-5 text-[15.5px] leading-relaxed text-pretty text-muted">
                <span aria-hidden="true" className="absolute left-0 top-[0.72em] h-px w-2.5 bg-accent/60" />
                {b}
              </li>
            ))}
          </ul>
        )}

        {e.highlights && (
          <dl className="glass mt-6 max-w-3xl divide-y divide-line overflow-hidden rounded-xl">
            {e.highlights.map((h) => (
              <div key={h.label} className="grid gap-2 px-4 py-4 sm:grid-cols-[7.5rem_1fr] sm:gap-5 sm:px-5">
                <dt>
                  <Tag accent>{h.label}</Tag>
                </dt>
                <dd className="text-[14.5px] leading-relaxed text-pretty text-muted">{h.text}</dd>
              </div>
            ))}
          </dl>
        )}

        {e.tags && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
            {e.tags.map((t) => (
              <li key={t}>
                <Tag>{t}</Tag>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </li>
  )
}

export function Experience() {
  // the founder role has its own band above
  const items = experience.filter((e) => e.role !== 'Founder')
  const listRef = useRef<HTMLOListElement>(null)
  // decided after hydration so server HTML and the first client render match
  const [reduce, setReduce] = useState(false)
  useEffect(() => setReduce(prefersReducedMotion()), [])
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 65%', 'end 55%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 })
  const [reached, setReached] = useState(0)

  // light up each node once the line passes it
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const el = listRef.current
    if (!el) return
    const h = el.offsetHeight
    const tops = Array.from(el.children).map((c) => (c as HTMLElement).offsetTop / h)
    setReached(tops.filter((t) => v + 0.02 >= t).length)
  })

  return (
    <Shell id="experience">
      <div className="grid gap-14 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead id="experience" compact intro={sections.experience.intro} />
        </div>

        <div className="relative">
          {/* rail + scroll progress */}
          <div aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-line" />
          <m.div
            aria-hidden="true"
            className="absolute bottom-2 left-0 top-2 w-px origin-top bg-linear-to-b from-accent via-accent to-accent/30"
            style={{ scaleY: reduce ? 1 : progress }}
          />
          <ol ref={listRef}>
            {items.map((e, i) => (
              <Entry key={e.company} e={e} lit={reduce ? true : i < reached} />
            ))}
          </ol>
        </div>
      </div>
    </Shell>
  )
}
