import { projectDiagrams, type DiagramStage } from '../../data/content'
import { TEAL, clamp, edges, Flow, type Ctx, type FLayout, type FNode, type Timeline } from './Flow'

const D = projectDiagrams.docurag
const S = D.stages
const ORDER = ['query', 'embed', 'branch', 'fusion', 'llm', 'answer'] as const
const HEIGHT = { query: 44, embed: 44, branch: 64, fusion: 44, llm: 44, answer: 58 }
const PAIRS: [string, string][] = [
  ['query', 'embed'],
  ['embed', 'faiss'],
  ['embed', 'bm25'],
  ['faiss', 'fusion'],
  ['bm25', 'fusion'],
  ['fusion', 'llm'],
  ['llm', 'answer'],
]

const node = (id: keyof typeof S, x: number, y: number, w: number, h: number, extra: Partial<FNode> = {}): FNode => ({
  id,
  x,
  y,
  w,
  h,
  label: S[id].label,
  sub: (S[id] as DiagramStage).sub,
  tip: S[id].tip,
  ...extra,
})

function place(rows: Record<(typeof ORDER)[number], number>, cx: number, colW: number, branchDx: number, branchW: number, horizontal: boolean, xs?: number[]) {
  const X = (i: number) => (horizontal ? xs![i] : cx)
  const nodes: FNode[] = [
    node('query', X(0), rows.query, colW, HEIGHT.query),
    node('embed', X(1), rows.embed, colW, HEIGHT.embed),
    node('faiss', horizontal ? X(2) : cx - branchDx, horizontal ? rows.branch - branchDx : rows.branch, branchW, HEIGHT.branch, { ly: -14 }),
    node('bm25', horizontal ? X(2) : cx + branchDx, horizontal ? rows.branch + branchDx : rows.branch, branchW, HEIGHT.branch, { ly: -14 }),
    node('fusion', X(3), rows.fusion, colW, HEIGHT.fusion),
    node('llm', X(4), rows.llm, colW, HEIGHT.llm),
    node('answer', X(5), rows.answer, colW, HEIGHT.answer, { kind: 'out', ly: -8 }),
  ]
  return nodes
}

function build(w: number, h?: number): FLayout {
  if (w >= 640) {
    // horizontal: six columns, the two searches stacked in the middle
    const H = h ?? 250
    const pad = 10
    const col = (w - pad * 2) / 6
    const nw = Math.min(132, col - 16)
    const xs = Array.from({ length: 6 }, (_, i) => pad + col * (i + 0.5))
    const mid = H / 2
    const rows = { query: mid, embed: mid, branch: mid, fusion: mid, llm: mid, answer: mid }
    const nodes = place(rows, 0, nw, HEIGHT.branch / 2 + 9, nw, true, xs)
    const byId = new Map(nodes.map((n) => [n.id, n]))
    return { w, h: H, dir: 'h', nodes, edges: edges(byId, PAIRS, 'h') }
  }
  // vertical: one column, the two searches side by side
  const sum = ORDER.reduce((a, k) => a + HEIGHT[k], 0)
  const H = h ?? sum + 5 * 26 + 40
  const gap = clamp((H - 40 - sum) / 5, 14, 64)
  let y = (H - (sum + 5 * gap)) / 2
  const rows = {} as Record<(typeof ORDER)[number], number>
  for (const k of ORDER) {
    rows[k] = y + HEIGHT[k] / 2
    y += HEIGHT[k] + gap
  }
  const cw = Math.min(200, w - 40)
  const bw = Math.min(150, (w - 40 - 12) / 2)
  const nodes = place(rows, w / 2, cw, 6 + bw / 2, bw, false)
  const byId = new Map(nodes.map((n) => [n.id, n]))
  return { w, h: H, dir: 'v', nodes, edges: edges(byId, PAIRS, 'v') }
}

const CITE_ON = [4.7, 4.9]
const timeline: Timeline = {
  cycle: 6.2,
  still: 5.2,
  segments: [
    { edge: 'query-embed', start: 0.2, dur: 0.7 },
    { edge: 'embed-faiss', start: 1.0, dur: 0.8 },
    { edge: 'embed-bm25', start: 1.0, dur: 0.8 },
    { edge: 'faiss-fusion', start: 2.2, dur: 0.8 },
    { edge: 'bm25-fusion', start: 2.2, dur: 0.8 },
    { edge: 'fusion-llm', start: 3.1, dur: 0.7 },
    { edge: 'llm-answer', start: 3.9, dur: 0.7 },
  ],
  apply(t, svg, still) {
    const fade = still ? 1 : 1 - clamp((t - 5.7) / 0.45, 0, 1)
    svg.querySelectorAll<SVGGElement>('[data-cite]').forEach((el, i) => {
      // always present (so they can be hovered), bright once the answer arrives
      const k = still ? 1 : clamp((t - CITE_ON[i]) / 0.25, 0, 1)
      el.setAttribute('opacity', (0.35 + 0.65 * k * fade).toFixed(2))
    })
    // retrieved chunks light up as the searches return
    const g = still || t < 1.8 ? 0 : Math.exp(-(t - 1.8) * 1.4)
    svg.querySelectorAll<SVGRectElement>('[data-chunkglow]').forEach((el) => el.setAttribute('opacity', g.toFixed(3)))
  },
}

function citeHi(ctx: Ctx, i: number) {
  const c = D.citations[i]
  const a = ctx.byId.get('answer')!
  const cx = a.x + (i === 0 ? -16 : 16)
  ctx.setHi({
    key: `cite-${c.from}`,
    nodes: new Set([c.from, 'fusion', 'llm', 'answer']),
    edges: new Set([`${c.from}-fusion`, 'fusion-llm', 'llm-answer']),
    title: `${c.mark} source`,
    tip: c.tip,
    anchor: { x: cx - 13, y: a.y + 4, w: 26, h: 17 },
  })
}

function renderNode(n: FNode, ctx: Ctx) {
  if (n.id === 'faiss' || n.id === 'bm25') {
    const label = D.chunks[n.id]
    const cited = ctx.hi?.key === `cite-${n.id}`
    const cw = 62
    return (
      <g>
        <rect
          x={n.x - cw / 2}
          y={n.y + 8}
          width={cw}
          height={17}
          rx={5}
          fill={cited ? 'rgba(45,212,191,0.18)' : 'rgba(255,255,255,0.04)'}
          stroke={cited ? TEAL : 'rgba(255,255,255,0.14)'}
        />
        <rect data-chunkglow x={n.x - cw / 2} y={n.y + 8} width={cw} height={17} rx={5} fill="rgba(45,212,191,0.3)" opacity="0" />
        <text x={n.x} y={n.y + 20.5} textAnchor="middle" fontSize="11" fill={cited ? '#ccfbf1' : '#b4b8bf'}>
          {label}
        </text>
      </g>
    )
  }
  if (n.id === 'answer') {
    const held = ctx.hi?.key === 'answer' || ctx.hi?.key.startsWith('cite')
    return (
      <g>
        {D.citations.map((c, i) => {
          const cx = n.x + (i === 0 ? -16 : 16)
          const lit = ctx.hi?.key === `cite-${c.from}`
          return (
            <g
              key={c.mark}
              data-cite
              opacity="1"
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') citeHi(ctx, i)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') ctx.show(n)
              }}
              onPointerDown={(e) => {
                if (e.pointerType !== 'mouse' && ctx.interactive) {
                  e.stopPropagation()
                  citeHi(ctx, i)
                }
              }}
              style={{ cursor: 'help', opacity: held ? 1 : undefined }}
            >
              <rect
                x={cx - 13}
                y={n.y + 4}
                width={26}
                height={17}
                rx={4}
                fill={lit ? 'rgba(45,212,191,0.25)' : 'rgba(45,212,191,0.1)'}
                stroke={TEAL}
                strokeOpacity={lit ? 1 : 0.45}
              />
              <text x={cx} y={n.y + 16.5} textAnchor="middle" fontSize="11" fill={TEAL}>
                {c.mark}
              </text>
            </g>
          )
        })}
      </g>
    )
  }
  return null
}

export default function DocuRagDiagram({ mode }: { mode: 'card' | 'full' }) {
  return (
    <Flow
      build={build}
      timeline={timeline}
      highlight="neighbours"
      mode={mode}
      ariaLabel={D.summary}
      renderNode={renderNode}
    />
  )
}
