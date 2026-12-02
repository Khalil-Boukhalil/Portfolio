import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type Props = { children: ReactNode; className?: string; delay?: number }

/** Fades/slides content in once when it enters the viewport. Disabled by prefers-reduced-motion (CSS). */
export function Reveal({ children, className = '', delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      // fire slightly before the element enters, so it is fully in by ~300ms
      { rootMargin: '0px 0px 8% 0px', threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={delay ? ({ '--reveal-delay': `${Math.min(delay, 60)}ms` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  )
}
