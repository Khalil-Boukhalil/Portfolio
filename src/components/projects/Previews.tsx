/**
 * Mini animated previews for the project bento cards. Pure CSS animations on
 * transform/opacity (compositor only); paused while offscreen via `data-run`
 * on the card (see useInView) and disabled under reduced motion.
 * They illustrate how each system works; they show no data.
 */

const line = (w: string, o = 0.14) => (
  <span className="block h-[3px] rounded-full bg-white" style={{ width: w, opacity: o }} />
)

/** DocuRAG: retrieval scans the documents, the answer arrives with citations. */
export function DocuRagPreview() {
  return (
    <div className="grid h-full grid-cols-[1fr_auto_1.1fr] items-center gap-3 px-5 py-4 sm:px-6" aria-hidden="true">
      <div className="relative space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-1.5 rounded-md border border-line bg-white/[0.02] px-2 py-1.5">
            <span className="flex items-center gap-1.5 font-mono text-[9px] text-subtle">
              <span className="text-accent/80">{['pdf', 'docx', 'xlsx'][i]}</span>
              {line('40%', 0.12)}
            </span>
            {line(['85%', '70%', '78%'][i])}
          </div>
        ))}
        {/* retrieval scan */}
        <span className="pv-scan pointer-events-none absolute inset-x-0 top-0 h-[calc((100%-1rem)/3)] rounded-md border border-accent/50 bg-accent/[0.07]" />
      </div>
      <div className="flex flex-col items-center gap-1 font-mono text-[9px] text-subtle">
        <span>FAISS</span>
        <span className="text-accent">+</span>
        <span>BM25</span>
        <span className="mt-1 text-accent">→</span>
      </div>
      <div className="rounded-lg border border-line bg-[#0e0f11] p-3">
        <p className="font-mono text-[9px] text-subtle">answer</p>
        <div className="mt-2 space-y-1.5">
          {line('92%', 0.22)}
          {line('80%', 0.18)}
          {line('64%', 0.16)}
        </div>
        <div className="mt-3 flex gap-1">
          {['[1]', '[3]'].map((c, i) => (
            <span
              key={c}
              className="pv-cite rounded-[4px] border border-accent/40 bg-accent/10 px-1 font-mono text-[9px] text-accent"
              style={{ animationDelay: `${i * 0.25}s` }}
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Multi-agent: work moves agent to agent, then waits for a human. */
export function MultiAgentPreview() {
  const steps = ['extract', 'draft', 'review']
  return (
    <div className="flex h-full flex-col justify-center gap-5 px-5 py-5 sm:px-6" aria-hidden="true">
      <div className="relative">
        <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-line-strong" />
        {/* travelling work item (passes behind the agents) */}
        <div className="pv-travel pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2">
          <span className="block h-2 w-2 -translate-x-1 rounded-full bg-[#ccfbf1] shadow-[0_0_0_3px_rgb(45_212_191/0.25)]" />
        </div>
        <div className="relative flex items-center justify-between">
          {steps.map((s, i) => (
            <span
              key={s}
              className="relative rounded-full border border-line-strong bg-[#0e0f11] px-2.5 py-1.5 font-mono text-[10px] text-muted"
            >
              <span
                className="pv-agent absolute inset-0 rounded-full border border-accent bg-accent/10"
                style={{ animationDelay: `${i * 0.9}s` }}
              />
              <span className="relative">{s}</span>
            </span>
          ))}
          <span className="relative grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-[#0e0f11] text-[12px]">
            <span className="pv-human absolute inset-0 rounded-full border border-accent bg-accent/15" />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" strokeWidth="2" className="relative">
              <path d="m5 12 5 5 9-10" />
            </svg>
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between font-mono text-[9.5px] text-subtle">
        <span>3 LLM agents</span>
        <span className="text-accent/90">human approval</span>
      </div>
    </div>
  )
}

/** Tyrvon Atlas: task progress rolls up through the dependency graph. */
export function AtlasPreview() {
  const tasks = [0.9, 0.55, 0.35]
  return (
    <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-5 sm:px-6" aria-hidden="true">
      <div className="space-y-2">
        {tasks.map((v, i) => (
          <div key={i} className="rounded-md border border-line bg-white/[0.02] px-2.5 py-1.5">
            <span className="block font-mono text-[9px] text-subtle">task.{i + 1}</span>
            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <span
                className="pv-bar block h-full origin-left rounded-full bg-accent/70"
                style={{ ['--to' as string]: v, animationDelay: `${i * 0.2}s` }}
              />
            </span>
          </div>
        ))}
      </div>
      <svg width="40" height="120" viewBox="0 0 40 120" className="text-line-strong">
        {[22, 60, 98].map((y) => (
          <path key={y} d={`M0 ${y} C 22 ${y}, 18 60, 40 60`} fill="none" stroke="currentColor" />
        ))}
      </svg>
      <div className="rounded-lg border border-accent/30 bg-accent/[0.04] p-3">
        <p className="font-mono text-[9px] text-accent">milestone</p>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <span
            className="pv-bar block h-full origin-left rounded-full bg-accent"
            style={{ ['--to' as string]: (tasks.reduce((a, b) => a + b) / tasks.length).toFixed(2), animationDelay: '0.5s' }}
          />
        </span>
        <p className="mt-2 font-mono text-[9px] text-subtle">rolls up automatically</p>
      </div>
    </div>
  )
}
