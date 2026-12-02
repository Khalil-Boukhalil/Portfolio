import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { sections } from '../data/content'
import { Reveal } from './Reveal'

type Variant = 'primary' | 'secondary' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'btn-glow bg-accent text-accent-fg',
  secondary:
    'border border-line-strong bg-white/[0.035] text-fg backdrop-blur-md hover:border-white/25 hover:bg-white/[0.07]',
  ghost: 'text-muted hover:text-fg',
}

export function Button({
  variant = 'secondary',
  className = '',
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <a
      className={`group inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium transition-[color,border-color,box-shadow,background-color] duration-300 ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </a>
  )
}

export const cvHref = (file: string) => `${import.meta.env.BASE_URL}${file}`

type SectionId = keyof typeof sections

/** Mono index + label, then a large headline. */
export function SectionHead({
  id,
  intro,
  className = '',
  compact = false,
  children,
}: {
  id: SectionId
  intro?: ReactNode
  className?: string
  /** Smaller headline for narrow (sidebar) columns. */
  compact?: boolean
  children?: ReactNode
}) {
  const s = sections[id]
  return (
    <Reveal className={className}>
      <p className="label flex items-center gap-3">
        <span className="text-accent">{s.index}</span>
        <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
        {s.label}
      </p>
      {children ?? (
        <h2
          id={`${id}-title`}
          className={`mt-5 max-w-3xl font-semibold leading-[1.02] tracking-[-0.045em] text-balance ${
            compact ? 'text-[clamp(2rem,3.2vw,2.6rem)]' : 'text-[clamp(2rem,4.4vw,3.4rem)]'
          }`}
        >
          {s.title}
        </h2>
      )}
      {intro && <div className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-pretty text-muted">{intro}</div>}
    </Reveal>
  )
}

/** Section wrapper: hairline divider that fades at the edges + roomy padding. */
export function Shell({
  id,
  children,
  className = '',
  inner = '',
}: {
  id: string
  children: ReactNode
  className?: string
  inner?: string
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.1)_20%,rgb(255_255_255/0.1)_80%,transparent)]"
      />
      <div className={`wrap py-24 sm:py-28 lg:py-32 ${inner}`}>{children}</div>
    </section>
  )
}

/** Small glass pill used for tags across sections. */
export function Tag({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11px] leading-none ${
        accent ? 'border-accent/30 bg-accent/[0.06] text-accent' : 'border-line bg-glass text-muted'
      }`}
    >
      {children}
    </span>
  )
}

/** External link marker for screen readers. */
export const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>
