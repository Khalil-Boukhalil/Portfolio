import { useEffect, useMemo, useRef } from 'react'
import { routerDemo } from '../../data/content'
import { GEO, VB, inCurve, outCurve, sparkPoints, toPath, warmStart, type Priority } from './routerSim'

const R = routerDemo
const PARTICLES = 12

const decisionText = (d: { id: number; intent: string; priority: string; model: number }) =>
  `#${String(d.id).padStart(4, '0')}  ${d.intent} · optimise ${d.priority} → ${R.models[d.model]}`

/**
 * Hero LLM-router visualization.
 * The SVG below is rendered at build time (static frame); the animation engine
 * is code-split and loaded after first paint, then drives the DOM directly.
 */
export function RouterViz() {
  const svgRef = useRef<SVGSVGElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const { sim, last } = useMemo(
    () => warmStart(R.models.length, R.sources.length, R.intents, R.priorities as Priority[]),
    [],
  )
  const m = sim.metrics

  useEffect(() => {
    let stop: (() => void) | undefined
    let cancelled = false
    const load = () =>
      import('./routerEngine').then(({ startRouter }) => {
        if (cancelled || !svgRef.current || !panelRef.current) return
        stop = startRouter(svgRef.current, panelRef.current)
      })
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    const handle = idle(() => void load())
    return () => {
      cancelled = true
      if (typeof handle === 'number' && !window.requestIdleCallback) clearTimeout(handle)
      stop?.()
    }
  }, [])

  const r = GEO.router
  const half = r.size / 2

  return (
    <div ref={panelRef} className="glass overflow-hidden rounded-2xl">
      {/* header */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 font-mono text-[11.5px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {R.title}
        </p>
        <p className="rounded-full border border-line px-2 py-0.5 font-mono text-[9.5px] tracking-[0.08em] text-subtle">
          {R.tag}
        </p>
      </div>

      {/* diagram */}
      <div className="relative px-2 pt-2 [contain:paint] sm:px-4">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          className="block h-auto w-full select-none"
          aria-hidden="true"
          data-active-model={last.model}
          data-active-src={last.src}
        >
          <defs>
            <radialGradient id="rv-pglow">
              <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.95" />
              <stop offset="0.3" stopColor="#2dd4bf" stopOpacity="0.35" />
              <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="rv-rglow">
              <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.32" />
              <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rv-in" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.05" />
              <stop offset="1" stopColor="#2dd4bf" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="rv-out" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.95" />
              <stop offset="1" stopColor="#5eead4" stopOpacity="0.6" />
            </linearGradient>
          </defs>

          {/* base wiring */}
          <g fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="1">
            {GEO.src.map((_, i) => (
              <path key={`bi${i}`} d={toPath(inCurve(i))} data-base-in={i} />
            ))}
            {GEO.model.map((_, i) => (
              <path key={`bo${i}`} d={toPath(outCurve(i))} data-base-out={i} />
            ))}
          </g>

          {/* scoring probes */}
          <g fill="none" stroke="#2dd4bf" strokeWidth="1" strokeDasharray="2 5">
            {GEO.model.map((_, i) => (
              <path key={`p${i}`} d={toPath(outCurve(i))} data-probe={i} opacity="0" />
            ))}
          </g>

          {/* active routes */}
          <g fill="none" strokeLinecap="round">
            {GEO.src.map((_, i) => (
              <path
                key={`hi${i}`}
                d={toPath(inCurve(i))}
                data-in={i}
                stroke="url(#rv-in)"
                strokeWidth="1.5"
                opacity={i === last.src ? 0.9 : 0}
              />
            ))}
            {GEO.model.map((_, i) => (
              <g key={`ho${i}`} data-out={i} opacity={i === last.model ? 1 : 0}>
                <path d={toPath(outCurve(i))} stroke="#2dd4bf" strokeOpacity="0.16" strokeWidth="7" />
                <path d={toPath(outCurve(i))} stroke="url(#rv-out)" strokeWidth="1.6" />
              </g>
            ))}
          </g>

          {/* sources */}
          {GEO.src.map((p, i) => (
            <g key={`s${i}`}>
              <circle cx={p.x} cy={p.y} r="4.5" fill="#0e0e10" stroke="rgb(255 255 255 / 0.28)" />
              <circle cx={p.x} cy={p.y} r="1.6" fill="rgb(255 255 255 / 0.55)" />
              <text x={p.x - 6} y={p.y - 13} className="font-mono" fontSize="10" fill="#81858e">
                {R.sources[i]}
              </text>
            </g>
          ))}

          {/* router */}
          <circle data-router-glow cx={r.x} cy={r.y} r="64" fill="url(#rv-rglow)" opacity="0.55" />
          <rect
            x={r.x - half}
            y={r.y - half}
            width={r.size}
            height={r.size}
            rx="15"
            fill="#101012"
            stroke="rgb(255 255 255 / 0.16)"
          />
          <rect
            data-router-edge
            x={r.x - half}
            y={r.y - half}
            width={r.size}
            height={r.size}
            rx="15"
            fill="none"
            stroke="#2dd4bf"
            opacity="0.45"
          />
          <g data-router-ring style={{ transformOrigin: `${r.x}px ${r.y}px` }}>
            <circle
              cx={r.x}
              cy={r.y}
              r="18"
              fill="none"
              stroke="#2dd4bf"
              strokeOpacity="0.7"
              strokeDasharray="2.5 5.5"
            />
          </g>
          {[0, 1].map((gx) =>
            [0, 1].map((gy) => (
              <rect
                key={`g${gx}${gy}`}
                x={r.x - 6 + gx * 8}
                y={r.y - 6 + gy * 8}
                width="4"
                height="4"
                rx="1"
                fill={gx === 1 && gy === 1 ? '#2dd4bf' : 'rgb(255 255 255 / 0.6)'}
              />
            )),
          )}
          <text x={r.x} y={r.y + half + 17} textAnchor="middle" className="font-mono" fontSize="10" fill="#81858e">
            router
          </text>

          {/* models */}
          {GEO.model.map((p, i) => (
            <g key={`m${i}`} data-model-node={i} style={{ cursor: 'default' }}>
              <rect
                x={p.x - 8}
                y={p.y - p.h / 2 - 8}
                width={p.w + 16}
                height={p.h + 16}
                fill="transparent"
              />
              <rect
                x={p.x}
                y={p.y - p.h / 2}
                width={p.w}
                height={p.h}
                rx="10"
                fill="#101012"
                stroke="rgb(255 255 255 / 0.14)"
              />
              <rect
                data-model-hl={i}
                x={p.x}
                y={p.y - p.h / 2}
                width={p.w}
                height={p.h}
                rx="10"
                fill="rgb(45 212 191 / 0.06)"
                stroke="#2dd4bf"
                opacity={i === last.model ? 0.6 : 0}
              />
              <circle
                data-model-dot={i}
                cx={p.x + 13}
                cy={p.y}
                r="2.6"
                fill={i === last.model ? '#2dd4bf' : 'rgb(255 255 255 / 0.3)'}
              />
              <text x={p.x + 23} y={p.y + 4.5} fontSize="13" fontWeight="500" fill="#ededef">
                {R.models[i]}
              </text>
              <text
                data-count={i}
                x={p.x + p.w - 9}
                y={p.y + 3.5}
                textAnchor="end"
                className="font-mono"
                fontSize="9.5"
                fill="#81858e"
              >
                {sim.counts[i]}
              </text>
            </g>
          ))}

          {/* particle pool */}
          {Array.from({ length: PARTICLES }, (_, i) => (
            <g key={`pt${i}`} data-particle opacity="0">
              <circle r="10" fill="url(#rv-pglow)" />
              <circle r="2.2" fill="#e6fffb" />
            </g>
          ))}
        </svg>
      </div>

      {/* metrics */}
      <div className="grid grid-cols-3 border-t border-line">
        {(
          [
            ['cost ↓', 'cost', m.cost],
            ['latency ↓', 'latency', m.latency],
            ['quality kept', 'quality', m.quality],
          ] as const
        ).map(([label, key, value], i) => (
          <div key={key} className={`relative px-4 py-3.5 ${i > 0 ? 'border-l border-line' : ''}`}>
            <svg
              viewBox="0 0 64 20"
              className="absolute right-3.5 top-4 hidden h-5 w-16 overflow-visible sm:block"
              aria-hidden="true"
            >
              <polyline
                data-spark={key}
                points={sparkPoints(sim.hist[key])}
                fill="none"
                stroke="#2dd4bf"
                strokeOpacity="0.7"
                strokeWidth="1.25"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
            <p className="font-mono text-[10px] tracking-[0.06em] text-subtle">{label}</p>
            <p data-metric={key} className="mt-1 text-[1.35rem] font-medium tabular-nums tracking-[-0.02em] text-fg">
              {value}
            </p>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line bg-white/[0.015] px-4 py-2.5 font-mono text-[10.5px]">
        <span data-decision className="truncate text-muted">
          {decisionText(last)}
        </span>
        <span className="hidden shrink-0 text-subtle sm:inline">vs. best-quality pick</span>
      </div>
    </div>
  )
}

