/**
 * Shared renderer for the project architecture diagrams, in the career graph's
 * visual language: glass nodes, thin curved edges, teal pulses, mono labels,
 * hover-to-highlight with a small tooltip.
 *
 * Layouts are computed from the measured box (1 SVG unit = 1 CSS px), so labels
 * keep their real size: horizontal when there is room, vertical when narrow.
 *
 * Animation is a looping timeline of pulse segments (edge + start + duration)
 * plus an optional `apply(t)` for diagram-specific parts (citations, gates,
 * progress bars). It writes SVG attributes directly, pauses offscreen and in
 * hidden tabs, and under reduced motion renders one still frame.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '../fx/effects'

export type Dir = 'h' | 'v'
export type FNode = {
  id: string
  x: number
  y: number
  w: number
  h: number
  label: string
  sub?: string
  tip: string
  kind?: 'stage' | 'gate' | 'out'
  /** label baseline offset from the node centre (default: centred) */
  ly?: number
}
export type FEdge = { id: string; from: string; to: string; d: string; dashed?: boolean }
export type FLayout = { w: number; h: number; dir: Dir; nodes: FNode[]; edges: FEdge[] }

export type Hi = {
  key: string
  nodes: Set<string>
  edges: Set<string>
  title: string
  tip: string
  anchor: { x: number; y: number; w: number; h: number }
} | null

export type Segment = { edge: string; start: number; dur: number }
export type Timeline = {
  cycle: number
  /** time shown as the still frame under reduced motion */
  still: number
  segments: Segment[]
  token?: 'dot' | 'doc'
  /** diagram-specific per-frame updates */
  apply?: (t: number, svg: SVGSVGElement, still: boolean) => void
}

export type Ctx = {
  L: FLayout
  hi: Hi
  setHi: (h: Hi) => void
  show: (n: FNode) => void
  byId: Map<string, FNode>
  interactive: boolean
}

export const TEAL = '#2dd4bf'
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Curved edge between two nodes: side-to-side when mostly horizontal, else top-to-bottom. */
export function link(a: FNode, b: FNode, dir?: Dir): string {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (dir === 'h' || (!dir && Math.abs(dx) > Math.abs(dy))) {
    const s = Math.sign(dx)
    const x1 = a.x + (s * a.w) / 2
    const x2 = b.x - (s * b.w) / 2
    const m = (x2 - x1) / 2
    return `M${x1} ${a.y} C${x1 + m} ${a.y} ${x2 - m} ${b.y} ${x2} ${b.y}`
  }
  const s = Math.sign(dy)
  const y1 = a.y + (s * a.h) / 2
  const y2 = b.y - (s * b.h) / 2
  const m = (y2 - y1) / 2
  return `M${a.x} ${y1} C${a.x} ${y1 + m} ${b.x} ${y2 - m} ${b.x} ${y2}`
}

export const edges = (byId: Map<string, FNode>, pairs: [string, string][], dir?: Dir): FEdge[] =>
  pairs.map(([f, t]) => ({ id: `${f}-${t}`, from: f, to: t, d: link(byId.get(f)!, byId.get(t)!, dir) }))

/** Highlight sets for a hovered node: direct neighbours, or the whole lineage (ancestors + descendants). */
export function related(L: FLayout, id: string, mode: 'neighbours' | 'lineage') {
  const nodes = new Set([id])
  const es = new Set<string>()
  const solid = L.edges.filter((e) => !e.dashed)
  if (mode === 'neighbours') {
    for (const e of solid)
      if (e.from === id || e.to === id) {
        es.add(e.id)
        nodes.add(e.from)
        nodes.add(e.to)
      }
    return { nodes, edges: es }
  }
  for (const dir of ['up', 'down'] as const) {
    const stack = [id]
    while (stack.length) {
      const cur = stack.pop()!
      for (const e of solid) {
        const [here, next] = dir === 'down' ? [e.from, e.to] : [e.to, e.from]
        if (here !== cur) continue
        es.add(e.id)
        if (!nodes.has(next)) {
          nodes.add(next)
          stack.push(next)
        }
      }
    }
  }
  return { nodes, edges: es }
}

/**
 * Tooltip placement: try the sides of the hovered element and the panel
 * corners, and keep the spot that covers the fewest highlighted nodes
 * (then other nodes, then distance).
 */
function placeTip(L: FLayout, hi: NonNullable<Hi>): React.CSSProperties {
  const tw = Math.min(240, L.w - 16)
  const lines = Math.ceil((hi.tip.length * 6.4) / (tw - 24))
  const th = 42 + lines * 17
  const a = hi.anchor
  const cx = a.x + a.w / 2
  const cy = a.y + a.h / 2
  const m = 8
  const raw: [number, number][] = [
    [cx - tw / 2, a.y + a.h + m],
    [cx - tw / 2, a.y - m - th],
    [a.x + a.w + m, cy - th / 2],
    [a.x - m - tw, cy - th / 2],
    [m, m],
    [L.w - m - tw, m],
    [m, L.h - m - th],
    [L.w - m - tw, L.h - m - th],
  ]
  const overlap = (x: number, y: number, r: { x: number; y: number; w: number; h: number }) =>
    Math.max(0, Math.min(x + tw, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + th, r.y + r.h) - Math.max(y, r.y))
  let best = { x: 0, y: 0, score: Infinity }
  raw.forEach(([x0, y0], i) => {
    const x = clamp(x0, m, L.w - m - tw)
    const y = clamp(y0, 4, Math.max(4, L.h - 4 - th))
    let score = overlap(x, y, a) * 40 + i * 2 + Math.hypot(x + tw / 2 - cx, y + th / 2 - cy) * 0.05
    for (const n of L.nodes) {
      const r = { x: n.x - n.w / 2, y: n.y - n.h / 2, w: n.w, h: n.h }
      score += overlap(x, y, r) * (hi.nodes.has(n.id) ? 8 : 1)
    }
    if (score < best.score) best = { x, y, score }
  })
  return { width: tw, left: best.x, top: best.y }
}

export function Flow({
  build,
  timeline,
  highlight,
  mode,
  ariaLabel,
  renderNode,
  renderOverlay,
}: {
  build: (w: number, h?: number) => FLayout
  timeline: Timeline
  highlight: 'neighbours' | 'lineage'
  /** card: fills its box, decorative (aria-hidden); full: height from layout, nodes focusable */
  mode: 'card' | 'full'
  ariaLabel: string
  renderNode?: (n: FNode, ctx: Ctx) => ReactNode
  renderOverlay?: (ctx: Ctx) => ReactNode
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  const [hi, setHi] = useState<Hi>(null)
  const clock = useRef(0)
  const interactive = mode === 'full'

  // measure the box (card) or the width (full)
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const w = Math.round(r.width)
      const h = Math.round(r.height)
      setBox((b) => (b && b.w === w && (mode === 'full' || b.h === h) ? b : { w, h }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [mode])

  const L = useMemo(() => (box && box.w > 0 ? build(box.w, mode === 'card' ? box.h : undefined) : null), [box, build, mode])
  const byId = useMemo(() => new Map((L?.nodes ?? []).map((n) => [n.id, n])), [L])
  useEffect(() => setHi(null), [L])

  // animation engine
  useEffect(() => {
    const svg = svgRef.current
    if (!svg || !L) return
    const tl = timeline
    const paths = new Map<string, { p: SVGPathElement; len: number }>()
    svg.querySelectorAll<SVGPathElement>('path[data-edge]').forEach((p) =>
      paths.set(p.dataset.edge!, { p, len: p.getTotalLength() }),
    )
    const pulses = Array.from(svg.querySelectorAll<SVGGElement>('[data-seg]'))
    const flashes = Array.from(svg.querySelectorAll<SVGElement>('[data-flash]'))
    const edgeById = new Map(L.edges.map((e) => [e.id, e]))
    const arrivals: [string, number][] = []
    for (const s of tl.segments) {
      const e = edgeById.get(s.edge)
      if (e) arrivals.push([e.from, s.start], [e.to, s.start + s.dur])
    }

    const apply = (t: number, still: boolean) => {
      tl.segments.forEach((s, i) => {
        const el = pulses[i]
        const path = paths.get(s.edge)
        if (!el || !path) return
        const k = (t - s.start) / s.dur
        if (still || k < 0 || k > 1) {
          el.setAttribute('opacity', '0')
          return
        }
        const pt = path.p.getPointAtLength(ease(k) * path.len)
        el.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`)
        el.setAttribute('opacity', Math.min(1, k * 8, (1 - k) * 8).toFixed(2))
      })
      for (const el of flashes) {
        const id = el.dataset.flash!
        let g = 0
        if (!still) for (const [n, ta] of arrivals) if (n === id && t >= ta) g = Math.max(g, Math.exp(-(t - ta) * 2.4))
        el.setAttribute('opacity', g.toFixed(3))
      }
      tl.apply?.(t, svg, still)
    }

    if (prefersReducedMotion()) {
      apply(tl.still, true)
      return
    }

    let raf = 0
    let last = 0
    let onScreen = false
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      clock.current = (clock.current + dt) % tl.cycle
      apply(clock.current, false)
      raf = requestAnimationFrame(loop)
    }
    const sync = () => {
      const run = onScreen && document.visibilityState === 'visible'
      if (run && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else if (!run && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    apply(clock.current, false)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      sync()
    })
    io.observe(svg)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [L, timeline])

  const show = (n: FNode) => {
    if (!L) return
    const r = related(L, n.id, highlight)
    setHi({ key: n.id, ...r, title: n.label, tip: n.tip, anchor: { x: n.x - n.w / 2, y: n.y - n.h / 2, w: n.w, h: n.h } })
  }
  const ctx: Ctx | null = L ? { L, hi, setHi, show, byId, interactive } : null

  const tipStyle = hi && L ? placeTip(L, hi) : undefined

  return (
    <div
      ref={wrapRef}
      className={mode === 'card' ? 'absolute inset-0' : 'relative w-full'}
      style={mode === 'full' ? { height: L?.h ?? 320 } : undefined}
      onPointerLeave={() => setHi(null)}
    >
      {L && ctx && (
        <svg
          ref={svgRef}
          width={L.w}
          height={L.h}
          viewBox={`0 0 ${L.w} ${L.h}`}
          className="absolute inset-0 font-mono select-none"
          aria-hidden={interactive ? undefined : true}
          role={interactive ? 'group' : undefined}
          aria-label={interactive ? ariaLabel : undefined}
        >
          <defs>
            <radialGradient id="flow-pulse">
              <stop offset="0" stopColor={TEAL} stopOpacity="0.55" />
              <stop offset="1" stopColor={TEAL} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* edges */}
          {L.edges.map((e) => {
            const lit = hi?.edges.has(e.id)
            const dim = hi && !lit
            return (
              <path
                key={e.id}
                data-edge={e.id}
                d={e.d}
                fill="none"
                stroke={lit ? TEAL : '#ffffff'}
                strokeOpacity={lit ? 0.8 : dim ? 0.04 : e.dashed ? 0.16 : 0.18}
                strokeWidth={lit ? 1.4 : 1}
                strokeDasharray={e.dashed ? '3 4' : undefined}
                className="transition-[stroke-opacity] duration-300"
              />
            )
          })}

          {/* pulses / tokens */}
          {timeline.segments.map((_, i) => (
            <g key={i} data-seg={i} opacity="0">
              <circle r="11" fill="url(#flow-pulse)" />
              {timeline.token === 'doc' ? (
                <g>
                  <rect x="-5" y="-6.5" width="10" height="13" rx="2" fill="#ccfbf1" />
                  <path d="M-2.5 -2.5h5M-2.5 0.5h5M-2.5 3.5h3" stroke="#0e3b35" strokeWidth="1" />
                </g>
              ) : (
                <circle r="2.6" fill="#ccfbf1" />
              )}
            </g>
          ))}

          {/* nodes */}
          {L.nodes.map((n) => {
            const on = !hi || hi.nodes.has(n.id)
            const active = hi?.key === n.id || (hi && hi.nodes.has(n.id) && hi.key.startsWith('cite'))
            const x0 = n.x - n.w / 2
            const y0 = n.y - n.h / 2
            const ly = n.ly ?? (n.sub ? -3 : 4)
            return (
              <g
                key={n.id}
                className="transition-opacity duration-300 outline-none"
                opacity={on ? 1 : 0.15}
                tabIndex={interactive ? 0 : undefined}
                role={interactive ? 'img' : undefined}
                aria-label={interactive ? `${n.label}: ${n.tip}` : undefined}
                onPointerEnter={(e) => e.pointerType === 'mouse' && show(n)}
                onPointerDown={(e) => {
                  if (e.pointerType !== 'mouse' && interactive) show(n)
                }}
                onFocus={() => show(n)}
                onBlur={() => setHi(null)}
                style={{ cursor: interactive ? 'help' : 'pointer' }}
              >
                <rect
                  x={x0}
                  y={y0}
                  width={n.w}
                  height={n.h}
                  rx={n.kind === 'gate' ? n.h / 2 : 10}
                  fill={n.kind === 'out' ? '#0d1715' : '#0e0f11'}
                  stroke={active ? TEAL : n.kind === 'out' ? 'rgba(45,212,191,0.4)' : 'rgba(255,255,255,0.16)'}
                  strokeDasharray={n.kind === 'gate' && !active ? '3 3' : undefined}
                />
                <rect
                  data-flash={n.id}
                  x={x0 - 0.5}
                  y={y0 - 0.5}
                  width={n.w + 1}
                  height={n.h + 1}
                  rx={n.kind === 'gate' ? n.h / 2 : 10.5}
                  fill="rgba(45,212,191,0.07)"
                  stroke={TEAL}
                  strokeWidth="1.3"
                  opacity="0"
                />
                <text
                  x={n.x}
                  y={n.y + ly}
                  textAnchor="middle"
                  fontSize="12"
                  fill={active ? '#ffffff' : n.kind === 'out' ? '#ccfbf1' : '#e4e6ea'}
                >
                  {n.label}
                </text>
                {n.sub && (
                  <text x={n.x} y={n.y + ly + 14} textAnchor="middle" fontSize="11" fill="#9a9ea6">
                    {n.sub}
                  </text>
                )}
                {renderNode?.(n, ctx)}
              </g>
            )
          })}

          {renderOverlay?.(ctx)}
        </svg>
      )}

      {hi && (
        <div
          aria-hidden="true"
          className="glass pointer-events-none absolute z-10 rounded-xl bg-[#0d0e10]/95 px-3 py-2.5 shadow-[0_14px_36px_-12px_rgb(0_0_0/0.75)]"
          style={tipStyle}
        >
          <p className="font-mono text-[10px] tracking-[0.12em] text-accent uppercase">{hi.title}</p>
          <p className="mt-1 text-[12.5px] leading-snug text-fg/90">{hi.tip}</p>
        </div>
      )}
    </div>
  )
}
