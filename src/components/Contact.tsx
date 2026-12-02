import { useEffect, useState } from 'react'
import { contact, site } from '../data/content'
import { ArrowUp, ArrowUpRight, Check, Copy, Download, GitHub, LinkedIn, Mail } from './Icons'
import { Reveal } from './Reveal'
import { Button, Section, cvHref } from './ui'

const icons: Record<string, typeof GitHub> = { LinkedIn, GitHub }

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-11 items-center gap-2 rounded-[4px] border border-line-strong bg-surface px-4 text-sm font-medium text-fg transition-colors hover:border-subtle"
    >
      {copied ? <Check className="text-accent" /> : <Copy />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
    </button>
  )
}

export function Contact() {
  return (
    <Section id="contact">
      <Reveal>
        <p className="max-w-xl text-[1.0625rem] leading-relaxed text-pretty text-muted">{contact.text}</p>

        <a
          href={`mailto:${contact.email}`}
          className="group mt-8 inline-flex max-w-full items-center gap-3 text-[1.15rem] font-medium tracking-[-0.02em] break-all xs:text-2xl sm:text-3xl"
        >
          <Mail width={22} height={22} className="shrink-0 text-accent" />
          <span className="underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-accent">
            {contact.email}
          </span>
        </a>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="primary" href={cvHref(site.cvFile)} download>
            <Download />
            Download CV
          </Button>
          <CopyEmail />
        </div>
      </Reveal>

      <Reveal delay={100}>
        <ul className="mt-14 border-t border-line">
          {contact.links.map((l) => {
            const Icon = icons[l.label]
            return (
              <li key={l.href} className="border-b border-line">
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-5 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    {Icon && <Icon className="text-subtle transition-colors group-hover:text-fg" />}
                    <span className="font-medium">{l.label}</span>
                  </span>
                  <span className="flex min-w-0 items-center gap-2 font-mono text-[12px] text-subtle transition-colors group-hover:text-fg">
                    <span className="truncate">{l.handle}</span>
                    <ArrowUpRight
                      width={14}
                      height={14}
                      className="shrink-0 transition-transform group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-accent"
                    />
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            )
          })}
        </ul>
      </Reveal>
    </Section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-col gap-4 py-8 font-mono text-[11.5px] text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {site.name} · {site.location}
        </p>
        <a href="#top" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
          Back to top
          <ArrowUp width={13} height={13} />
        </a>
      </div>
    </footer>
  )
}
