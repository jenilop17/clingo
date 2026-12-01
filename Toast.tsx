import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { CheckCircle } from './icons'
import { EASE } from './motion'

/** Bottom center pill. Pass a message to show it; it calls onClose after 4s. */
export function Toast({ message, onClose }: { message: string | null; onClose: () => void }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [message, onClose])

  return (
    // The live region stays mounted so screen readers announce the new text.
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex items-center gap-2 rounded-xl border border-line bg-high px-4 py-2 body-5 text-fg"
          >
            <CheckCircle size={20} className="shrink-0 text-accent" aria-hidden />
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
