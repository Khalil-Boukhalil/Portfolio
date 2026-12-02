import { projectDiagrams } from '../../data/content'
import { TEAL, clamp, edges, Flow, type Ctx, type FLayout, type FNode, type Timeline } from './Flow'

const D = projectDiagrams['tyrvon-atlas']
const S = D.stages
const TREE = { pa: ['a1', 'a2'], pb: ['b1', 'b2', 'b3'] } as const
const LEAVES = ['a1', 'a2', 'b1', 'b2', 'b3'] as const
type Leaf = (typeof LEAVES)[number]
const parentOf = (l: Leaf) => (l.startsWith('a') ? 'pa' : 'pb')
/** completion order: alternates between phases so both bars move */
const ORDER: Leaf[] = ['a1', 'b1', 'a2', 'b2', 'b3']
const STEP = 1.5
const T0 = 0.4
const startOf = (l: Leaf) => T0 + ORDER.indexOf(l) * STEP

const node = (id: keyof typeof S, x: number, y: number, w: number, h: number, extra: Partial<FNode> = {}): FNode => ({
  id,
  x,
  y,
  w,
  h,
  label: S[id].label,
  tip: S[id].tip,
  ...extra,
})

function build(w: number, h?: number): FLayout {
  const H = h ?? 300
  const pad = 12
  const gap = 22
  const avail = w - pad * 2 - gap * 2
  const lw = avail * 0.36
  const pw = avail * 0.33
  const rw = avail - lw - pw
  const lx = pad + lw / 2
  const px = pad + lw + gap + pw / 2
  const rx = w - pad - rw / 2
  const lh = 34
  const step = (H - 32 - lh) / 4
  const ly = (i: number) => 16 + lh / 2 + i * step
  const leaves = LEAVES.map((id, i) => node(id, lx, ly(i), lw, lh, { ly: -2 }))
  const by = new Map(leaves.map((n) => [n.id, n]))
  const avg = (ids: readonly string[]) => ids.reduce((a, id) => a + by.get(id)!.y, 0) / ids.length
  const pa = node('pa', px, avg(TREE.pa), pw, 50, { ly: -8 })
  const pb = node('pb', px, avg(TREE.pb), pw, 50, { ly: -8 })
  const root = node('root', rx, (pa.y + pb.y) / 2, rw, 58, { ly: -11, kind: 'out' })
  const nodes = [...leaves, pa, pb, root]
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const pairs: [string, string][] = [
    ...LEAVES.map((l) => [l, parentOf(l)] as [string, string]),
    ['pa', 'root'],
    ['pb', 'root'],
  ]
  return { w, h: H, dir: 'h', nodes, edges: edges(byId, pairs, 'h') }
}

const CYCLE = T0 + ORDER.length * STEP + 1.6
const smooth = (t: number, a: number, d: number) => clamp((t - a) / d, 0, 1)

/** still frame: the first three subtasks done, the rest not started */
const STILL_DONE = new Set<string>(ORDER.slice(0, 3))

function values(t: number, still: boolean) {
  if (still) {
    const v: Record<string, number> = {}
    for (const l of LEAVES) v[l] = STILL_DONE.has(l) ? 1 : 0
    for (const [p, kids] of Object.entries(TREE)) v[p] = kids.filter((l) => STILL_DONE.has(l)).length / kids.length
    v.root = STILL_DONE.size / LEAVES.length
    return v
  }
  const f = still ? 1 : 1 - smooth(t, CYCLE - 0.5, 0.4)
  const v: Record<string, number> = {}
  for (const l of LEAVES) v[l] = smooth(t, startOf(l), 0.6) * f
  for (const [p, kids] of Object.entries(TREE))
    v[p] = (kids.reduce((a, l) => a + smooth(t, startOf(l) + 1.05, 0.35), 0) / kids.length) * f
  v.root = (LEAVES.reduce((a, l) => a + smooth(t, startOf(l) + 1.5, 0.35), 0) / LEAVES.length) * f
  return v
}

const timeline: Timeline = {
  cycle: CYCLE,
  still: startOf('a2') + 1.6, // three of five subtasks done
  segments: ORDER.flatMap((l) => [
    { edge: `${l}-${parentOf(l)}`, start: startOf(l) + 0.6, dur: 0.45 },
    { edge: `${parentOf(l)}-root`, start: startOf(l) + 1.1, dur: 0.4 },
  ]),
  apply(t, svg, still) {
    const v = values(t, still)
    svg.querySelectorAll<SVGRectElement>('[data-bar]').forEach((el) => {
      const full = Number(el.dataset.full)
      el.setAttribute('width', (full * v[el.dataset.bar!]).toFixed(1))
    })
    svg.querySelectorAll<SVGTextElement>('[data-pct]').forEach((el) => {
      const s = `${Math.round(v[el.dataset.pct!] * 100)}%`
      if (el.textContent !== s) el.textContent = s
    })
    svg.querySelectorAll<SVGGElement>('[data-done]').forEach((el) => {
      el.setAttribute('opacity', v[el.dataset.done!] >= 0.999 ? '1' : '0')
    })
  },
}

function renderNode(n: FNode, _ctx: Ctx) {
  const leaf = (LEAVES as readonly string[]).includes(n.id)
  const bw = n.w - (leaf ? 22 : 20)
  const by = n.y + (leaf ? 6 : n.id === 'root' ? 1 : 0)
  const bh = leaf ? 3 : 4
  return (
    <g>
      <rect x={n.x - bw / 2} y={by} width={bw} height={bh} rx={bh / 2} fill="rgba(255,255,255,0.08)" />
      <rect data-bar={n.id} data-full={bw} x={n.x - bw / 2} y={by} width={0} height={bh} rx={bh / 2} fill={TEAL} fillOpacity={leaf ? 0.75 : 1} />
      {!leaf && (
        <text data-pct={n.id} x={n.x} y={by + bh + 14} textAnchor="middle" fontSize="11" fill="#9a9ea6">
          0%
        </text>
      )}
      {leaf && (
        <g data-done={n.id} opacity="0">
          <circle cx={n.x + n.w / 2} cy={n.y - n.h / 2} r="7" fill={TEAL} />
          <path
            d={`m${n.x + n.w / 2 - 3} ${n.y - n.h / 2} 2 2 3.4-3.6`}
            fill="none"
            stroke="#04211d"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </g>
  )
}

export default function AtlasDiagram({ mode }: { mode: 'card' | 'full' }) {
  return <Flow build={build} timeline={timeline} highlight="lineage" mode={mode} ariaLabel={D.summary} renderNode={renderNode} />
}
