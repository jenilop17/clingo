import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { EASE, stagger } from './motion'
import { ButtonLink, Logo } from './ui'

const links = [
  { to: '/explore', label: 'Explore startups' },
  { to: '/#how', label: 'How it works' },
  { to: '/#faq', label: 'FAQ' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => setOpen(false), [pathname, hash])

  // NavLink ignores the hash, so "/#how" would match every visit to "/". Compare path + hash ourselves.
  const isCurrent = (to: string) => {
    const [path, h] = to.split('#')
    return h ? pathname === path && hash === `#${h}` : pathname.startsWith(path)
  }
  const linkClass = (to: string) =>
    `rounded-lg px-3 py-2 title-4 transition-colors duration-300 ease-brand ${isCurrent(to) ? 'text-fg bg-raised' : 'text-muted hover:text-fg'}`

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav aria-label="Main" className="flex items-center gap-6 rounded-full border border-line bg-base/70 py-2 pl-4 pr-2 backdrop-blur-xl">
        <Logo />
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className={linkClass(l.to)} aria-current={isCurrent(l.to) ? 'page' : undefined}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <ButtonLink to="/auth" className="button-sm">Get started</ButtonLink>
        <button
          className="relative grid size-10 place-items-center rounded-lg md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {/* Two lines morph into an X with the base curve. */}
          <motion.span className="absolute h-0.5 w-5 bg-fg" animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }} transition={{ duration: 0.5, ease: EASE }} />
          <motion.span className="absolute h-0.5 w-5 bg-fg" animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }} transition={{ duration: 0.5, ease: EASE }} />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 -z-10 bg-base/95 px-6 pt-24 backdrop-blur-2xl md:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <ul className="flex flex-col gap-2">
              {[...links, { to: '/auth', label: 'Get started' }].map((l, i, arr) => (
                <motion.li key={l.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: stagger(i, arr.length) }}>
                  <NavLink to={l.to} className="block py-3 heading-4 text-fg">{l.label}</NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
