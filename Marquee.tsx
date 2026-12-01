import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pause, Play } from './icons'
import { Reveal } from './motion'
import { Button, Monogram, container, money } from './ui'
import { startups } from './startups'
import { FundBar, pctOf } from './FundBar'

const mask = 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)'

export function Marquee() {
  const [paused, setPaused] = useState(false)
  return (
    <section className="py-16 sm:py-24">
      <div className={`${container} flex flex-col gap-8`}>
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="heading-4">Startups on the marketplace</h2>
            <p className="caption-2 text-muted">Sample data. These startups are fictional.</p>
          </div>
          <Button variant="secondary" onClick={() => setPaused((p) => !p)}>
            {paused ? <Play size={20} /> : <Pause size={20} />}
            {paused ? 'Play' : 'Pause'}
          </Button>
        </Reveal>
      </div>
      <div className="mt-8 overflow-x-auto motion-safe:overflow-hidden" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div className="marquee-track flex" data-paused={paused}>
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex gap-4 pr-4" aria-hidden={copy === 1 || undefined}>
              {startups.map((s) => {
                const pct = pctOf(s.committed, s.seeking)
                return (
                  <li key={s.id} className="w-72 shrink-0">
                    <Link
                      to={`/startup/${s.id}`}
                      tabIndex={copy === 1 ? -1 : undefined}
                      className="flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 ease-brand hover:bg-raised active:scale-[0.98]"
                    >
                      <span className="flex items-center gap-3">
                        <Monogram name={s.name} size="sm" />
                        <span className="flex min-w-0 flex-col">
                          <span className="title-4 truncate">{s.name}</span>
                          <span className="caption-5 text-subtle">{s.sector} · {s.city}</span>
                        </span>
                      </span>
                      <span className="caption-2 text-muted line-clamp-2">{s.tagline}</span>
                      <span className="mt-auto flex flex-col gap-2">
                        <FundBar pct={pct} />
                        <span className="flex justify-between caption-4 text-muted">
                          <span>{money(s.committed)} committed</span>
                          <span>{s.stage}</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
