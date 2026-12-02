import type { ReactNode } from 'react'
import { contact, projects, type Project } from '../data/content'
import { useInView } from '../hooks/useInView'
import { ArrowRight, ArrowUpRight, GitHub } from './Icons'
import { CaseStudy, hasCaseStudy, useWorkRoute } from './projects/CaseStudy'
import { AtlasPreview, DocuRagPreview, MultiAgentPreview } from './projects/Previews'
import { Reveal } from './Reveal'
import { RouterViz } from './router/RouterViz'
import { NewTab, SectionHead, Shell, Tag } from './ui'

const previews: Record<string, () => ReactNode> = {
  docurag: DocuRagPreview,
  'multi-agent': MultiAgentPreview,
  'tyrvon-atlas': AtlasPreview,
}

/** Bento placement per card (3-column grid on large screens). */
const span: Record<string, string> = {
  'llm-router': 'md:col-span-2 lg:row-span-2',
  'tyrvon-atlas': 'lg:col-span-2',
}

function Card({ p, index, onOpen }: { p: Project; index: number; onOpen: (slug: string) => void }) {
  const [ref, inView] = useInView<HTMLElement>()
  const Preview = previews[p.slug]
  const big = p.preview === 'router'
  const study = hasCaseStudy(p)

  return (
    <article
      ref={ref}
      id={`project-${p.slug}`}
      data-run={inView}
      className={`glass spotlight group flex h-full flex-col overflow-hidden rounded-2xl transition-colors duration-300 hover:border-line-strong ${
        span[p.slug] ?? ''
      }`}
    >
      {/* preview */}
      {big ? (
        <div className="border-b border-line p-3 sm:p-4">
          <RouterViz />
        </div>
      ) : (
        Preview && (
          <div className="h-48 overflow-hidden border-b border-line bg-[radial-gradient(80%_100%_at_50%_0%,rgb(45_212_191/0.06),transparent_70%)]">
            <Preview />
          </div>
        )
      )}

      {/* body */}
      <div className={`flex flex-1 flex-col ${big ? 'p-6 sm:p-8' : 'p-6'}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-subtle">
            <span className="text-accent">P/{String(index + 1).padStart(2, '0')}</span>
            {p.context && <span> · {p.context}</span>}
          </p>
          {p.github && (
            <a
              href={p.github}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted transition-colors hover:text-fg"
            >
              <GitHub width={14} height={14} />
              Code
              <span className="sr-only"> for {p.title}</span>
              <NewTab />
            </a>
          )}
        </div>

        <h3 className={`mt-3 font-medium tracking-[-0.025em] ${big ? 'text-[1.75rem] sm:text-[2rem]' : 'text-[1.35rem]'}`}>
          {p.title}
        </h3>
        <p className={`mt-2.5 leading-relaxed text-pretty text-muted ${big ? 'max-w-2xl text-[1.0625rem]' : 'text-[15px]'}`}>
          {big ? p.solution : p.problem}
        </p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
          {p.stack.slice(0, big ? 6 : 4).map((s) => (
            <li key={s}>
              <Tag>{s}</Tag>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-7">
          {study ? (
            <button
              type="button"
              onClick={() => onOpen(p.slug)}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-fg transition-colors hover:text-accent"
            >
              Read case study
              <span className="sr-only">: {p.title}</span>
              <ArrowRight width={15} height={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-subtle">
              <span className="h-1.5 w-1.5 rounded-full bg-white/30" aria-hidden="true" />
              Case study soon
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

function MoreOnGitHub() {
  const gh = contact.links.find((l) => l.label === 'GitHub')
  if (!gh) return null
  return (
    <a
      href={gh.href}
      target="_blank"
      rel="noopener noreferrer"
      className="glass spotlight group relative flex h-full min-h-56 flex-col justify-between overflow-hidden rounded-2xl p-6 transition-colors duration-300 hover:border-line-strong"
    >
      <GitHub
        width={220}
        height={220}
        className="pointer-events-none absolute -right-10 -top-8 text-white/[0.05] transition-colors duration-500 group-hover:text-accent/[0.09]"
      />
      <span className="relative grid h-11 w-11 place-items-center rounded-xl border border-line bg-white/[0.03] text-fg">
        <GitHub width={20} height={20} />
      </span>
      <span className="relative">
        <span className="mb-4 block max-w-56 text-[14px] leading-relaxed text-muted">
          Public repositories, including code behind some of these systems.
        </span>
        <span className="block text-[1.35rem] font-medium tracking-[-0.025em]">More on GitHub</span>
        <span className="mt-1.5 flex items-center gap-1.5 font-mono text-[12px] text-muted">
          github.com/{gh.handle}
          <ArrowUpRight
            width={14}
            height={14}
            className="transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-accent"
          />
        </span>
      </span>
      <NewTab />
    </a>
  )
}

export function Projects() {
  const { slug, open, close } = useWorkRoute()
  return (
    <Shell id="projects">
      <SectionHead id="projects" />
      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 40} className={`h-full ${span[p.slug] ?? ''}`}>
            <Card p={p} index={i} onOpen={open} />
          </Reveal>
        ))}
        <Reveal delay={40} className="h-full">
          <MoreOnGitHub />
        </Reveal>
      </div>
      <CaseStudy slug={slug} onClose={close} />
    </Shell>
  )
}
