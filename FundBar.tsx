import { motion } from 'motion/react'
import { EASE } from './motion'

/** Funding progress. Fills with transform scaleX (never width) when it enters view. */
export function FundBar({ pct, delay = 0 }: { pct: number; delay?: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-high" role="img" aria-label={`${pct}% of goal committed`}>
      <motion.div
        className="h-full origin-left rounded-full bg-accent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: pct / 100 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE, delay }}
      />
    </div>
  )
}

export const pctOf = (committed: number, seeking: number) => Math.round((committed / seeking) * 100)
