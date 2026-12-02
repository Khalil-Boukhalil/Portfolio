import { useEffect, useState } from 'react'
import { contact, sections, site } from '../data/content'
import { Magnetic } from './fx/Magnetic'
import { ArrowUp, ArrowUpRight, Check, Copy, Download, GitHub, LinkedIn, Mail } from './Icons'
import { Reveal } from './Reveal'
import { Button, NewTab, cvHref } from './ui'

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
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full sm:w-auto border border-line-strong bg-white/[0.035] px-5 text-[15px] font-medium text-fg transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.07]"
    >
      {copied ? <Check className="text-accent" /> : <Copy />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
    </button>
  )
}

export function Contact() {
  const s = sections.contact
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.1)_20%,rgb(255_255_255/0.1)_80%,transparent)]"
      />
      {/* glow rising from the bottom edge */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(55%_70%_at_50%_100%,rgb(45_212_191/0.13),transparent_70%)]"
      />

      <div className="wrap py-28 sm:py-32 lg:py-40">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="label inline-flex items-center gap-3">
            <span className="text-accent">{s.index}</span>
            <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
            {s.label}
          </p>
          <h2
            id="contact-title"
            className="mt-6 text-[clamp(2.6rem,7.5vw,5.75rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-balance"
          >
            {s.title}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-pretty text-muted">{contact.text}</p>
        </Reveal>

        <Reveal delay={40} className="mx-auto mt-12 max-w-2xl">
          {/* email "terminal" */}
          <div className="glass spotlight rounded-2xl p-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <a
                href={`mailto:${contact.email}`}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-white/[0.03]"
              >
                <Mail width={20} height={20} className="shrink-0 text-accent" />
                <span className="min-w-0 truncate text-[1.02rem] font-medium tracking-[-0.01em] sm:text-[1.1rem]">
                  {contact.email}
                </span>
              </a>
              <div className="flex gap-2 px-2 pb-2 sm:p-0 sm:pr-1">
                <CopyEmail />
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
            <Magnetic className="col-span-2 [&>*]:w-full sm:[&>*]:w-auto">
              <Button variant="primary" href={cvHref(site.cvFile)} download className="justify-center">
                <Download />
                Download CV
              </Button>
            </Magnetic>
            {contact.links.map((l) => {
              const Icon = icons[l.label]
              return (
                <Button key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="justify-center">
                  {Icon && <Icon />}
                  {l.label}
                  <ArrowUpRight
                    width={14}
                    height={14}
                    className="transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px"
                  />
                  <NewTab />
                </Button>
              )
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-col gap-4 py-8 font-mono text-[11.5px] text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <span className="live-dot" aria-hidden="true" />© <span suppressHydrationWarning>{new Date().getFullYear()}</span>{' '}
          {site.name} · {site.location}
        </p>
        <a href="#top" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
          Back to top
          <ArrowUp width={13} height={13} />
        </a>
      </div>
    </footer>
  )
}
