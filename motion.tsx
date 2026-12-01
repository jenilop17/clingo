import { motion } from 'motion/react'
import type { ReactNode } from 'react'

// The one curve (design.md > Motion).
export const EASE = [0.22, 1, 0.36, 1] as const

// Stagger step capped so the whole sequence stays within 400ms.
export const stagger = (i: number, count: number) => Math.min(0.06, 0.4 / Math.max(count, 1)) * i

/** Scroll reveal: rise 32px and fade in once. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}
