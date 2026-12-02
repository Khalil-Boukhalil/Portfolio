import { education, languages } from '../data/content'
import { Reveal } from './Reveal'
import { Section } from './ui'

export function Education() {
  return (
    <Section id="education">
      <ol className="border-t border-line">
        {education.map((e) => (
          <li key={e.school} className="border-b border-line">
            <Reveal className="grid gap-2 py-6 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8">
              <div>
                <h3 className="text-lg font-medium tracking-[-0.015em]">{e.degree}</h3>
                <p className="mt-1 text-muted">{e.school}</p>
              </div>
              <p className="flex items-center gap-3 font-mono text-[12px] text-subtle">
                {e.current && (
                  <span className="rounded-[3px] border border-accent/40 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-accent">
                    Current
                  </span>
                )}
                {e.period}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function Languages() {
  return (
    <Section id="languages">
      <ul className="grid gap-px border border-line bg-line sm:grid-cols-3">
        {languages.map((l, i) => (
          <li key={l.name} className="bg-bg">
            <Reveal delay={i * 70} className="flex items-baseline justify-between gap-4 p-6 sm:block">
              <p className="text-lg font-medium tracking-[-0.015em]">{l.name}</p>
              <p className="font-mono text-[12px] text-subtle sm:mt-2">{l.level}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
