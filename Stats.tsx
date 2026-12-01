import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { EASE, Reveal, stagger } from './motion'
import { container } from './ui'

const stats = [
  { to: 48.6, decimals: 1, prefix: '$', suffix: 'M', label: 'committed in demo rounds' },
  { to: 1284, decimals: 0, prefix: '', suffix: '', label: 'sample startup listings' },
  { to: 7419, decimals: 0, prefix: '', suffix: '', label: 'introductions made' },
  { to: 36, decimals: 0, prefix: '', suffix: ' hrs', label: 'median time to first reply' },
]

function CountUp({ to, decimals, prefix, suffix }: Omit<(typeof stats)[number], 'label'>) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const fmt = (n: number) => `${prefix}${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
  const [text, setText] = useState(fmt(reduce ? to : 0))
  useEffect(() => {
    if (reduce) return setText(fmt(to))
    if (!inView) return
    const c = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: (v) => setText(fmt(v)) })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce])
  return <span ref={ref} className="tabular-nums">{text}</span>
}

export function Stats() {
  return (
    <section id="stats" aria-label="Demo marketplace numbers" className="py-16">
      <div className={container}>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={stagger(i, stats.length)}>
              <div className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4 sm:p-6">
                <dd className="heading-3 order-1"><CountUp {...s} /></dd>
                <dt className="caption-2 text-muted">{s.label}</dt>
              </div>
            </Reveal>
          ))}
        </dl>
        <p className="mt-4 caption-5 text-subtle">Sample data for demonstration only.</p>
      </div>
    </section>
  )
}
