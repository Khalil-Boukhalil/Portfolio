import { experience, type Experience as Exp } from '../data/content'
import { ArrowUpRight } from './Icons'
import { Reveal } from './Reveal'
import { Section } from './ui'

function Entry({ e, last }: { e: Exp; last: boolean }) {
  return (
    <li className="grid sm:grid-cols-[9.5rem_1fr]">
      <p className="hidden pr-6 pt-0.5 font-mono text-[12px] text-subtle sm:block">{e.period}</p>

      <div className={`relative border-l border-line pl-6 sm:pl-9 ${last ? 'pb-0' : 'pb-14'}`}>
        <span
          aria-hidden="true"
          className={`absolute -left-[5px] top-1.5 h-[9px] w-[9px] border ${
            e.current ? 'border-accent bg-accent' : 'border-line-strong bg-bg'
          }`}
        />
        <Reveal>
          <p className="mb-2 font-mono text-[12px] text-subtle sm:hidden">{e.period}</p>
          <h3 className="text-xl font-medium tracking-[-0.02em]">
            {e.role}
            <span className="text-subtle"> · </span>
            <span className="text-muted">{e.company}</span>
          </h3>
          {(e.location || e.current) && (
            <p className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[11.5px] text-subtle">
              {e.location}
              {e.current && (
                <span className="rounded-[3px] border border-accent/40 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-accent">
                  Current
                </span>
              )}
            </p>
          )}

          {e.tagline && <p className="mt-4 font-mono text-[13px] text-accent">“{e.tagline}”</p>}
          {e.summary && <p className="mt-3 max-w-2xl leading-relaxed text-muted">{e.summary}</p>}

          {e.bullets && (
            <ul className="mt-4 max-w-2xl space-y-2.5">
              {e.bullets.map((b) => (
                <li key={b} className="relative pl-5 leading-relaxed text-muted">
                  <span aria-hidden="true" className="absolute left-0 top-[0.7em] h-px w-2.5 bg-line-strong" />
                  {b}
                </li>
              ))}
            </ul>
          )}

          {e.highlights && (
            <dl className="mt-6 max-w-2xl border border-line">
              {e.highlights.map((h, i) => (
                <div
                  key={h.label}
                  className={`grid gap-2 px-4 py-4 sm:grid-cols-[7.5rem_1fr] sm:gap-4 sm:px-5 ${
                    i > 0 ? 'border-t border-line' : ''
                  }`}
                >
                  <dt>
                    <span className="inline-block rounded-[3px] border border-accent/35 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                      {h.label}
                    </span>
                  </dt>
                  <dd className="text-[15px] leading-relaxed text-muted">{h.text}</dd>
                </div>
              ))}
            </dl>
          )}

          {e.clients && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="label mr-1">Clients</span>
              {e.clients.map((c) => (
                <span key={c} className="chip text-fg">
                  {c}
                </span>
              ))}
            </div>
          )}

          {e.tags && (
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
              {e.tags.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
          )}

          {e.links && (
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              {e.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 font-mono text-[12px] text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
                >
                  {l.label}
                  <ArrowUpRight
                    width={13}
                    height={13}
                    className="text-subtle transition-transform group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-accent"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </li>
  )
}

export function Experience() {
  return (
    <Section id="experience">
      <ol>
        {experience.map((e, i) => (
          <Entry key={e.company + e.role} e={e} last={i === experience.length - 1} />
        ))}
      </ol>
    </Section>
  )
}
