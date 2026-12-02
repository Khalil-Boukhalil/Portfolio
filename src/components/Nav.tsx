import { m } from 'motion/react'
import { useEffect, useState } from 'react'
import { nav, site } from '../data/content'
import { useActiveSection } from '../hooks/useActiveSection'
import { Close, Menu } from './Icons'

const ids = nav.map((n) => n.id)

export const openPalette = () => window.dispatchEvent(new Event('palette:open'))

function KbdHint() {
  const [mac, setMac] = useState(true)
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), [])
  return (
    <kbd className="hidden rounded-[5px] border border-line bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
      {mac ? '⌘' : 'Ctrl'} K
    </kbd>
  )
}

export function Nav() {
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onResize = () => window.innerWidth >= 1024 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-accent-fg"
      >
        Skip to content
      </a>

      {/* soft fade so content never collides with the bar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,var(--color-bg)_50%,rgb(10_10_11/0.75)_72%,transparent)] transition-opacity duration-500 ${
          scrolled || open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <nav aria-label="Primary" className="wrap relative flex h-[4.5rem] items-center justify-between gap-4">
        <a href="#top" className="group flex items-center gap-3">
          <span
            aria-hidden="true"
            className="glass grid h-9 w-9 place-items-center rounded-xl font-mono text-[11px] font-semibold tracking-tight transition-shadow duration-300 group-hover:shadow-[0_0_24px_-4px_rgb(45_212_191/0.6)]"
          >
            KB
          </span>
          <span className="sr-only text-[15px] font-medium tracking-tight sm:not-sr-only">{site.name}</span>
        </a>

        {/* centre pill */}
        <ul className={`glass ${scrolled ? 'glass-blur' : ''} absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full p-1 lg:flex`}>
          {nav.map((item) => {
            const isActive = active === item.id
            return (
              <li key={item.id} className="relative">
                {isActive && (
                  <m.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-white/[0.07] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${
                    isActive ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-accent shadow-[0_0_8px_rgb(45_212_191)]"
                    />
                  )}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openPalette}
            className={`glass ${scrolled ? 'glass-blur' : ''} flex h-9 min-w-9 items-center justify-center gap-2.5 rounded-full px-2.5 text-[13px] sm:pl-3.5 sm:pr-2 text-muted transition-colors hover:text-fg`}
            aria-label="Open command menu"
          >
            <span className="hidden sm:inline">Search</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="sm:hidden" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <KbdHint />
          </button>
          <button
            type="button"
            className={`glass ${scrolled ? 'glass-blur' : ''} grid h-9 w-9 place-items-center rounded-full text-muted hover:text-fg lg:hidden`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </nav>

      <div id="mobile-menu" hidden={!open} className="wrap relative lg:hidden">
        <ul className="glass glass-blur grid rounded-2xl bg-bg/90 p-2">
          {nav.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                aria-current={active === item.id ? 'location' : undefined}
                className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-base transition-colors hover:bg-white/[0.04] ${
                  active === item.id ? 'text-fg' : 'text-muted'
                }`}
              >
                {item.label}
                <span className="font-mono text-[11px] text-subtle">{String(i + 1).padStart(2, '0')}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
