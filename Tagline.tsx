import { cubicBezier, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { EASE } from './motion'
import { container } from './ui'

const text = 'Founders get a fair hearing. Investors get a clean pipeline. Everyone gets a faster answer.'
const words = text.split(' ')
const ease = cubicBezier(...EASE)

function Word({ w, i, progress }: { w: string; i: number; progress: MotionValue<number> }) {
  // Each word owns a slice of the scroll range, so words light up one by one.
  const start = (i / words.length) * 0.85
  const opacity = useTransform(progress, [start, start + 0.15], [0.3, 1], { ease })
  return <motion.span style={{ opacity }}>{w} </motion.span>
}

export function Tagline() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  return (
    <section className="py-24 sm:py-24">
      <div className={container}>
        <p ref={ref} className="heading-3 max-w-[680px]">
          {reduce ? text : words.map((w, i) => <Word key={i} w={w} i={i} progress={scrollYProgress} />)}
        </p>
      </div>
    </section>
  )
}
