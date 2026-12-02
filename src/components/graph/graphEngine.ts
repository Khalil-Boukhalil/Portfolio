/**
 * Signal pulses + breathing glow for the career graph. Loaded lazily after
 * first paint; drives SVG attributes directly (no React renders per frame).
 *
 * Pulses behave like forward propagation: they start at the input layer, and
 * when one reaches a node it lights it up and carries on along an outgoing edge
 * (sometimes branching). While a node is focused, pulses run only along the
 * paths through it.
 *
 * Pauses when offscreen (IntersectionObserver; the hidden layout variant never
 * intersects) and when the tab is hidden. Never started under reduced motion.
 */
import { layout, lineage, pointAt, type PlacedEdge, type Variant } from './graphLayout'

type Pulse = { el: SVGGElement; edge: PlacedEdge | null; t: number; dur: number; alpha: number }

export type GraphEngine = { stop: () => void; focus: (id: string | null) => void }

const SPAWN_IDLE = 1.15 // s between new signals at rest
const SPAWN_FOCUS = 0.5 // s between new signals along a focused path
const BRANCH = 0.28 // chance a signal forks at a node

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export function startGraph(svg: SVGSVGElement): GraphEngine {
  const L = layout(svg.dataset.variant as Variant)
  const pulseEls = Array.from(svg.querySelectorAll<SVGGElement>('[data-pulse]'))
  const glowEls = new Map<string, SVGCircleElement>()
  svg.querySelectorAll<SVGCircleElement>('[data-glow]').forEach((el) => glowEls.set(el.dataset.glow!, el))

  const pulses: Pulse[] = pulseEls.map((el) => ({ el, edge: null, t: 0, dur: 1, alpha: 0 }))
  const outgoing = new Map<string, PlacedEdge[]>()
  for (const e of L.edges) outgoing.set(e.from, [...(outgoing.get(e.from) ?? []), e])
  const inputs = L.nodes.filter((n) => n.layer === 0).map((n) => n.id)

  // per-node glow state
  const phase = new Map(L.nodes.map((n, i) => [n.id, i * 1.7]))
  const boost = new Map(L.nodes.map((n) => [n.id, 0]))
  const lastGlow = new Map<string, number>()

  let focusSet: { nodes: Set<string>; edges: Set<number> } | null = null
  let focusRoots: PlacedEdge[] = []
  let spawnClock = 0.6
  let raf = 0
  let last = 0
  let inView = false
  let time = 0

  const allowed = (e: PlacedEdge) => !focusSet || focusSet.edges.has(e.i)

  function launch(edge: PlacedEdge) {
    const p = pulses.find((x) => !x.edge)
    if (!p) return
    p.edge = edge
    p.t = 0
    // slow and steady: ~70 viewBox units per second, clamped
    p.dur = Math.min(3.4, Math.max(1.5, edge.len / 70))
    p.alpha = 0
  }

  function spawn() {
    if (focusSet) {
      if (focusRoots.length) launch(focusRoots[Math.floor(Math.random() * focusRoots.length)])
      return
    }
    const id = inputs[Math.floor(Math.random() * inputs.length)]
    const outs = outgoing.get(id) ?? []
    if (outs.length) launch(outs[Math.floor(Math.random() * outs.length)])
  }

  function arrive(edge: PlacedEdge) {
    boost.set(edge.to, 1)
    const outs = (outgoing.get(edge.to) ?? []).filter(allowed)
    if (!outs.length) return
    const pick = () => outs[Math.floor(Math.random() * outs.length)]
    const first = pick()
    launch(first)
    if (outs.length > 1 && Math.random() < BRANCH) {
      const second = outs.find((e) => e !== first)
      if (second) launch(second)
    }
  }

  function frame(dt: number) {
    time += dt
    spawnClock += dt
    const every = focusSet ? SPAWN_FOCUS : SPAWN_IDLE
    if (spawnClock >= every) {
      spawnClock = 0
      spawn()
    }

    for (const p of pulses) {
      if (!p.edge) continue
      const onPath = allowed(p.edge)
      p.t += dt / p.dur
      if (p.t >= 1) {
        const e = p.edge
        p.edge = null
        p.el.setAttribute('opacity', '0')
        if (onPath) arrive(e)
        continue
      }
      // fade in/out at the ends; quickly fade signals that left the focused path
      const target = onPath ? (focusSet ? 1 : 0.62) : 0
      p.alpha += (target - p.alpha) * Math.min(1, dt * (onPath ? 6 : 10))
      if (!onPath && p.alpha < 0.02) {
        p.edge = null
        p.el.setAttribute('opacity', '0')
        continue
      }
      const edgeFade = Math.min(1, p.t / 0.12, (1 - p.t) / 0.12)
      const pt = pointAt(p.edge.curve, ease(p.t))
      p.el.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`)
      p.el.setAttribute('opacity', (p.alpha * edgeFade).toFixed(2))
    }

    // breathing glow + arrival flashes
    for (const [id, el] of glowEls) {
      const b = boost.get(id)!
      if (b > 0) boost.set(id, Math.max(0, b - dt * 1.1))
      const base = Number(el.dataset.base ?? 0.3)
      const v = base * (0.78 + 0.22 * Math.sin(time * 0.9 + phase.get(id)!)) + b * 0.45
      if (Math.abs(v - (lastGlow.get(id) ?? -1)) > 0.008) {
        el.setAttribute('opacity', v.toFixed(3))
        lastGlow.set(id, v)
      }
    }
  }

  function loop(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    frame(dt)
    raf = requestAnimationFrame(loop)
  }

  function sync() {
    const run = inView && document.visibilityState === 'visible'
    if (run && !raf) {
      last = 0
      raf = requestAnimationFrame(loop)
    } else if (!run && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting)
      sync()
    },
    { threshold: 0.05 },
  )
  io.observe(svg)
  document.addEventListener('visibilitychange', sync)

  return {
    stop() {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(raf)
      raf = 0
    },
    focus(id) {
      focusSet = id ? lineage(id) : null
      if (!focusSet) {
        focusRoots = []
        return
      }
      const fs = focusSet
      // roots: edges on the path whose source has no incoming edge on the path
      const hasIn = new Set(L.edges.filter((e) => fs.edges.has(e.i)).map((e) => e.to))
      focusRoots = L.edges.filter((e) => fs.edges.has(e.i) && !hasIn.has(e.from))
      spawnClock = SPAWN_FOCUS // first signal right away
    },
  }
}
