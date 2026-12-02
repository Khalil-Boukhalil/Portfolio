import { lazy, Suspense, useEffect, useState } from 'react'
import { projectDiagrams, type DiagramSlug } from '../../data/content'
import { useInView } from '../../hooks/useInView'

const ProjectDiagram = lazy(() => import('./index'))

/**
 * Light, SSR-rendered frame for a project diagram: header, screen-reader
 * description, and a box the diagram fills once it scrolls near the viewport.
 */
export function DiagramSlot({
  slug,
  mode,
  className = '',
  onOpen,
}: {
  slug: DiagramSlug
  mode: 'card' | 'full'
  className?: string
  /** card only: clicking the diagram opens the case study */
  onOpen?: () => void
}) {
  const D = projectDiagrams[slug]
  const [ref, near] = useInView<HTMLDivElement>('300px')
  const [load, setLoad] = useState(false)
  useEffect(() => {
    if (near) setLoad(true)
  }, [near])
  const note = 'note' in D ? D.note : null

  return (
    <div
      ref={ref}
      className={`flex flex-col ${onOpen ? 'cursor-pointer' : ''} ${className}`}
      onClick={onOpen}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3 font-mono text-[11px] sm:px-5">
        <p className="flex items-center gap-2 text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {D.title}
          {note && <span className="text-subtle">· {note}</span>}
        </p>
        <p className="text-subtle" aria-hidden="true">
          {mode === 'full' ? (
            <>
              <span className="hidden sm:inline">hover a stage</span>
              <span className="sm:hidden">tap a stage</span>
            </>
          ) : (
            <span className="hidden md:inline">hover a stage</span>
          )}
        </p>
      </div>
      {mode === 'card' && <p className="sr-only">{D.summary}</p>}
      <div className={mode === 'card' ? 'relative min-h-0 flex-1' : 'relative'}>
        {load && (
          <Suspense fallback={null}>
            <ProjectDiagram slug={slug} mode={mode} />
          </Suspense>
        )}
      </div>
    </div>
  )
}
