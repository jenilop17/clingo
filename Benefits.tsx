import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { CheckCircle } from './icons'
import { EASE, Reveal, stagger } from './motion'
import { Chip, container } from './ui'
import { FundBar } from './FundBar'

const tiles: { span: string; title: string; body: string; viz: ReactNode }[] = [
  {
    span: 'md:col-span-4',
    title: 'See only the deals that fit',
    body: 'Filter by sector, stage and region and skip the listings outside your thesis.',
    viz: (
      <div className="flex flex-wrap gap-2">
        <Chip active>FinTech</Chip><Chip active>Seed</Chip><Chip active>Europe</Chip>
        <Chip>HealthTech</Chip><Chip>Series A</Chip><Chip>Asia</Chip><Chip>Pre-seed</Chip>
      </div>
    ),
  },
  {
    span: 'md:col-span-2',
    title: 'Talk without a warm intro',
    body: 'Message the team straight from their profile.',
    viz: (
      <div className="flex flex-col gap-2 caption-2">
        <p className="self-start rounded-lg bg-high px-3 py-2">Can we see your churn by cohort?</p>
        <p className="self-end rounded-lg bg-raised px-3 py-2">Sent. Want a call Thursday?</p>
      </div>
    ),
  },
  {
    span: 'md:col-span-2',
    title: 'Know where a round stands',
    body: 'Committed amounts update as investors say yes.',
    viz: (
      <div className="flex flex-col gap-2">
        <FundBar pct={68} />
        <p className="caption-4 text-muted">$2.1M of $3.1M committed</p>
      </div>
    ),
  },
  {
    span: 'md:col-span-2',
    title: 'Trust what you read',
    body: 'Every profile lists team, traction and stage in the same format.',
    viz: (
      <ul className="flex flex-col gap-2 caption-2 text-muted">
        {['Team listed', 'Traction listed', 'Stage confirmed'].map((t) => (
          <li key={t} className="flex items-center gap-2"><CheckCircle size={16} className="text-muted" aria-hidden />{t}</li>
        ))}
      </ul>
    ),
  },
  {
    span: 'md:col-span-2',
    title: 'Get an answer in days',
    body: 'Replies in the demo arrive in a median of 36 hours.',
    viz: <p className="heading-3">36 hrs</p>,
  },
]

export function Benefits() {
  return (
    <section className="py-16 sm:py-24">
      <div className={`${container} flex flex-col gap-12`}>
        <Reveal><h2 className="heading-2 max-w-[680px]">Less searching, more conversations that matter</h2></Reveal>
        <div className="grid gap-4 md:grid-cols-6">
          {tiles.map((t, i) => (
            <motion.article
              key={t.title}
              className={`flex flex-col justify-between gap-8 rounded-2xl border border-line bg-surface p-6 ${t.span}`}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.5, ease: EASE, delay: stagger(i, tiles.length) }}
            >
              <div className="flex flex-col gap-2">
                <h3 className="heading-6">{t.title}</h3>
                <p className="body-6 text-muted">{t.body}</p>
              </div>
              {t.viz}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
