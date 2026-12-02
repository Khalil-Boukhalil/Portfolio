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

export function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const s = sections[id]
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative border-t border-line">
      <div className="wrap py-20 sm:py-24 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[11rem_1fr] lg:gap-12">
          <div>
            <p className="label lg:sticky lg:top-24">
              <span className="text-accent">{s.index}</span>
              <span className="mx-2 text-line-strong">/</span>
              {s.label}
            </p>
          </div>
          <div className="min-w-0">
            <Reveal>
              <h2
                id={`${id}-title`}
                className="max-w-2xl text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-balance sm:text-4xl"
              >
                {s.title}
              </h2>
            </Reveal>
            <div className="mt-10 sm:mt-14">{children}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
