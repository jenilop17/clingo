import { ArrowRight } from './icons'
import { Reveal } from './motion'
import { ButtonLink, container } from './ui'
import { cta, type Role } from './RoleToggle'

export function FinalCta({ role }: { role: Role }) {
  return (
    <section className="pb-24 pt-8 sm:pb-24">
      <div className={container}>
        <Reveal>
          <div className="flex flex-col items-center gap-8 rounded-2xl border border-line bg-surface px-6 py-16 text-center sm:px-16">
            <h2 className="heading-2 max-w-[680px]">Your next conversation is one profile away</h2>
            <p className="body-3 max-w-[680px] text-muted">Explore the demo marketplace with sample data. No card, no commitment.</p>
            <ButtonLink to={cta[role].to} className="button-lg py-3 px-4">
              {cta[role].label}
              <ArrowRight size={20} />
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
