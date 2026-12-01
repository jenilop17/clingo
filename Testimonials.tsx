import { Reveal, stagger } from './motion'
import { container } from './ui'

const quotes = [
  { name: 'Priya Raman', role: 'CEO, Northstar Health', quote: 'We had three investor conversations booked within a week of publishing our profile. The traction block did the explaining for us.' },
  { name: 'Magnus Eriksen', role: 'Angel investor, Oslo', quote: 'I stopped scrolling decks and started reading numbers. Seeing the committed amount next to the goal saves me a first call.' },
  { name: 'Adaeze Nwosu', role: 'Partner, Kestrel Seed Fund', quote: 'Filtering by stage and region cut my weekly sourcing list from sixty names to eleven worth a reply.' },
]

export function Testimonials() {
  return (
    <section className="py-16 sm:py-24">
      <div className={`${container} flex flex-col gap-12`}>
        <Reveal className="flex flex-col gap-2">
          <h2 className="heading-2 max-w-[680px]">People on both sides get a straight answer</h2>
          <p className="caption-2 text-subtle">Sample testimonials from fictional users.</p>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {quotes.map((q, i) => (
            <Reveal key={q.name} delay={stagger(i, quotes.length)} className="h-full">
              <figure className="flex h-full flex-col justify-between gap-8 rounded-2xl border border-line bg-surface p-6">
                <blockquote className="body-3">“{q.quote}”</blockquote>
                <figcaption className="flex items-center gap-3">
                  <span aria-hidden className="grid size-10 place-items-center rounded-full bg-high caption-3">
                    {q.name.split(' ').map((w) => w[0]).join('')}
                  </span>
                  <span className="flex flex-col">
                    <span className="title-4">{q.name}</span>
                    <span className="caption-5 text-subtle">{q.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
