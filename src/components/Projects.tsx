import { projects, type Project } from '../data/content'
import { ArrowUpRight, GitHub } from './Icons'
import { Reveal } from './Reveal'
import { RouterViz } from './router/RouterViz'
import { Section } from './ui'

function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-y-2" aria-label="Pipeline">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center">
          {i > 0 && (
            <span
              aria-hidden="true"
              className="mx-1.5 h-px w-4 bg-line-strong transition-colors duration-300 group-hover:bg-accent/70"
            />
          )}
          <span className="rounded-[3px] border border-line bg-bg px-2 py-1 font-mono text-[10.5px] leading-none text-muted">
            {s}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Card({ p, index }: { p: Project; index: number }) {
  const rows: [string, string][] = [
    ['Problem', p.problem],
    ['Solution', p.solution],
    ['Result', p.result],
  ]
  return (
    <article
      id={`project-${p.slug}`}
      className="group relative flex h-full flex-col bg-bg p-6 transition-colors duration-300 before:absolute before:inset-x-0 before:top-0 before:h-px before:origin-left before:scale-x-0 before:bg-accent before:transition-transform before:duration-500 hover:bg-surface hover:before:scale-x-100 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="label">
          <span className="text-accent">P</span>/{String(index + 1).padStart(2, '0')}
        </span>
        {p.github ? (
          <a
            href={p.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-muted transition-colors hover:text-fg"
          >
            <GitHub width={14} height={14} />
            Code
            <ArrowUpRight width={12} height={12} />
            <span className="sr-only"> for {p.title} on GitHub (opens in a new tab)</span>
          </a>
        ) : null}
      </div>

      <h3 className="mt-6 text-[1.375rem] font-medium leading-snug tracking-[-0.02em]">{p.title}</h3>
      {p.context && <p className="mt-1 text-sm text-subtle">{p.context}</p>}

      <div className="mt-6">
        <Flow steps={p.flow} />
      </div>

      {p.preview === 'router' && (
        <div className="mt-6">
          <RouterViz />
        </div>
      )}

      {p.image && (
        <img
          src={`${import.meta.env.BASE_URL}${p.image}`}
          alt={`Screenshot of ${p.title}`}
          loading="lazy"
          decoding="async"
          width={1200}
          height={750}
          className="mt-6 aspect-[16/10] w-full border border-line object-cover"
        />
      )}

      <dl className="mt-7 space-y-5 border-t border-line pt-6">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="label">{k}</dt>
            <dd className="mt-1.5 text-[15px] leading-relaxed text-muted">{v}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-auto flex flex-wrap gap-1.5 pt-8" aria-label="Stack">
        {p.stack.map((s) => (
          <li key={s} className="chip">
            {s}
          </li>
        ))}
      </ul>
    </article>
  )
}

export function Projects() {
  return (
    <Section id="projects">
      <div className="grid grid-cols-1 gap-px border border-line bg-line md:grid-cols-2 [&>*]:min-w-0">
        {projects.map((p, i) => (
          <Reveal key={p.title} delay={(i % 2) * 90} className="h-full">
            <Card p={p} index={i} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
