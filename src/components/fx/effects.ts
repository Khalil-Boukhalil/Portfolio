import { useEffect } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One delegated listener powers the cursor-follow spotlight on every
 * `.spotlight` element: it writes --mx / --my, no React renders involved.
 */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    let raf = 0
    let ev: PointerEvent | null = null
    const apply = () => {
      raf = 0
      if (!ev) return
      const el = (ev.target as Element | null)?.closest?.<HTMLElement>('.spotlight')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${ev.clientX - r.left}px`)
      el.style.setProperty('--my', `${ev.clientY - r.top}px`)
    }
    const onMove = (e: PointerEvent) => {
      ev = e
      if (!raf) raf = requestAnimationFrame(apply)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])
}

/** Lenis smooth scroll (skipped entirely under prefers-reduced-motion). */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    let destroy: (() => void) | undefined
    let cancelled = false
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const lenis = new Lenis({
        duration: 1.1,
        // landing offset comes from CSS scroll-padding-top (Lenis reads it)
        anchors: true,
        // let the command palette / dialogs scroll natively
        prevent: (node) => node.closest?.('[data-lenis-prevent]') != null,
      })
      ;(window as unknown as { __lenis?: typeof lenis }).__lenis = lenis
      let raf = requestAnimationFrame(function loop(t) {
        lenis.raf(t)
        raf = requestAnimationFrame(loop)
      })
      destroy = () => {
        cancelAnimationFrame(raf)
        lenis.destroy()
      }
    })
    return () => {
      cancelled = true
      destroy?.()
    }
  }, [])
}

/** Scroll the page by `dy` pixels, through Lenis when it is running. */
export function scrollByPx(dy: number) {
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(window.scrollY + dy, { duration: 0.6 })
  else window.scrollBy({ top: dy, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** Scroll to an element id, through Lenis when it is running. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(el)
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}
