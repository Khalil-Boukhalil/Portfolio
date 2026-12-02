import { AnimatePresence, m } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { projects, type Project } from '../../data/content'
import { ArrowUpRight, Close, GitHub } from '../Icons'
import { NewTab, Tag } from '../ui'

const ROUTE = /^#\/work\/([\w-]+)$/
const slugFromHash = () => (typeof window === 'undefined' ? null : (window.location.hash.match(ROUTE)?.[1] ?? null))
export const hasCaseStudy = (p: Project) => p.caseStudy !== false

/**
 * Case studies live at #/work/<slug>: shareable, and the browser back button
 * closes them.
 */
export function useWorkRoute() {
  const [slug, setSlug] = useState<string | null>(null)
  const pushed = useRef(false)

  useEffect(() => {
    const sync = () => setSlug(slugFromHash())
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const open = useCallback((s: string) => {
    pushed.current = true
    window.location.hash = `/work/${s}`
  }, [])

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false
      window.history.back()
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      setSlug(null)
    }
  }, [])

  return { slug, open, close }
}

type Lenis = { stop: () => void; start: () => void }
const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis

/** Architecture diagram drawn from the project's pipeline steps. */
function Pipeline({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-col gap-1.5 sm:flex-row sm:items-stretch sm:gap-0">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center sm:flex-1">
          <div
            className={`relative flex w-full items-baseline gap-3 rounded-xl border px-4 py-2.5 sm:block sm:py-3.5 ${
              i === steps.length - 1 ? 'border-accent/40 bg-accent/[0.06]' : 'border-line bg-white/[0.02]'
            }`}
          >
            <p className="font-mono text-[10px] text-subtle">
              <span className="sm:hidden">0{i + 1}</span>
              <span className="hidden sm:inline">step {i + 1}</span>
            </p>
            <p className={`text-[14px] font-medium sm:mt-1 ${i === steps.length - 1 ? 'text-accent' : 'text-fg'}`}>{s}</p>
          </div>
          {i < steps.length - 1 && (
            <span aria-hidden="true" className="hidden shrink-0 px-1.5 text-accent/70 sm:block">
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

function Dialog({ p, onClose }: { p: Project; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const index = projects.indexOf(p)

  // focus, scroll lock, escape, focus trap, focus restore
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    lenis()?.stop()
    const html = document.documentElement
    const overflow = html.style.overflow
    html.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      html.style.overflow = overflow
      lenis()?.start()
      prev?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  const blocks: [string, string][] = [
    ['Problem', p.problem],
    ['What I built', p.solution],
    ['Outcome', p.result],
  ]

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <m.div
        className="absolute inset-0 bg-[#050506]/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
        <m.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-title"
          data-lenis-prevent
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.99, transition: { duration: 0.18 } }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="glass pointer-events-auto relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-2xl bg-[#0c0d0f] sm:max-h-[88vh] sm:rounded-2xl"
        >
          {/* header */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-[#0c0d0f]/95 px-5 py-3.5 sm:px-8">
            <p className="font-mono text-[11.5px] text-muted">
              <span className="text-accent">case.study</span> / P{String(index + 1).padStart(2, '0')}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg"
              aria-label="Close case study"
            >
              <Close width={16} height={16} />
            </button>
          </div>

          <div className="px-5 pb-10 pt-8 sm:px-8">
            {p.context && <p className="label">{p.context}</p>}
            <h2 id="case-title" className="mt-3 text-[clamp(1.9rem,5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
              {p.title}
            </h2>
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
              {p.stack.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>

            <section className="mt-10">
              <h3 className="label">
                <span className="text-accent">01</span> · {blocks[0][0]}
              </h3>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-pretty text-fg/90">{blocks[0][1]}</p>
            </section>

            <section className="mt-10">
              <h3 className="label">
                <span className="text-accent">02</span> · Architecture
              </h3>
              <div className="mt-4">
                <Pipeline steps={p.flow} />
              </div>
            </section>

            {blocks.slice(1).map(([k, v], i) => (
              <section key={k} className="mt-10">
                <h3 className="label">
                  <span className="text-accent">0{i + 3}</span> · {k}
                </h3>
                <p className="mt-3 text-[1.0625rem] leading-relaxed text-pretty text-fg/90">{v}</p>
              </section>
            ))}

            {p.github && (
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-white/[0.035] px-5 text-[15px] font-medium text-fg transition-colors hover:bg-white/[0.07]"
              >
                <GitHub />
                View the code
                <ArrowUpRight width={14} height={14} />
                <NewTab />
              </a>
            )}
          </div>
        </m.div>
      </div>
    </div>
  )
}

export function CaseStudy({ slug, onClose }: { slug: string | null; onClose: () => void }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null
  const p = slug ? projects.find((x) => x.slug === slug && hasCaseStudy(x)) : undefined
  return createPortal(<AnimatePresence>{p && <Dialog key={p.slug} p={p} onClose={onClose} />}</AnimatePresence>, document.body)
}
