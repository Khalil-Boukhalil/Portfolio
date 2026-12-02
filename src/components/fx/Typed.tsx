import { useEffect, useState } from 'react'

/**
 * Types and deletes each word in turn. The first word is rendered on the
 * server, so there is no layout shift; screen readers get the full list.
 */
export function Typed({ words, className = '' }: { words: string[]; className?: string }) {
  const [text, setText] = useState(words[0])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    let pos = words[0].length
    let deleting = false
    let t: number
    const tick = () => {
      const word = words[i]
      if (!deleting) {
        if (pos < word.length) {
          pos++
          setText(word.slice(0, pos))
          t = window.setTimeout(tick, 55 + Math.random() * 45)
        } else {
          deleting = true
          t = window.setTimeout(tick, 1900)
        }
      } else if (pos > 0) {
        pos--
        setText(word.slice(0, pos))
        t = window.setTimeout(tick, 28)
      } else {
        deleting = false
        i = (i + 1) % words.length
        t = window.setTimeout(tick, 260)
      }
    }
    t = window.setTimeout(tick, 2200)
    return () => clearTimeout(t)
  }, [words])

  return (
    <span className={className}>
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true">
        {text}
        <span className="ml-0.5 inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em] animate-caret bg-accent/90" />
      </span>
    </span>
  )
}
