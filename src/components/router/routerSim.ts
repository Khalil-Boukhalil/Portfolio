/**
 * Shared geometry + simulation for the hero LLM-router visualization.
 * Everything here is illustrative: candidate scores are random numbers,
 * not benchmark data (the UI labels it "SIMULATION · illustrative").
 */

export const VB = { w: 420, h: 360 }

export const GEO = {
  src: [90, 180, 270].map((y) => ({ x: 24, y })),
  router: { x: 196, y: 180, size: 60 },
  model: [72, 180, 288].map((y) => ({ x: 314, y, w: 94, h: 40 })),
}

export type Pt = { x: number; y: number }
export type Curve = [Pt, Pt, Pt, Pt]

const curve = (a: Pt, b: Pt, k = 0.55): Curve => {
  const dx = (b.x - a.x) * k
  return [a, { x: a.x + dx, y: a.y }, { x: b.x - dx, y: b.y }, b]
}

export const inCurve = (i: number): Curve =>
  curve({ x: GEO.src[i].x + 5, y: GEO.src[i].y }, { x: GEO.router.x - GEO.router.size / 2, y: GEO.router.y })

export const outCurve = (i: number): Curve =>
  curve({ x: GEO.router.x + GEO.router.size / 2, y: GEO.router.y }, { x: GEO.model[i].x, y: GEO.model[i].y })

export const toPath = ([a, b, c, d]: Curve) =>
  `M${a.x} ${a.y}C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`

export function pointAt([a, b, c, d]: Curve, t: number): Pt {
  const u = 1 - t
  const w0 = u * u * u
  const w1 = 3 * u * u * t
  const w2 = 3 * u * t * t
  const w3 = t * t * t
  return { x: w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x, y: w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y }
}

/* ── Simulation ─────────────────────────────────────────────────────────── */

export type Priority = 'cost' | 'latency' | 'quality'
type Cand = { q: number; c: number; l: number }
export type Decision = { id: number; src: number; intent: string; priority: Priority; model: number }

export function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class RouterSim {
  counts: number[]
  /** Recent values of each metric (0..1), for the sparklines. */
  hist: Record<'cost' | 'latency' | 'quality', number[]> = { cost: [], latency: [], quality: [] }
  private sum = { c: 0, l: 0, q: 0, bc: 0, bl: 0, bq: 0 }
  private n = 0

  constructor(
    private models: number,
    private sources: number,
    private intents: string[],
    private priorities: Priority[],
  ) {
    this.counts = new Array(models).fill(0)
  }

  /** Generate one request, score random candidates, pick a model by priority. */
  next(rand: () => number): Decision {
    const cands: Cand[] = Array.from({ length: this.models }, () => ({
      q: 0.8 + rand() * 0.2,
      c: 0.15 + rand() * 0.85,
      l: 0.2 + rand() * 0.8,
    }))
    const priority = this.priorities[Math.floor(rand() * this.priorities.length)]
    const best = cands.reduce((bi, c, i) => (c.q > cands[bi].q ? i : bi), 0)
    const floor = cands[best].q - 0.07
    let pick = best
    if (priority !== 'quality') {
      const key = priority === 'cost' ? 'c' : 'l'
      cands.forEach((c, i) => {
        if (c.q >= floor && c[key] < cands[pick][key]) pick = i
      })
    }
    const ch = cands[pick]
    const b = cands[best]
    this.sum.c += ch.c
    this.sum.l += ch.l
    this.sum.q += ch.q
    this.sum.bc += b.c
    this.sum.bl += b.l
    this.sum.bq += b.q
    this.counts[pick]++
    this.n++
    const r = this.ratios
    for (const k of ['cost', 'latency', 'quality'] as const) {
      this.hist[k].push(r[k])
      if (this.hist[k].length > 28) this.hist[k].shift()
    }
    return {
      id: this.n,
      src: Math.floor(rand() * this.sources),
      intent: this.intents[Math.floor(rand() * this.intents.length)],
      priority,
      model: pick,
    }
  }

  get ratios() {
    const s = this.sum
    return {
      cost: Math.max(0, 1 - s.c / (s.bc || 1)),
      latency: Math.max(0, 1 - s.l / (s.bl || 1)),
      quality: s.q / (s.bq || 1),
    }
  }

  get metrics() {
    const r = this.ratios
    const pct = (v: number) => `${Math.round(v * 100)}%`
    return { cost: pct(r.cost), latency: pct(r.latency), quality: pct(r.quality) }
  }
}

/** Polyline points for a sparkline in a 64x20 box, auto-scaled to the data range. */
export function sparkPoints(values: number[], w = 64, h = 20) {
  if (values.length < 2) return ''
  let lo = Math.min(...values)
  let hi = Math.max(...values)
  if (hi - lo < 0.02) {
    const mid = (hi + lo) / 2
    lo = mid - 0.01
    hi = mid + 0.01
  }
  return values
    .map((v, i) => `${((i / (values.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - lo) / (hi - lo)) * (h - 4)).toFixed(1)}`)
    .join(' ')
}

/** Deterministic warm start so server HTML and first client frame match. */
export function warmStart(models: number, sources: number, intents: string[], priorities: Priority[]) {
  const sim = new RouterSim(models, sources, intents, priorities)
  const rand = mulberry32(7)
  let last: Decision = sim.next(rand)
  for (let i = 0; i < 40; i++) last = sim.next(rand)
  return { sim, last }
}
