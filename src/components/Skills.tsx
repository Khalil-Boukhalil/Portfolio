import { skills } from '../data/content'
import { Reveal } from './Reveal'
import { Section } from './ui'

export function Skills() {
  return (
    <Section id="skills">
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
        {skills.map((g, i) => (
          <Reveal key={g.group} delay={(i % 2) * 80} className="h-full">
            <div className="h-full bg-bg p-6 sm:p-7">
              <p className="label">
                <span className="text-accent">S</span>/{String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-base font-medium tracking-[-0.01em]">{g.group}</h3>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <li key={s} className="chip transition-colors hover:border-line-strong hover:text-fg">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
