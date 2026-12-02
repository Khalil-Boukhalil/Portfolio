import { contact, hasDiagram, projects, type Project } from '../data/content'
import { DiagramSlot } from './diagrams/DiagramSlot'
import { ArrowRight, ArrowUpRight, GitHub } from './Icons'
import { CaseStudy, hasCaseStudy, useWorkRoute } from './projects/CaseStudy'
import { Reveal } from './Reveal'
import { RouterViz } from './router/RouterViz'
import { NewTab, SectionHead, Shell, Tag } from './ui'

/**
 * Bento placement (3 columns on large screens):
 *   router (2) + DocuRAG (1, tall)  ·  multi-agent (2) + Atlas (1)  ·  GitHub strip (3)
 */
const span: Record<string, string> = {
  'llm-router': 'md:col-span-2',
  'multi-agent': 'lg:col-span-2',
}

/** Diagram box per card; DocuRAG grows to fill the tall row beside the router. */
const diagramBox: Record<string, string> = {
  docurag: 'h-[540px] lg:h-auto lg:min-h-[540px] lg:flex-1',
  'multi-agent': 'h-[460px] lg:h-auto lg:min-h-[250px] lg:flex-1',
  'tyrvon-atlas': 'h-[330px]',
}

function Card({ p, index, onOpen }: { p: Project; index: number; onOpen: (slug: string) => void }) {
  const big = p.preview === 'router'
  const study = hasCaseStudy(p)
  const open = study ? () => onOpen(p.slug) : undefined

  return (
    <article
      id={`project-${p.slug}`}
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
        hasDiagram(p.slug) && (
          <DiagramSlot
            slug={p.slug}
            mode="card"
            onOpen={open}
            className={`border-b border-line bg-[radial-gradient(80%_70%_at_50%_0%,rgb(45_212_191/0.06),transparent_70%)] ${diagramBox[p.slug]}`}
          />
        )
      )}

      {/* body */}
      <div className={`flex flex-col ${p.slug === 'docurag' || p.slug === 'multi-agent' ? '' : 'flex-1'} ${big ? 'p-6 sm:p-8' : 'p-6'}`}>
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
      className="glass spotlight group relative flex h-full min-h-56 flex-col justify-between gap-6 overflow-hidden rounded-2xl p-6 transition-colors duration-300 hover:border-line-strong lg:min-h-0 lg:flex-row lg:items-center lg:px-8"
    >
      <GitHub
        width={220}
        height={220}
        className="pointer-events-none absolute -right-10 -top-8 text-white/[0.05] transition-colors duration-500 group-hover:text-accent/[0.09] lg:top-1/2 lg:right-8 lg:h-40 lg:w-40 lg:-translate-y-1/2"
      />
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.03] text-fg">
        <GitHub width={20} height={20} />
      </span>
      <span className="relative lg:mr-auto">
        <span className="mb-4 block max-w-56 text-[14px] leading-relaxed text-muted lg:hidden">
          Public repositories, including code behind some of these systems.
        </span>
        <span className="block text-[1.35rem] font-medium tracking-[-0.025em]">
          More on GitHub
          <span className="ml-3 hidden text-[15px] font-normal tracking-normal text-muted lg:inline">
            Public repositories, including code behind some of these systems.
          </span>
        </span>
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
        <Reveal delay={40} className="h-full lg:col-span-3">
          <MoreOnGitHub />
        </Reveal>
      </div>
      <CaseStudy slug={slug} onClose={close} />
    </Shell>
  )
}
