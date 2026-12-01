import { AnimatePresence, motion } from 'motion/react'
import { FileText, Handshake, MagnifyingGlass, ChatsCircle, Rocket, Target, type Icon } from './icons'
import { EASE, Reveal, stagger } from './motion'
import { container } from './ui'
import { RoleToggle, type Role } from './RoleToggle'

const steps: Record<Role, { icon: Icon; title: string; body: string }[]> = {
  founder: [
    { icon: FileText, title: 'Build your profile', body: 'Add your team, traction and funding goal. A complete profile takes about ten minutes.' },
    { icon: Target, title: 'Get matched', body: 'Your listing shows up for investors who back your sector, stage and region.' },
    { icon: Handshake, title: 'Close the round', body: 'Reply to interested investors, share your deck and track commitments in one place.' },
  ],
  investor: [
    { icon: MagnifyingGlass, title: 'Set your thesis', body: 'Pick sectors, stages and regions once. Every new listing is checked against them.' },
    { icon: ChatsCircle, title: 'Read the numbers', body: 'Open a profile to see traction, team and how much of the round is already committed.' },
    { icon: Rocket, title: 'Back a founder', body: 'Message the team directly, ask for the deck and commit once the terms feel right.' },
  ],
}

export function HowItWorks({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  return (
    <section id="how" className="scroll-mt-24 py-16 sm:py-24">
      <div className={`${container} flex flex-col gap-12`}>
        <Reveal className="flex flex-col items-start gap-6">
          <h2 className="heading-2 max-w-[680px]">Three steps from first look to first check</h2>
          <RoleToggle role={role} onChange={setRole} id="how" />
        </Reveal>
        <AnimatePresence mode="wait" initial={false}>
          <motion.ol
            key={role}
            className="grid gap-4 md:grid-cols-3"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {steps[role].map((s, i) => (
              <motion.li
                key={s.title}
                className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6"
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.7, ease: EASE, delay: stagger(i, 3) }}
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-8 place-items-center rounded-md bg-accent caption-3 text-on-accent">{i + 1}</span>
                  <s.icon size={24} className="text-muted" aria-hidden />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="heading-6">{s.title}</h3>
                  <p className="body-6 text-muted">{s.body}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </div>
    </section>
  )
}
