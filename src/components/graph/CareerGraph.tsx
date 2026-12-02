import { AnimatePresence, m } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { careerGraph, type GraphNode } from '../../data/content'
import { prefersReducedMotion, scrollByPx, scrollToId } from '../fx/effects'
import type { GraphEngine } from './graphEngine'
import { layout, lineage, neighbours, pointAt, toPath, TYPE_STYLE, VIEW, type Variant } from './graphLayout'

const G = careerGraph
const PULSES = 14
const DIM = 0.15

type Mode = 'hover' | 'focus' | 'tap'
type Lit = ReturnType<typeof lineage> | null

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** "via CTC-ARCH" for nodes without dates of their own (capabilities). */
function subline(n: GraphNode) {
  if (n.dates) return n.dates
  const from = neighbours(n.id).from.map((p) => p.title.replace(' Pty Ltd', ''))
  return from.length ? `via ${from.join(', ')}` : ''
}

/** Starts with the visible label (WCAG "label in name"), then the details. */
function accessibleName(n: GraphNode) {
  const label = n.label.split('\n').join(' ')
  const title = n.title.toLowerCase() === label.toLowerCase() ? '' : ` (${n.title})`
  return `${label}${title}, ${n.role}${n.dates ? `, ${n.dates}` : ''}`
}

type NodeHandlers = (id: string) => {
  onPointerEnter: (e: RPointerEvent) => void
  onPointerMove: (e: RPointerEvent) => void
  onPointerLeave: (e: RPointerEvent) => void
  onPointerDown: (e: RPointerEvent) => void
  onFocus: (e: React.FocusEvent<Element>) => void
  onBlur: () => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onClick: (e: React.MouseEvent) => void
}

function GraphSvg({
  variant,
  active,
  lit,
  handlers,
  svgRef,
  className,
}: {
  variant: Variant
  active: string | null
  lit: Lit
  handlers: NodeHandlers
  svgRef: React.RefObject<SVGSVGElement | null>
  className: string
}) {
  const L = layout(variant)
  const V = VIEW[variant]
  const id = (s: string) => `cg-${variant}-${s}`
  const dim = lit != null
  const fs = variant === 'h' ? 10.5 : 8.5

  return (
    <svg
      ref={svgRef}
      data-variant={variant}
      viewBox={`0 0 ${V.w} ${V.h}`}
      className={`block h-auto w-full select-none overflow-visible ${className}`}
      role="group"
      aria-label="Career graph. Each node links to its section."
    >
      <defs>
        <radialGradient id={id('teal')}>
          <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#2dd4bf" stopOpacity="0.14" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('grey')}>
          <stop offset="0" stopColor="#e4e4e7" stopOpacity="0.32" />
          <stop offset="0.45" stopColor="#e4e4e7" stopOpacity="0.07" />
          <stop offset="1" stopColor="#e4e4e7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('pulse')}>
          <stop offset="0" stopColor="#5eead4" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#2dd4bf" stopOpacity="0.3" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* edges */}
      <g fill="none" strokeLinecap="round" aria-hidden="true">
        {L.edges.map((e) => {
          const on = !!lit?.edges.has(e.i)
          return (
            <path
              key={e.i}
              d={toPath(e.curve)}
              strokeDasharray={e.far ? '2 4' : undefined}
              className="transition-[opacity,stroke] duration-300"
              style={{
                stroke: on ? '#2dd4bf' : '#ffffff',
                strokeWidth: on ? 1.3 : 1,
                opacity: dim ? (on ? (e.far ? 0.55 : 0.75) : 0.025) : e.far ? 0.1 : 0.13,
              }}
            />
          )
        })}
      </g>

      {/* signal pulses (driven by graphEngine) */}
      <g aria-hidden="true">
        {Array.from({ length: PULSES }, (_, i) => (
          <g key={i} data-pulse opacity="0">
            <circle r="7" fill={`url(#${id('pulse')})`} />
            <circle r="1.6" fill="#ccfbf1" />
          </g>
        ))}
      </g>

      {/* nodes */}
      {L.nodes.map((n) => {
        const st = TYPE_STYLE[n.type]
        const on = !dim || lit.nodes.has(n.id)
        const isActive = active === n.id
        const founder = n.type === 'founder'
        const base = founder ? 0.75 : st.glow === 'teal' ? 0.42 : 0.3
        const lines = n.label.split('\n')
        return (
          <a
            key={n.id}
            href={n.href}
            aria-label={accessibleName(n)}
            className="graph-node transition-opacity duration-300"
            style={{ opacity: on ? 1 : DIM }}
            {...handlers(n.id)}
          >
            {/* generous hit area */}
            <circle cx={n.x} cy={n.y} r={Math.max(17, n.r + 9)} fill="transparent" />
            <circle
              data-glow={n.id}
              data-base={base}
              cx={n.x}
              cy={n.y}
              r={n.r * (founder ? 3.6 : 2.7)}
              fill={`url(#${id(st.glow)})`}
              opacity={base}
            />
            {founder && (
              <circle
                cx={n.x}
                cy={n.y}
                r={n.r + 6}
                fill="none"
                stroke="#2dd4bf"
                strokeOpacity="0.4"
                strokeDasharray="2 3.5"
              />
            )}
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill="#0e0f11"
              stroke={st.color}
              strokeOpacity={isActive ? 1 : 0.62}
              strokeWidth={founder ? 1.4 : 1}
            />
            <circle cx={n.x} cy={n.y} r={n.r * (founder ? 0.46 : 0.4)} fill={st.color} />
            {isActive && (
              <circle cx={n.x} cy={n.y} r={n.r + (founder ? 10 : 4.5)} fill="none" stroke="#2dd4bf" strokeWidth="1.25" />
            )}
            <text
              x={n.x}
              y={n.y + n.r + (founder ? 19 : 13)}
              textAnchor="middle"
              className="font-mono"
              fontSize={founder ? fs + 1 : fs}
              fontWeight={founder ? 600 : 400}
              letterSpacing={founder ? '0.14em' : undefined}
              fill={founder ? '#ccfbf1' : isActive ? '#ededef' : '#a1a4ab'}
              stroke="#0c0c0e"
              strokeWidth="3"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {lines.map((t, i) => (
                <tspan key={i} x={n.x} dy={i === 0 ? 0 : '1.2em'}>
                  {/* trailing space keeps "LLM Routing" one phrase in the accessible text */}
                  {i < lines.length - 1 ? `${t} ` : t}
                </tspan>
              ))}
            </text>
          </a>
        )
      })}

      {/* layer labels */}
      <g
        aria-hidden="true"
        className="font-mono"
        fontSize={variant === 'h' ? 8.5 : 7.5}
        letterSpacing="0.14em"
        fill="#81858e"
      >
        {G.layers.map((name, l) => {
          const any = L.nodes.find((n) => n.layer === l)
          if (!any) return null
          return variant === 'h' ? (
            <text key={name} x={any.x} y={V.h - 6} textAnchor="middle">
              {name.toUpperCase()}
            </text>
          ) : (
            <text key={name} x={4} y={any.y - (l === 4 ? 30 : 26)} textAnchor="start">
              {name.toUpperCase()}
            </text>
          )
        })}
      </g>
    </svg>
  )
}

/**
 * Hero "career neural network": education → experience → capabilities →
 * projects → founder. Static SVG is prerendered; the pulse engine loads after
 * first paint. Two layout variants: horizontal (≥ 768px) and vertical.
 */
export function CareerGraph() {
  const [active, setActive] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('hover')
  const panelRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const svgH = useRef<SVGSVGElement>(null)
  const svgV = useRef<SVGSVGElement>(null)
  const engines = useRef<GraphEngine[]>([])
  const pointerType = useRef<string>('mouse')
  const pointer = useRef({ x: 0, y: 0 })

  const byId = useMemo(() => new Map(G.nodes.map((n) => [n.id, n])), [])
  const lit = useMemo(() => (active ? lineage(active) : null), [active])
  const node = active ? byId.get(active) : undefined

  /* ── pulse engine: after first paint, never under reduced motion ── */
  useEffect(() => {
    if (prefersReducedMotion()) return
    let cancelled = false
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300))
    idle(() => {
      import('./graphEngine').then(({ startGraph }) => {
        if (cancelled) return
        engines.current = [svgH.current, svgV.current].filter(Boolean).map((s) => startGraph(s!))
      })
    })
    return () => {
      cancelled = true
      engines.current.forEach((e) => e.stop())
      engines.current = []
    }
  }, [])

  useEffect(() => engines.current.forEach((e) => e.focus(active)), [active])

  /*
   * ── tooltip placement (direct style writes; no renders on pointer move)
   * Candidate spots around the anchor (cursor, or the node for keyboard/touch)
   * are scored by how many highlighted nodes they would cover and how much of
   * the card would fall outside the viewport. The winning side is kept for the
   * whole hover so the card does not jump around.
   */
  const side = useRef<{ id: string | null; dx: number; dy: number; extra: number }>({ id: null, dx: 1, dy: 1, extra: 0 })
  const place = () => {
    const tip = tipRef.current
    const panel = panelRef.current
    if (!tip || !panel || !active) return
    const svg = svgH.current && svgH.current.getBoundingClientRect().width > 0 ? svgH.current : svgV.current
    if (!svg) return
    const variant = svg.dataset.variant as Variant
    const L = layout(variant)
    const pr = panel.getBoundingClientRect()
    const sr = svg.getBoundingClientRect()
    const s = sr.width / VIEW[variant].w
    const toPanel = (n: { x: number; y: number }) => ({ x: sr.left - pr.left + n.x * s, y: sr.top - pr.top + n.y * s })
    const tw = tip.offsetWidth
    const th = tip.offsetHeight
    const pad = 8

    const self = L.byId.get(active)!
    const anchor =
      mode === 'hover' ? { x: pointer.current.x - pr.left, y: pointer.current.y - pr.top } : toPanel(self)
    const off = mode === 'hover' ? 18 : (self.r + 10) * s
    // prefer to stay below the panel header (soft: covering the node itself is worse)
    const headerH = (panel.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0
    const clampX = (x: number) => Math.max(pad, Math.min(x, pr.width - tw - pad))
    const clampY = (y: number) => Math.max(pad, Math.min(y, pr.height - th - pad))
    const spot = (dx: number, dy: number, extra: number) => ({
      dx,
      dy,
      extra,
      x: clampX(dx > 0 ? anchor.x + off : dx < 0 ? anchor.x - tw - off : anchor.x - tw / 2),
      y: clampY(dy > 0 ? anchor.y + off + extra : anchor.y - th - off - extra),
    })

    const cached = side.current
    let best = cached.id === active ? spot(cached.dx, cached.dy, cached.extra) : null
    if (!best) {
      const litNodes = L.nodes
        .filter((n) => !lit || lit.nodes.has(n.id))
        .map((n) => ({ ...toPanel(n), self: n.id === active }))
      const litPts = L.edges
        .filter((e) => lit?.edges.has(e.i))
        .flatMap((e) => [0.2, 0.35, 0.5, 0.65, 0.8].map((t) => toPanel(pointAt(e.curve, t))))
      const within = (p: { x: number; y: number }, c: { x: number; y: number }, m: number) =>
        p.x > c.x - m && p.x < c.x + tw + m && p.y > c.y - m && p.y < c.y + th + m
      const score = (c: { x: number; y: number; extra: number }) => {
        let v = 0
        for (const n of litNodes) if (within(n, c, 10)) v += n.self ? 1000 : 5
        for (const p of litPts) if (within(p, c, 2)) v += 0.6
        const top = pr.top + c.y
        const offscreen = Math.max(0, -top) + Math.max(0, top + th - window.innerHeight)
        return v + offscreen * (mode === 'hover' ? 0.5 : 0.04) + Math.max(0, headerH + 6 - c.y) * 0.15 + c.extra * 0.03
      }
      const candidates = [1, -1, 0].flatMap((dx) => [1, -1].flatMap((dy) => [0, 56, 112].map((ex) => spot(dx, dy, ex))))
      best = candidates.reduce((a, c) => (score(c) < score(a) ? c : a))
    }
    const fresh = cached.id !== active
    side.current = { id: active, dx: best.dx, dy: best.dy, extra: best.extra }
    tip.style.left = `${best.x}px`
    tip.style.top = `${best.y}px`
    // tap / keyboard: nudge the page so the whole card is in view
    if (fresh && mode !== 'hover') {
      const top = pr.top + best.y
      const below = top + th - (window.innerHeight - 12)
      const above = 72 - top // clear of the fixed nav
      if (below > 0) scrollByPx(below)
      else if (above > 0) scrollByPx(-above)
    }
  }
  useIsoLayoutEffect(() => {
    side.current.id = null
    place()
  }, [active, mode])

  /* ── dismiss: Escape anywhere, tap outside ── */
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    const onDown = (e: PointerEvent) => {
      if (mode !== 'tap') return
      const t = e.target as Element
      if (tipRef.current?.contains(t) || t.closest?.('.graph-node')) return
      setActive(null)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [active, mode])

  const go = (n: GraphNode) => {
    setActive(null)
    scrollToId(n.href.replace(/^#/, ''))
  }

  const show = (id: string, how: Mode) => {
    setMode(how)
    setActive(id)
  }

  const handlers: NodeHandlers = (id) => ({
    onPointerEnter: (e) => {
      pointerType.current = e.pointerType
      if (e.pointerType !== 'mouse') return
      pointer.current = { x: e.clientX, y: e.clientY }
      show(id, 'hover')
    },
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse' || mode !== 'hover') return
      pointer.current = { x: e.clientX, y: e.clientY }
      place()
    },
    onPointerLeave: (e) => {
      if (e.pointerType === 'mouse' && mode === 'hover') setActive(null)
    },
    onPointerDown: (e) => {
      pointerType.current = e.pointerType
    },
    onFocus: (e) => {
      if (e.currentTarget.matches(':focus-visible')) show(id, 'focus')
    },
    onBlur: () => {
      if (mode === 'focus') setActive(null)
    },
    onKeyDown: (e) => {
      pointerType.current = 'keyboard'
      if (e.key === 'Escape') setActive(null)
    },
    onClick: (e) => {
      e.preventDefault()
      const touch = pointerType.current === 'touch' || pointerType.current === 'pen'
      if (touch && (active !== id || mode !== 'tap')) {
        show(id, 'tap')
        return
      }
      go(byId.get(id)!)
    },
  })

  const st = node ? TYPE_STYLE[node.type] : null

  return (
    <div ref={panelRef} className="glass relative rounded-2xl">
      {/* header */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 font-mono text-[11.5px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {G.title}
          <span className="hidden text-subtle sm:inline">
            · {G.nodes.length} nodes · {layout('h').edges.length} edges
          </span>
        </p>
        <p className="font-mono text-[10.5px] text-subtle">
          <span className="hidden md:inline">hover a node · click to open</span>
          <span className="md:hidden">tap a node</span>
        </p>
      </div>

      {/* graph */}
      <div className="px-3 pb-2 pt-4 sm:px-4">
        <GraphSvg variant="h" active={active} lit={lit} handlers={handlers} svgRef={svgH} className="hidden md:block" />
        <GraphSvg variant="v" active={active} lit={lit} handlers={handlers} svgRef={svgV} className="md:hidden" />
      </div>

      {/* legend */}
      <div className="border-t border-line px-4 py-3">
        <ul className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-[10.5px] text-subtle" aria-hidden="true">
          {Object.entries(TYPE_STYLE).map(([k, v]) => (
            <li key={k} className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: v.color }} />
              {v.label}
            </li>
          ))}
        </ul>
      </div>

      {/* tooltip */}
      <AnimatePresence>
        {node && st && (
          <m.div
            key="tip"
            ref={tipRef}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`glass glass-blur absolute z-20 w-[15.5rem] origin-top-left rounded-xl bg-[#0d0e10]/90 p-3.5 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.7)] ${
              mode === 'tap' ? '' : 'pointer-events-none'
            }`}
            style={{ left: 0, top: 0 }}
          >
            <p
              className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase"
              style={{ color: st.color }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.color }} aria-hidden="true" />
              {st.label}
            </p>
            <p className="mt-2 text-[15px] font-medium leading-snug tracking-[-0.01em] text-fg">{node.title}</p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{node.role}</p>
            {subline(node) && <p className="mt-1 font-mono text-[10.5px] text-subtle">{subline(node)}</p>}
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted">{node.description}</p>
            <ul className="mt-3 flex flex-wrap gap-1">
              {node.tags.slice(0, 4).map((t) => (
                <li key={t} className="chip px-2 text-[10px]">
                  {t}
                </li>
              ))}
            </ul>
            {mode === 'tap' ? (
              <button
                type="button"
                onClick={() => go(node)}
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-[13px] font-medium text-accent-fg"
              >
                Open {node.href.startsWith('#project') ? 'project' : 'section'} →
              </button>
            ) : (
              <p className="mt-3 font-mono text-[10px] text-subtle">
                {mode === 'focus' ? 'enter' : 'click'} · open {node.href.startsWith('#project') ? 'project' : 'section'} ↗
              </p>
            )}
          </m.div>
        )}
      </AnimatePresence>

      {/* screen-reader version of the graph */}
      <div className="sr-only">
        <p>Career graph, read in layers from education to founding Tyrvon.</p>
        {G.layers.map((name, l) => (
          <div key={name}>
            <p>{name}</p>
            <ul>
              {G.nodes
                .filter((n) => n.layer === l)
                .map((n) => {
                  const to = neighbours(n.id).to.map((x) => x.title)
                  return (
                    <li key={n.id}>
                      {n.title}: {n.role}
                      {n.dates ? `, ${n.dates}` : ''}. {n.description}
                      {to.length ? ` Leads to: ${to.join(', ')}.` : ''}
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
