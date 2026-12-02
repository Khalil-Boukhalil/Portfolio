import { experience, projects, sections } from '../data/content'
import { scrollToId } from './fx/effects'
import { Magnetic } from './fx/Magnetic'
import { ArrowRight, ArrowUpRight } from './Icons'
import { Reveal } from './Reveal'
import { Button, NewTab, Tag } from './ui'

/** Static "orbit" mark echoing the founder node of the career graph. */
function Orbit() {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className="h-full w-full">
      <defs>
        <radialGradient id="orbit-core">
          <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="#2dd4bf" stopOpacity="0.1" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="120" fill="url(#orbit-core)" />
      {[70, 120, 170].map((r, i) => (
        <circle
          key={r}
          cx="200"
          cy="200"
          r={r}
          fill="none"
          stroke="#2dd4bf"
          strokeOpacity={0.28 - i * 0.07}
          strokeDasharray={i === 1 ? '2 6' : undefined}
        />
      ))}
      {[
        [200, 80],
        [304, 260],
        [96, 260],
        [330, 150],
        [62, 132],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i < 3 ? 4 : 2.5} fill={i < 3 ? '#5eead4' : '#81858e'} />
      ))}
      <circle cx="200" cy="200" r="20" fill="#0e0f11" stroke="#99f6e4" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="9" fill="#99f6e4" />
    </svg>
  )
}

export function Founder() {
  const t = experience.find((e) => e.role === 'Founder')
  if (!t) return null
  const atlas = projects.find((p) => p.slug === 'tyrvon-atlas')
  const s = sections.founder

  return (
    <section id="tyrvon" aria-labelledby="tyrvon-title" className="relative isolate overflow-hidden border-y border-line">
      {/* band atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_85%_50%,rgb(45_212_191/0.11),transparent_70%),linear-gradient(180deg,rgb(255_255_255/0.015),transparent)]"
      />
      <div aria-hidden="true" className="absolute -right-24 top-1/2 -z-10 hidden h-[34rem] w-[34rem] -translate-y-1/2 opacity-80 md:block lg:right-[4%]">
        <Orbit />
      </div>

      <div className="wrap grid gap-14 py-24 sm:py-28 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center lg:gap-20 lg:py-32">
        <div>
          <Reveal>
            <p className="label flex items-center gap-3">
              <span className="text-accent">{s.index}</span>
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
              {s.label} · {t.period}
            </p>
            <h2
              id="tyrvon-title"
              className="mt-6 text-[clamp(3.25rem,9vw,7rem)] font-semibold leading-[0.9] tracking-[-0.05em]"
            >
              {t.company}
            </h2>
            {t.tagline && <p className="mt-5 font-mono text-[15px] text-accent">“{t.tagline}”</p>}
          </Reveal>
          <Reveal delay={40}>
            <p className="mt-8 max-w-xl text-[1.2rem] leading-[1.55] text-pretty text-fg/90">{t.summary}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              {t.links?.map((l, i) => (
                <Magnetic key={l.href}>
                  <Button
                    variant={i === 0 ? 'primary' : 'secondary'}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {l.label}
                    <ArrowUpRight className="transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
                    <NewTab />
                  </Button>
                </Magnetic>
              ))}
            </div>
          </Reveal>
        </div>

        {/* company sheet */}
        <Reveal delay={60}>
          <div className="glass spotlight overflow-hidden rounded-2xl bg-[#0d0e10]/95">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 font-mono text-[11.5px] text-muted">
                <span className="live-dot" aria-hidden="true" />
                tyrvon.company
              </p>
              <Tag accent>{t.current ? 'Founder · active' : 'Founder'}</Tag>
            </div>
            <dl className="divide-y divide-line">
              {t.focus && (
                <div className="px-5 py-5">
                  <dt className="label">Builds</dt>
                  <dd className="mt-3">
                    <ul className="space-y-2.5">
                      {t.focus.map((f, i) => (
                        <li key={f} className="flex items-center gap-3 text-[15px] text-fg">
                          <span className="font-mono text-[11px] text-subtle">0{i + 1}</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {t.clients && (
                <div className="px-5 py-5">
                  <dt className="label">Clients</dt>
                  <dd className="mt-3 flex flex-wrap gap-2">
                    {t.clients.map((c) => (
                      <Tag key={c}>{c}</Tag>
                    ))}
                  </dd>
                </div>
              )}
              {atlas && (
                <div className="px-5 py-5">
                  <dt className="label">Product</dt>
                  <dd className="mt-2">
                    <a
                      href={`#project-${atlas.slug}`}
                      onClick={(e) => {
                        e.preventDefault()
                        scrollToId(`project-${atlas.slug}`)
                      }}
                      className="group flex items-center justify-between gap-4"
                    >
                      <span>
                        <span className="block text-[15px] font-medium text-fg">{atlas.title}</span>
                        <span className="mt-0.5 block text-[13px] text-muted">{atlas.stack.join(' · ')}</span>
                      </span>
                      <ArrowRight className="shrink-0 text-subtle transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-accent" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
