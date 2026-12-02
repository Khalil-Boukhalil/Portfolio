import { skills } from '../data/content'
import { useInView } from '../hooks/useInView'
import { Reveal } from './Reveal'
import { SectionHead, Shell } from './ui'

/**
 * Skills as an architecture stack: business & governance on top, engineering
 * at the base. A signal runs up the rail through every layer.
 */
export function Skills() {
  const [ref, inView] = useInView<HTMLDivElement>()
  const n = skills.length

  return (
    <Shell id="skills">
      <SectionHead id="skills" />

      <div ref={ref} data-run={inView} className="relative mt-14">
        {/* rail */}
        <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-[1.4rem] top-6 z-10 hidden w-px overflow-hidden bg-white/[0.12] sm:block">
          <span className="pv-rise absolute inset-0">
            <span className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-transparent via-accent to-transparent" />
          </span>
        </div>

        <ol className="space-y-3">
          {skills.map((g, i) => {
            const level = n - i
            const top = i === 0
            return (
              <li key={g.group}>
                <Reveal delay={i * 40}>
                  <div
                    className={`glass spotlight group relative grid gap-5 rounded-2xl p-5 transition-colors duration-300 hover:border-line-strong sm:grid-cols-[minmax(0,17rem)_1fr] sm:items-center sm:gap-8 sm:p-6 sm:pl-16 ${
                      top ? 'border-accent/25 bg-accent/[0.025]' : ''
                    }`}
                  >
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.12em] text-subtle">
                        <span className={top ? 'text-accent' : 'text-muted'}>L{level}</span>
                        <span className="mx-2 text-line-strong">/</span>
                        {g.items.length} skills
                      </p>
                      <h3 className="mt-2 text-[1.2rem] font-medium leading-snug tracking-[-0.02em]">{g.group}</h3>
                    </div>
                    <ul className="flex flex-wrap gap-1.5" aria-label={g.group}>
                      {g.items.map((s) => (
                        <li
                          key={s}
                          className="rounded-lg border border-line bg-white/[0.025] px-2.5 py-1.5 text-[13.5px] text-fg/85 transition-colors duration-300 group-hover:border-line-strong"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </Shell>
  )
}
