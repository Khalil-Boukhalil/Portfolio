/**
 * Geometry for the hero "career neural network".
 * Shared by the server-rendered SVG (CareerGraph.tsx) and the lazily loaded
 * pulse engine (graphEngine.ts), so both always agree on positions.
 *
 * Nodes are placed automatically from `layer` + list order in content.ts.
 *   h: desktop, layers are columns (read left → right)
 *   v: < 768px, layers are rows (read top → bottom)
 */
import { careerGraph, type GraphNode, type GraphNodeType } from '../../data/content'

export type Variant = 'h' | 'v'
export type Pt = { x: number; y: number }
export type Curve = [Pt, Pt, Pt, Pt]
export type PlacedNode = GraphNode & Pt & { r: number }
export type PlacedEdge = { i: number; from: string; to: string; far: boolean; curve: Curve; len: number }

export const VIEW: Record<Variant, { w: number; h: number }> = {
  h: { w: 480, h: 432 },
  v: { w: 340, h: 584 },
}

const LAYERS = 5

/** Colour per node type: neutral greys for the inputs, teal shades for what they became. */
export const TYPE_STYLE: Record<GraphNodeType, { color: string; label: string; glow: 'teal' | 'grey' }> = {
  education: { color: '#8b8f98', label: 'Education', glow: 'grey' },
  experience: { color: '#d4d6db', label: 'Experience', glow: 'grey' },
  skill: { color: '#14b8a6', label: 'Capability', glow: 'teal' },
  project: { color: '#2dd4bf', label: 'Project', glow: 'teal' },
  founder: { color: '#99f6e4', label: 'Founder', glow: 'teal' },
}

export const radius = (n: GraphNode) => (n.type === 'founder' ? 14 : [0, 6, 7.5, 9.5][n.weight])

/**
 * Evenly spread `n` items between a and b, never further apart than `max`.
 * `gap` opens extra room in the middle (the project layer leaves a lane for
 * the long-range links into the output node).
 */
function spread(n: number, a: number, b: number, max: number, gap = 0) {
  if (n === 1) return [(a + b) / 2]
  const g = n % 2 === 0 ? gap : 0
  const step = Math.min((b - a - g) / (n - 1), max)
  const span = step * (n - 1) + g
  const start = (a + b) / 2 - span / 2
  return Array.from({ length: n }, (_, i) => start + i * step + (i >= n / 2 ? g : 0))
}

function place(variant: Variant): PlacedNode[] {
  const byLayer = Array.from({ length: LAYERS }, (_, l) => careerGraph.nodes.filter((n) => n.layer === l))
  const out: PlacedNode[] = []
  byLayer.forEach((layerNodes, l) => {
    let nodes = layerNodes
    if (variant === 'h') {
      const x = [34, 138, 244, 352, 446][l]
      const ys = spread(nodes.length, 40, 352, 108, l === 3 ? 48 : 0)
      nodes.forEach((n, i) => out.push({ ...n, x, y: ys[i], r: radius(n) }))
    } else {
      // rows; a crowded layer is staggered over two rows so labels stay readable
      const y = [58, 162, 262, 424, 524][l]
      const order = careerGraph.mobileOrder?.[l as 0 | 1 | 2 | 3 | 4]
      if (order) nodes = [...nodes].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      const stagger = nodes.length >= 5
      const xs = spread(nodes.length, stagger ? 40 : 32, VIEW.v.w - (stagger ? 40 : 32), 120, l === 3 ? 48 : 0)
      nodes.forEach((n, i) => out.push({ ...n, x: xs[i], y: y + (stagger && i % 2 ? 56 : 0), r: radius(n) }))
    }
  })
  return out
}

/**
 * Adjacent layers: a symmetric S-curve. Long-range links bend early and then
 * run level into their target, so they pass between nodes rather than behind them.
 */
function curveBetween(a: Pt, b: Pt, variant: Variant, far: boolean): Curve {
  // tuned so every long-range link clears unrelated nodes in both layouts
  const [k1, k2] = far && variant === 'h' ? [0.34, 0.62] : [0.5, 0.5]
  if (variant === 'h') {
    const d = b.x - a.x
    return [a, { x: a.x + d * k1, y: a.y }, { x: b.x - d * k2, y: b.y }, b]
  }
  const d = b.y - a.y
  return [a, { x: a.x, y: a.y + d * k1 }, { x: b.x, y: b.y - d * k2 }, b]
}

export function pointAt([a, b, c, d]: Curve, t: number): Pt {
  const u = 1 - t
  const w0 = u * u * u
  const w1 = 3 * u * u * t
  const w2 = 3 * u * t * t
  const w3 = t * t * t
  return { x: w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x, y: w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y }
}

const curveLength = (c: Curve) => {
  let len = 0
  let prev = c[0]
  for (let i = 1; i <= 24; i++) {
    const p = pointAt(c, i / 24)
    len += Math.hypot(p.x - prev.x, p.y - prev.y)
    prev = p
  }
  return len
}

export const toPath = ([a, b, c, d]: Curve) =>
  `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${b.x.toFixed(1)} ${b.y.toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${d.x.toFixed(1)} ${d.y.toFixed(1)}`

export type Layout = { variant: Variant; nodes: PlacedNode[]; byId: Map<string, PlacedNode>; edges: PlacedEdge[] }

const cache = new Map<Variant, Layout>()

export function layout(variant: Variant): Layout {
  const hit = cache.get(variant)
  if (hit) return hit
  const nodes = place(variant)
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const edges: PlacedEdge[] = []
  careerGraph.edges.forEach(([from, to, far], i) => {
    const a = byId.get(from)
    const b = byId.get(to)
    if (!a || !b) {
      if (import.meta.env.DEV) console.warn(`careerGraph: edge ${from} → ${to} points to an unknown node`)
      return
    }
    const curve = curveBetween(a, b, variant, !!far)
    edges.push({ i, from, to, far: !!far, curve, len: curveLength(curve) })
  })
  const l = { variant, nodes, byId, edges }
  cache.set(variant, l)
  return l
}

/**
 * Everything on a path through `id`: its ancestors, its descendants and the
 * edges between them. Used for hover highlighting and focused pulses.
 */
export function lineage(id: string) {
  const { edges } = layout('h')
  const nodes = new Set([id])
  const edgeSet = new Set<number>()
  const walk = (start: string, dir: 'up' | 'down') => {
    const stack = [start]
    while (stack.length) {
      const cur = stack.pop()!
      for (const e of edges) {
        const [here, there] = dir === 'down' ? [e.from, e.to] : [e.to, e.from]
        if (here !== cur) continue
        edgeSet.add(e.i)
        if (!nodes.has(there)) {
          nodes.add(there)
          stack.push(there)
        }
      }
    }
  }
  walk(id, 'down')
  walk(id, 'up')
  return { nodes, edges: edgeSet }
}

/** Nodes directly linked to `id` (for the screen-reader list). */
export function neighbours(id: string) {
  const { edges, byId } = layout('h')
  return {
    from: edges.filter((e) => e.to === id).map((e) => byId.get(e.from)!),
    to: edges.filter((e) => e.from === id).map((e) => byId.get(e.to)!),
  }
}
