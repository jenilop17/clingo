import { motion } from 'motion/react'
import { EASE } from './motion'

export type Role = 'founder' | 'investor'

export const cta: Record<Role, { label: string; to: string }> = {
  founder: { label: 'Pitch your startup', to: '/auth?role=founder' },
  investor: { label: 'Browse startups', to: '/explore' },
}

const roles: { id: Role; label: string }[] = [
  { id: 'founder', label: 'Founder' },
  { id: 'investor', label: 'Investor' },
]

/** Segmented control. `id` keeps each instance's sliding pill (layoutId) separate. */
export function RoleToggle({ role, onChange, id }: { role: Role; onChange: (r: Role) => void; id: string }) {
  return (
    <div role="group" aria-label="I am a" className="inline-flex rounded-xl border border-line bg-high p-1">
      {roles.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={role === r.id}
          onClick={() => onChange(r.id)}
          className={`relative rounded-lg px-4 py-2 button-sm transition-colors duration-300 ease-brand active:scale-[0.98] ${role === r.id ? 'text-on-accent' : 'text-muted hover:text-fg'}`}
        >
          {role === r.id && (
            <motion.span layoutId={`pill-${id}`} className="absolute inset-0 rounded-lg bg-accent" transition={{ duration: 0.5, ease: EASE }} />
          )}
          <span className="relative">{r.label}</span>
        </button>
      ))}
    </div>
  )
}
