import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Funnel, MagnifyingGlass, X } from './icons'
import { EASE } from './motion'
import { StartupCard } from './StartupCard'
import { Button, Chip, container } from './ui'
import { REGIONS, SECTORS, STAGES, startups, type Startup } from './startups'

const SORTS = [
  { id: 'committed', label: 'Most committed' },
  { id: 'closest', label: 'Closest to target' },
  { id: 'newest', label: 'Newest' },
] as const

const sortKey: Record<string, (s: Startup) => number> = {
  committed: (s) => s.committed,
  closest: (s) => s.committed / s.seeking,
  newest: (s) => s.founded,
}

const field =
  'rounded-lg border border-line bg-raised px-3 py-2 body-3 text-fg transition-colors duration-300 ease-brand hover:border-muted disabled:opacity-40'
const pill = (on: boolean) =>
  `rounded-md border px-3 py-1 caption-4 transition-colors duration-300 ease-brand active:scale-[0.98] ${
    on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-high text-muted hover:text-fg'
  }`

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const sheet = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  const q = params.get('q') ?? ''
  const sectors = params.getAll('sector')
  const stage = params.get('stage') ?? ''
  const region = params.get('region') ?? ''
  const sort = params.get('sort') ?? 'committed'
  const activeCount = sectors.length + (stage ? 1 : 0) + (region ? 1 : 0)

  const update = (fn: (p: URLSearchParams) => void) =>
    setParams((prev) => { const n = new URLSearchParams(prev); fn(n); return n }, { replace: true })
  const setOne = (k: string, v: string) => update((p) => (v ? p.set(k, v) : p.delete(k)))
  const toggleSector = (s: string) =>
    update((p) => {
      const cur = p.getAll('sector')
      p.delete('sector')
      ;(cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]).forEach((x) => p.append('sector', x))
    })
  const clear = () => setParams({}, { replace: true })

  const sectorKey = sectors.join()
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const key = sortKey[sort] ?? sortKey.committed
    return startups
      .filter(
        (s) =>
          (!term || s.name.toLowerCase().includes(term) || s.tagline.toLowerCase().includes(term)) &&
          (!sectorKey || sectorKey.split(',').includes(s.sector)) &&
          (!stage || s.stage === stage) &&
          (!region || s.region === region),
      )
      .sort((a, b) => key(b) - key(a))
  }, [q, sectorKey, stage, region, sort])

  // Same controls render in the desktop bar and the mobile sheet, so ids get a prefix.
  const controls = (id: string) => (
    <>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Sector</legend>
        {SECTORS.map((s) => (
          <button key={s} type="button" aria-pressed={sectors.includes(s)} onClick={() => toggleSector(s)} className={pill(sectors.includes(s))}>
            {s}
          </button>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <fieldset className="flex flex-wrap gap-1 rounded-xl border border-line bg-raised p-1">
          <legend className="sr-only">Stage</legend>
          {['', ...STAGES].map((s) => (
            <button
              key={s || 'all'}
              type="button"
              aria-pressed={stage === s}
              onClick={() => setOne('stage', s)}
              className={`rounded-lg px-3 py-1 caption-4 transition-colors duration-300 ease-brand active:scale-[0.98] ${stage === s ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'}`}
            >
              {s || 'All stages'}
            </button>
          ))}
        </fieldset>
        <label htmlFor={`${id}-region`} className="sr-only">Region</label>
        <select id={`${id}-region`} name="region" value={region} onChange={(e) => setOne('region', e.target.value)} className={field}>
          <option value="">All regions</option>
          {REGIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <label htmlFor={`${id}-sort`} className="sr-only">Sort by</label>
        <select id={`${id}-sort`} name="sort" value={sort} onChange={(e) => setOne('sort', e.target.value)} className={field}>
          {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>
    </>
  )

  return (
    <section className="pb-24 pt-24">
      <div className={container}>
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="heading-2 text-fg">Explore startups</h1>
          <Chip>Sample data</Chip>
        </div>
        <p className="body-3 mt-4 max-w-[680px] text-muted">Browse early companies by sector, stage and region. Every filter lives in the link, so you can share a search.</p>
      </div>

      <search className="sticky top-20 z-30 mt-8 block border-y border-line bg-base/90 backdrop-blur">
        <div className={`${container} flex flex-col gap-3 py-3`}>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <label htmlFor="q" className="sr-only">Search startups</label>
              <MagnifyingGlass size={20} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="q" name="q" type="search" value={q} onChange={(e) => setOne('q', e.target.value)}
                placeholder="Search by name or tagline" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
                className={`${field} w-full pl-10`}
              />
            </div>
            <Button variant="secondary" type="button" className="md:hidden" onClick={() => sheet.current?.showModal()}>
              <Funnel size={20} aria-hidden /> Filters{activeCount ? ` (${activeCount})` : ''}
            </Button>
          </div>
          <div className="hidden flex-col gap-3 md:flex">{controls('bar')}</div>
        </div>
      </search>

      <dialog
        ref={sheet}
        aria-label="Filters"
        onClick={(e) => e.target === sheet.current && sheet.current?.close()}
        className="sheet fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85vh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-line bg-surface p-6 text-fg backdrop:bg-deep/80 md:hidden"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="heading-6">Filters</h2>
          <button type="button" aria-label="Close filters" onClick={() => sheet.current?.close()} className="rounded-lg p-2 text-muted transition-colors duration-300 ease-brand hover:text-fg active:scale-[0.98]">
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="flex flex-col gap-4">{controls('sheet')}</div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" type="button" onClick={clear} disabled={!activeCount}>Clear filters</Button>
          <Button type="button" onClick={() => sheet.current?.close()}>Show {results.length} startups</Button>
        </div>
      </dialog>

      <div className={`${container} mt-8`}>
        <p aria-live="polite" className="caption-2 mb-4 text-muted">
          {loading ? 'Loading startups' : `${results.length} ${results.length === 1 ? 'startup' : 'startups'}`}
        </p>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-center gap-3">
                  <div className="skeleton size-12 rounded-xl" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="skeleton h-4 w-2/3 rounded-md" />
                    <div className="skeleton h-3 w-1/2 rounded-md" />
                  </div>
                </div>
                <div className="skeleton h-6 w-24 rounded-md" />
                <div className="skeleton h-10 w-full rounded-lg" />
                <div className="skeleton h-2 w-full rounded-full" />
                <div className="skeleton h-3 w-1/3 rounded-md" />
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-2xl border border-line bg-raised text-accent">
              <MagnifyingGlass size={32} aria-hidden />
            </span>
            <h2 className="heading-6">No startups match those filters</h2>
            <p className="body-6 max-w-[360px] text-muted">Try fewer sectors, a different stage, or a shorter search.</p>
            <Button type="button" onClick={clear}>Clear filters</Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {results.map((s) => (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <StartupCard startup={s} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  )
}
