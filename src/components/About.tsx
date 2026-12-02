import { about } from '../data/content'
import { Reveal } from './Reveal'
import { SectionHead, Shell } from './ui'

export function About() {
  const [lead, ...rest] = about.paragraphs
  return (
    <Shell id="about">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-20 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div>
          <SectionHead id="about" />
          <Reveal>
            <p className="mt-10 max-w-3xl text-[1.3rem] leading-[1.5] tracking-[-0.015em] text-pretty text-fg sm:text-[1.5rem]">
              {lead}
            </p>
          </Reveal>
          {rest.map((p, i) => (
            <Reveal key={i} delay={40}>
              <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-pretty text-muted">{p}</p>
            </Reveal>
          ))}
        </div>

        {/* spec sheet */}
        <Reveal delay={60} className="lg:pt-2">
          <div className="glass spotlight overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="flex items-center gap-2 font-mono text-[11.5px] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                spec.sheet
              </p>
              <p className="font-mono text-[10.5px] text-subtle">{about.facts.length} fields</p>
            </div>
            <dl>
              {about.facts.map((f, i) => (
                <div
                  key={f.label}
                  className={`flex items-baseline gap-3 px-5 py-4 ${i > 0 ? 'border-t border-line' : ''}`}
                >
                  <dt className="label shrink-0">{f.label}</dt>
                  <span aria-hidden="true" className="h-px min-w-6 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />
                  <dd className="text-right text-[15px] text-fg">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </Shell>
  )
}
