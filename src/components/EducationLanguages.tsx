import { education, languages } from '../data/content'
import { Reveal } from './Reveal'
import { SectionHead, Shell, Tag } from './ui'

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

/** "B2 · Professional" → 4 of 6; "Native" → all 6. */
function cefr(level: string) {
  if (/native/i.test(level)) return { filled: CEFR.length, code: 'Native' }
  const code = CEFR.find((c) => new RegExp(`\\b${c}\\b`).test(level))
  return { filled: code ? CEFR.indexOf(code) + 1 : 0, code: code ?? level }
}

export function EducationLanguages() {
  return (
    <Shell id="education">
      <SectionHead id="education" />

      <div className="mt-14 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* education */}
        <ol className="grid gap-4">
          {education.map((e, i) => (
            <li key={e.school}>
              <Reveal delay={i * 40} className="h-full">
                <div
                  className={`glass spotlight flex h-full flex-col justify-between gap-6 rounded-2xl p-6 sm:p-7 ${
                    e.current ? 'border-accent/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-mono text-[12px] text-subtle">{e.period}</p>
                    {e.current && <Tag accent>Now</Tag>}
                  </div>
                  <div>
                    <h3 className="text-[1.35rem] font-medium leading-snug tracking-[-0.025em] text-balance">{e.degree}</h3>
                    <p className="mt-1.5 text-[15px] text-muted">{e.school}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        {/* languages */}
        <Reveal delay={60} className="h-full">
          <div id="languages" className="glass spotlight flex h-full flex-col rounded-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-3.5">
              <h3 className="font-mono text-[11.5px] text-muted">
                <span className="text-accent">●</span> languages
              </h3>
              <p className="font-mono text-[10.5px] text-subtle">CEFR</p>
            </div>
            <ul className="flex flex-1 flex-col justify-around divide-y divide-line">
              {languages.map((l) => {
                const { filled } = cefr(l.level)
                return (
                  <li key={l.name} className="px-6 py-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="text-[1.15rem] font-medium tracking-[-0.02em]">{l.name}</p>
                      <p className="font-mono text-[12px] text-muted">{l.level}</p>
                    </div>
                    <div className="mt-3 grid grid-cols-6 gap-1" aria-hidden="true">
                      {CEFR.map((c, i) => (
                        <span key={c}>
                          <span className={`block h-1.5 rounded-full ${i < filled ? 'bg-accent/80' : 'bg-white/[0.07]'}`} />
                          <span className={`mt-1.5 block font-mono text-[9.5px] ${i < filled ? 'text-fg/80' : 'text-subtle'}`}>
                            {c}
                          </span>
                        </span>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </Shell>
  )
}
