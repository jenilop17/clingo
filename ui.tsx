import { Link } from 'react-router-dom'
import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg py-2 px-4 button-md transition-[background-color,color,transform] duration-200 ease-brand active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none'
const variants: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] hover:bg-accent-hover',
  secondary: 'bg-raised text-fg border border-line hover:bg-high',
  ghost: 'text-muted hover:text-fg',
}

export const buttonClass = (v: Variant = 'primary', extra = '') => `${base} ${variants[v]} ${extra}`

export function Button({ variant = 'primary', className = '', ...p }: ComponentProps<'button'> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...p} />
}

export function ButtonLink({ variant = 'primary', className = '', ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...p} />
}

/** Small pill label. `active` uses the accent fill. */
export function Chip({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 caption-4 ${active ? 'bg-accent text-on-accent' : 'bg-raised text-muted'}`}>
      {children}
    </span>
  )
}

/** Generated logo tile: two letters on a surface. No stock imagery. */
export function Monogram({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const letters = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const s = { sm: 'size-8 caption-3 rounded-lg', md: 'size-12 title-3 rounded-xl', lg: 'size-16 heading-6 rounded-2xl' }[size]
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center border border-line bg-raised text-fg ${s}`}>
      {letters}
    </span>
  )
}

export function Logo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2 title-3 text-fg" aria-label="Tandem home">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
        <circle cx="9" cy="12" r="6" fill="none" className="stroke-accent" strokeWidth="2.5" />
        <circle cx="15" cy="12" r="6" fill="none" className="stroke-fg" strokeWidth="2.5" />
      </svg>
      Tandem
    </Link>
  )
}

export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6'

/** Formats USD like $750K or $3.5M. */
export const money = (n: number) =>
  n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(1)}M` : `$${Math.round(n / 1000)}K`
