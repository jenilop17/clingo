import { Reveal } from './motion'
import { container } from './ui'

const faqs = [
  ['Is Tandem a real marketplace?', 'No. This is a demo with sample data. Startups, investors and numbers are fictional, and no money moves.'],
  ['What does it cost to list a startup?', 'Listing is free in this demo. Nothing asks for a card or a bank account.'],
  ['Which stages can I find or raise at?', 'Pre-seed, Seed, Series A and Series B. Every listing shows its stage as a chip so you can filter quickly.'],
  ['How do investors check a startup?', 'Each profile lists the team, traction figures and how much of the round is committed. You judge the numbers, then ask questions directly.'],
  ['Who can see my funding goal?', 'Anyone browsing the marketplace sees the goal and the committed amount. Messages stay between you and the person you write to.'],
  ['How does an introduction work?', 'Open a profile and send a message. The other side sees who you are, what you back or build, and can reply from their inbox.'],
  ['What happens after we both say yes?', 'You agree terms off platform and the founder updates the committed amount on the listing so other investors see the round move.'],
]

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 py-16 sm:py-24">
      <div className={`${container} flex flex-col gap-12`}>
        <Reveal><h2 id="faq-heading" className="heading-2 max-w-[680px]">Questions people ask first</h2></Reveal>
        <Reveal className="faq flex max-w-[680px] flex-col">
          {faqs.map(([q, a]) => (
            <details key={q} name="faq" className="group border-b border-line first:border-t">
              <summary className="flex cursor-pointer list-none items-center gap-3 py-4 title-2 transition-colors duration-300 ease-brand hover:text-muted active:scale-[0.99] [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="relative size-4 shrink-0">
                  <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-muted" />
                  <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-muted transition-transform duration-500 ease-brand group-open:scale-y-0 motion-reduce:transition-none" />
                </span>
                {q}
              </summary>
              <p className="pb-4 pl-8 body-3 text-muted">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
