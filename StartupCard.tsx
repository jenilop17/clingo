import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { EASE } from './motion'
import { Chip, Monogram, money } from './ui'
import type { Startup } from './startups'

/** Funding progress bar: accent fill grows via scaleX from the left when in view. */
export function FundingBar({ committed, seeking, large = false }: { committed: number; seeking: number; large?: boolean }) {
  const pct = Math.min(committed / seeking, 1)
  return (
    <div
      role="progressbar"
      aria-label="Funding progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct * 100)}
      className={`w-full overflow-hidden rounded-full bg-high ${large ? 'h-3' : 'h-2'}`}
    >
      <motion.div
        className="h-full origin-left rounded-full bg-accent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: pct }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE }}
      />
    </div>
  )
}

/** Whole card links to /startup/:id. Props: `startup: Startup`. */
export function StartupCard({ startup: s }: { startup: Startup }) {
  return (
    <Link
      to={`/startup/${s.id}`}
      className="flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-6 transition-[transform,border-color] duration-300 ease-brand hover:-translate-y-1 hover:border-muted active:scale-[0.98]"
    >
      <div className="flex items-center gap-3">
        <Monogram name={s.name} />
        <div className="min-w-0">
          <h3 className="title-2 truncate text-fg">{s.name}</h3>
          <p className="caption-5 text-subtle">{s.stage} · {s.city}</p>
        </div>
      </div>
      <div><Chip>{s.sector}</Chip></div>
      <p className="body-6 text-muted">{s.tagline}</p>
      <div className="mt-auto flex flex-col gap-2 pt-2">
        <FundingBar committed={s.committed} seeking={s.seeking} />
        <p className="caption-4 text-muted">
          <span className="text-fg">{money(s.committed)}</span> of {money(s.seeking)}
        </p>
      </div>
    </Link>
  )
}
