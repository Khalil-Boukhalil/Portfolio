import { about } from '../data/content'
import { Reveal } from './Reveal'
import { Section } from './ui'

export function About() {
  return (
    <Section id="about">
      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-14">
        <Reveal className="space-y-5 text-[1.0625rem] leading-relaxed text-pretty text-muted">
          {about.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? 'text-fg' : undefined}>
              {p}
            </p>
          ))}
        </Reveal>
        <Reveal delay={100}>
          <dl className="ticks border border-line">
            {about.facts.map((f, i) => (
              <div
                key={f.label}
                className={`grid grid-cols-[6.5rem_1fr] gap-4 px-5 py-3.5 ${i > 0 ? 'border-t border-line' : ''}`}
              >
                <dt className="label pt-0.5">{f.label}</dt>
                <dd className="text-sm text-fg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  )
}
