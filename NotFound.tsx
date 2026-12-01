import { motion } from 'motion/react'
import { useEffect } from 'react'
import { ButtonLink } from './ui'
import { EASE } from './motion'

const drift = (x: number) => ({ animate: { x: [0, x, 0] }, transition: { duration: 4.5, ease: EASE } })

export default function NotFound() {
  useEffect(() => { document.title = 'Page not found | Tandem' }, [])
  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-6xl flex-col items-center justify-center px-4 pb-24 pt-24 text-center sm:px-6">
      <svg width="96" height="64" viewBox="0 0 48 32" aria-hidden className="mb-6 overflow-visible">
        <motion.circle cx="18" cy="16" r="12" fill="none" className="stroke-accent" strokeWidth="2.5" {...drift(-10)} />
        <motion.circle cx="30" cy="16" r="12" fill="none" className="stroke-fg" strokeWidth="2.5" {...drift(10)} />
      </svg>
      <h1 className="heading-1 text-hero">404</h1>
      <p className="mt-4 title-1">This page isn't in the deal flow.</p>
      <p className="mt-2 max-w-md body-3 text-muted">The link may be old, or the page may have moved. Head back to the start or browse startups raising now.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <ButtonLink to="/">Home</ButtonLink>
        <ButtonLink to="/explore" variant="secondary">Explore startups</ButtonLink>
      </div>
    </section>
  )
}
