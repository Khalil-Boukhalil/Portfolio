import { projectDiagrams } from '../../data/content'
import { TEAL, clamp, edges, Flow, type Ctx, type FLayout, type FNode, type Timeline } from './Flow'

const D = projectDiagrams['multi-agent']
const S = D.stages
const IDS = ['doc', 'analyst', 'drafting', 'gate', 'memo'] as const
const PAIRS: [string, string][] = [
  ['doc', 'analyst'],
  ['analyst', 'drafting'],
  ['drafting', 'gate'],
  ['gate', 'memo'],
]

const node = (id: (typeof IDS)[number], x: number, y: number, w: number, h: number): FNode => ({
  id,
  x,
  y,
  w,
  h,
  label: S[id].label,
  sub: S[id].sub,
  tip: S[id].tip,
  kind: id === 'gate' ? 'gate' : id === 'memo' ? 'out' : 'stage',
})

type AgentLayout = FLayout & { park: { x: number; y: number }; check: { x: number; y: number }; reviseLabel: { x: number; y: number; rotate: boolean } }

function build(w: number, h?: number): AgentLayout {
  if (w >= 600) {
    const H = h ?? 210
    const pad = 14
    const col = (w - pad * 2) / 5
    const nw = Math.min(140, col - 24)
    const nh = 52
    const mid = Math.max(H * 0.58, 92)
    const nodes = IDS.map((id, i) => node(id, pad + col * (i + 0.5), mid, nw, nh))
    const byId = new Map(nodes.map((n) => [n.id, n]))
    const g = byId.get('gate')!
    const d = byId.get('drafting')!
    const top = mid - nh / 2 - 48
    const es = edges(byId, PAIRS, 'h')
    es.push({ id: 'revise', from: 'gate', to: 'drafting', dashed: true, d: `M${g.x} ${mid - nh / 2} C${g.x} ${top} ${d.x} ${top} ${d.x} ${mid - nh / 2}` })
    return {
      w,
      h: H,
      dir: 'h',
      nodes,
      edges: es,
      park: { x: g.x - nw / 2, y: mid },
      check: { x: g.x + nw / 2 - 6, y: mid - nh / 2 + 2 },
      reviseLabel: { x: (g.x + d.x) / 2, y: mid - nh / 2 - 36 - 6, rotate: false },
    }
  }
  const nh = 48
  const H = h ?? 5 * nh + 4 * 30 + 40
  const gap = clamp((H - 40 - 5 * nh) / 4, 14, 44)
  const nw = Math.min(220, w - 100)
  const cx = w / 2 - 22
  const y0 = (H - (5 * nh + 4 * gap)) / 2 + nh / 2
  const nodes = IDS.map((id, i) => node(id, cx, y0 + i * (nh + gap), nw, nh))
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const g = byId.get('gate')!
  const d = byId.get('drafting')!
  const x = cx + nw / 2
  const es = edges(byId, PAIRS, 'v')
  es.push({ id: 'revise', from: 'gate', to: 'drafting', dashed: true, d: `M${x} ${g.y} C${x + 44} ${g.y} ${x + 44} ${d.y} ${x} ${d.y}` })
  return {
    w,
    h: H,
    dir: 'v',
    nodes,
    edges: es,
    park: { x: g.x, y: g.y - nh / 2 },
    check: { x: x - 4, y: g.y - nh / 2 + 2 },
    reviseLabel: { x: x + 44, y: (g.y + d.y) / 2, rotate: true },
  }
}

// the token waits at the human gate from WAIT until GO; the ✓ appears at OK
const WAIT = 3.0
const OK = 3.9
const GO = 4.5
const timeline: Timeline = {
  cycle: 7,
  still: 4.2,
  token: 'doc',
  segments: [
    { edge: 'doc-analyst', start: 0.2, dur: 0.8 },
    { edge: 'analyst-drafting', start: 1.2, dur: 0.8 },
    { edge: 'drafting-gate', start: 2.2, dur: 0.8 },
    { edge: 'gate-memo', start: GO, dur: 0.8 },
  ],
  apply(t, svg, still) {
    const parked = still || (t >= WAIT && t < GO + 0.05)
    svg.querySelector('[data-park]')?.setAttribute('opacity', parked ? '1' : '0')
    const wait = !still && t >= WAIT && t < OK ? 0.3 + 0.3 * Math.sin((t - WAIT) * 9) : 0
    svg.querySelector('[data-wait]')?.setAttribute('opacity', wait.toFixed(2))
    const k = still ? 1 : clamp((t - OK) / 0.3, 0, 1)
    const pop = k === 0 ? 0 : 1 + 0.35 * Math.sin(k * Math.PI) // small overshoot
    const fade = still ? 1 : 1 - clamp((t - 6.4) / 0.4, 0, 1)
    const c = svg.querySelector<SVGGElement>('[data-check]')
    if (c) {
      c.setAttribute('opacity', (k * fade).toFixed(2))
      c.setAttribute('transform', `${c.dataset.at} scale(${pop.toFixed(3)})`)
    }
  },
}

function overlay(ctx: Ctx) {
  const L = ctx.L as AgentLayout
  const g = ctx.byId.get('gate')!
  const dim = ctx.hi && !ctx.hi.nodes.has('gate')
  const at = `translate(${L.check.x} ${L.check.y})`
  return (
    <g opacity={dim ? 0.15 : 1} className="pointer-events-none transition-opacity duration-300">
      {/* revise loop label */}
      <text
        x={L.reviseLabel.x}
        y={L.reviseLabel.y}
        textAnchor="middle"
        fontSize="11"
        fill="#9a9ea6"
        transform={L.reviseLabel.rotate ? `rotate(90 ${L.reviseLabel.x} ${L.reviseLabel.y}) translate(0 -5)` : undefined}
        opacity={ctx.hi ? 0.4 : 1}
      >
        ↺ {D.revise}
      </text>
      {/* awaiting review ring */}
      <rect
        data-wait
        x={g.x - g.w / 2 - 4}
        y={g.y - g.h / 2 - 4}
        width={g.w + 8}
        height={g.h + 8}
        rx={(g.h + 8) / 2}
        fill="none"
        stroke={TEAL}
        opacity="0"
      />
      {/* token waiting at the gate */}
      <g data-park opacity="0" transform={`translate(${L.park.x} ${L.park.y})`}>
        <circle r="11" fill="url(#flow-pulse)" />
        <rect x="-5" y="-6.5" width="10" height="13" rx="2" fill="#ccfbf1" />
        <path d="M-2.5 -2.5h5M-2.5 0.5h5M-2.5 3.5h3" stroke="#0e3b35" strokeWidth="1" />
      </g>
      {/* approval check */}
      <g data-check data-at={at} opacity="0" transform={at}>
        <circle r="9" fill={TEAL} />
        <path d="m-4 0 2.8 2.8L4.2-3" fill="none" stroke="#04211d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}

export default function MultiAgentDiagram({ mode }: { mode: 'card' | 'full' }) {
  return (
    <Flow build={build} timeline={timeline} highlight="neighbours" mode={mode} ariaLabel={D.summary} renderOverlay={overlay} />
  )
}
