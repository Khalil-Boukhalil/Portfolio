import { routerDemo } from '../../data/content'
import { GEO, inCurve, outCurve, pointAt, sparkPoints, warmStart, type Decision, type Priority } from './routerSim'

/**
 * Drives the router SVG directly (no React renders per frame).
 * - Pauses offscreen (IntersectionObserver) and when the tab is hidden.
 * - prefers-reduced-motion: no animation, hover highlighting still works.
 */

const R = routerDemo
const DUR = { in: 1.0, score: 0.42, out: 0.85 }
const SPAWN = 0.62

type Phase = 'in' | 'score' | 'out'
type Particle = { el: SVGGElement; d: Decision | null; phase: Phase; t: number }

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const approach = (v: number, target: number, k: number) => v + (target - v) * k

export function startRouter(svg: SVGSVGElement, panel: HTMLElement): () => void {
  const $ = <T extends Element>(sel: string) => Array.from(svg.querySelectorAll<T>(sel))
  const inPaths = $<SVGPathElement>('[data-in]')
  const outGroups = $<SVGGElement>('[data-out]')
  const baseOut = $<SVGPathElement>('[data-base-out]')
  const probes = $<SVGPathElement>('[data-probe]')
  const modelHl = $<SVGRectElement>('[data-model-hl]')
  const modelDot = $<SVGCircleElement>('[data-model-dot]')
  const counts = $<SVGTextElement>('[data-count]')
  const nodes = $<SVGGElement>('[data-model-node]')
  const ring = svg.querySelector<SVGGElement>('[data-router-ring]')!
  const rGlow = svg.querySelector<SVGCircleElement>('[data-router-glow]')!
  const rEdge = svg.querySelector<SVGRectElement>('[data-router-edge]')!
  const decisionEl = panel.querySelector<HTMLElement>('[data-decision]')
  const metricEls = {
    cost: panel.querySelector<HTMLElement>('[data-metric="cost"]'),
    latency: panel.querySelector<HTMLElement>('[data-metric="latency"]'),
    quality: panel.querySelector<HTMLElement>('[data-metric="quality"]'),
  }

  const { sim } = warmStart(R.models.length, R.sources.length, R.intents, R.priorities as Priority[])
  const particles: Particle[] = $<SVGGElement>('[data-particle]').map((el) => ({
    el,
    d: null,
    phase: 'in',
    t: 0,
  }))

  // Visual state, eased toward targets every frame
  const inLvl = inPaths.map((p) => Number(p.getAttribute('opacity')) || 0)
  const outLvl = outGroups.map((g) => Number(g.getAttribute('opacity')) || 0)
  const hlLvl = modelHl.map((h) => (Number(h.getAttribute('opacity')) || 0) / 0.6)
  const probeLvl = probes.map(() => 0)
  let routerLvl = 0.4
  let ringAngle = 0
  let hover = -1
  const restModel = Number(svg.dataset.activeModel) || 0
  const restSrc = Number(svg.dataset.activeSrc) || 0
  let spawnClock = 0
  let raf = 0
  let last = 0
  let inView = true

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = reduceQuery.matches

  const decisionText = (d: Decision) =>
    `#${String(d.id).padStart(4, '0')}  ${d.intent} · optimise ${d.priority} → ${R.models[d.model]}`

  function spawn() {
    const p = particles.find((x) => !x.d)
    if (!p) return
    p.d = sim.next(Math.random)
    p.phase = 'in'
    p.t = 0
  }

  function land(d: Decision) {
    counts[d.model].textContent = String(sim.counts[d.model])
    const m = sim.metrics
    if (metricEls.cost) metricEls.cost.textContent = m.cost
    if (metricEls.latency) metricEls.latency.textContent = m.latency
    if (metricEls.quality) metricEls.quality.textContent = m.quality
    for (const k of ['cost', 'latency', 'quality'] as const) {
      panel.querySelector(`[data-spark="${k}"]`)?.setAttribute('points', sparkPoints(sim.hist[k]))
    }
    hlLvl[d.model] = 1
  }

  function step(dt: number, advance = true) {
    spawnClock += advance ? dt : 0
    if (spawnClock >= SPAWN) {
      spawnClock = 0
      spawn()
    }

    const inT = inPaths.map(() => 0)
    const outT = outGroups.map(() => 0)
    const probeT = probes.map(() => 0)
    let scoring = false

    for (const p of particles) {
      if (!p.d || !advance) continue
      p.t += dt
      if (p.t >= DUR[p.phase]) {
        p.t -= DUR[p.phase]
        if (p.phase === 'in') {
          p.phase = 'score'
          if (decisionEl) decisionEl.textContent = decisionText(p.d)
        } else if (p.phase === 'score') p.phase = 'out'
        else {
          land(p.d)
          p.d = null
          p.el.setAttribute('opacity', '0')
          continue
        }
      }
      const k = Math.min(1, p.t / DUR[p.phase])
      if (p.phase === 'in') inT[p.d.src] = Math.max(inT[p.d.src], 0.9)
      if (p.phase === 'score') {
        scoring = true
        const pulse = Math.sin(k * Math.PI)
        probes.forEach((_, i) => (probeT[i] = Math.max(probeT[i], pulse * (i === p.d!.model ? 0.85 : 0.35))))
      }
      if (p.phase === 'out') outT[p.d.model] = 1

      let pt
      if (p.phase === 'in') pt = pointAt(inCurve(p.d.src), ease(k))
      else if (p.phase === 'score') pt = { x: GEO.router.x, y: GEO.router.y }
      else pt = pointAt(outCurve(p.d.model), ease(k))
      p.el.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`)
      p.el.setAttribute('opacity', p.phase === 'score' ? '0' : '1')
    }

    if (hover >= 0) outT[hover] = Math.max(outT[hover], 0.85)
    else if (!advance) {
      // reduced motion: keep the static route from the server-rendered frame
      outT[restModel] = 1
      inT[restSrc] = 0.9
    }

    const kf = Math.min(1, dt * 7)
    const ks = Math.min(1, dt * 2.2)
    inPaths.forEach((el, i) => {
      inLvl[i] = approach(inLvl[i], inT[i], kf)
      el.setAttribute('opacity', inLvl[i].toFixed(3))
    })
    outGroups.forEach((el, i) => {
      outLvl[i] = approach(outLvl[i], outT[i], outT[i] > outLvl[i] ? kf : ks)
      el.setAttribute('opacity', outLvl[i].toFixed(3))
      baseOut[i].setAttribute('opacity', hover >= 0 && hover !== i ? '0.35' : '1')
    })
    probes.forEach((el, i) => {
      probeLvl[i] = approach(probeLvl[i], probeT[i], kf)
      el.setAttribute('opacity', probeLvl[i].toFixed(3))
    })
    modelHl.forEach((el, i) => {
      const target = hover === i || (hover < 0 && !advance && i === restModel) ? 1 : 0
      hlLvl[i] = hlLvl[i] > target ? approach(hlLvl[i], target, ks * 0.8) : approach(hlLvl[i], target, kf)
      el.setAttribute('opacity', (hlLvl[i] * 0.6).toFixed(3))
      modelDot[i].setAttribute('fill', hlLvl[i] > 0.25 ? '#2dd4bf' : 'rgb(255 255 255 / 0.3)')
      nodes[i].setAttribute('opacity', hover >= 0 && hover !== i ? '0.55' : '1')
    })
    routerLvl = approach(routerLvl, scoring ? 1 : 0.35, kf)
    rGlow.setAttribute('opacity', (0.3 + routerLvl * 0.5).toFixed(3))
    rEdge.setAttribute('opacity', (routerLvl * 0.8).toFixed(3))
    ringAngle = (ringAngle + dt * (scoring ? 220 : 40)) % 360
    ring.style.transform = `rotate(${ringAngle.toFixed(1)}deg)`
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    step(dt)
    raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (raf || reduced || !inView || document.hidden) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  // Hover a model: highlight its path
  const enter = (i: number) => () => {
    hover = i
    if (reduced) step(1, false)
  }
  const leave = () => {
    hover = -1
    if (reduced) step(1, false)
  }
  const unbind = nodes.map((n, i) => {
    const e = enter(i)
    n.addEventListener('pointerenter', e)
    n.addEventListener('pointerleave', leave)
    return () => {
      n.removeEventListener('pointerenter', e)
      n.removeEventListener('pointerleave', leave)
    }
  })

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (inView) start()
    else stop()
  })
  io.observe(svg)
  const onVis = () => (document.hidden ? stop() : start())
  document.addEventListener('visibilitychange', onVis)
  const onReduce = () => {
    reduced = reduceQuery.matches
    if (reduced) stop()
    else start()
  }
  reduceQuery.addEventListener('change', onReduce)

  start()

  return () => {
    stop()
    io.disconnect()
    unbind.forEach((u) => u())
    document.removeEventListener('visibilitychange', onVis)
    reduceQuery.removeEventListener('change', onReduce)
  }
}
