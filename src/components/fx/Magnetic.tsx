import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Pulls its child slightly toward the cursor. Fine pointers only;
 * disabled under prefers-reduced-motion.
 */
export function Magnetic({
  children,
  strength = 0.28,
  className = '',
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const inner = el.firstElementChild as HTMLElement | null
    if (!inner) return

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - (r.left + r.width / 2)) * strength
      const y = (e.clientY - (r.top + r.height / 2)) * strength * 1.2
      inner.style.transition = 'transform 0.15s ease-out'
      inner.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const reset = () => {
      inner.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
      inner.style.transform = ''
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', reset)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', reset)
    }
  }, [strength])

  return (
    <span ref={ref} className={`inline-flex p-1.5 -m-1.5 ${className}`}>
      {children}
    </span>
  )
}
