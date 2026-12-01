import { AnimatePresence, cubicBezier, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Component, lazy, Suspense, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ArrowRight, CheckCircle } from './icons'
import { EASE } from './motion'
import { ButtonLink, container } from './ui'
import { cta, RoleToggle, type Role } from './RoleToggle'

const Scene = lazy(() => import('./Scene'))
const ease = cubicBezier(...EASE)

export const STORY_NEXT_ID = 'stats'

const copy: Record<Role, { h1: [string, string]; sub: string; proof: string }> = {
  founder: {
    h1: ['Raise from investors', 'who back your stage.'],
    sub: 'Build one profile with your traction and funding goal, then get introduced to investors who already fund startups like yours.',
    proof: 'Founders in the demo hear back in a median of 36 hours.',
  },
  investor: {
    h1: ['Find your next deal', 'before the round fills.'],
    sub: 'Filter by sector, stage and region, read traction numbers up front, and message founders directly without a warm intro.',
    proof: 'Every sample listing shows its goal, traction and team on one page.',
  },
}

const lines = ['Founders show their traction. Investors set what they fund', 'Tandem puts the right two in the same room', 'Then the round starts moving']
// Chapter windows on scroll progress: [fade in start, full, fade out start, gone].
const windows: number[][] = [
  [0.22, 0.28, 0.42, 0.48],
  [0.48, 0.54, 0.68, 0.74],
  [0.74, 0.8], // last chapter stays to the end
]

const fade = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 }, transition: { duration: 0.5, ease: EASE } }

// Motion may run these on a native scroll timeline, which needs keyframes covering 0..1 exactly.
function useWindow(progress: MotionValue<number>, win: number[]) {
  const input = [0, ...win, 1]
  const out = win.length > 2
  const o = out ? [0, 0, 1, 1, 0, 0] : [0, 0, 1, 1]
  const y = out ? [12, 12, 0, 0, -12, -12] : [12, 12, 0, 0]
  return [useTransform(progress, input, o, { ease }), useTransform(progress, input, y, { ease })] as const
}

function useMobile() {
  return useSyncExternalStore(
    (cb) => {
      const mq = matchMedia('(max-width: 639px)')
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => matchMedia('(max-width: 639px)').matches,
    () => false,
  )
}

/** Static two rings, used while three.js loads, if WebGL fails, and for reduced motion. */
export function RingsSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} fill="none" strokeWidth="14" aria-hidden>
      <circle cx="125" cy="100" r="62" className="stroke-accent" />
      <circle cx="195" cy="100" r="62" className="stroke-fg" />
      <path d="M160 46a62 62 0 0 1 0 108" className="stroke-fg" />
    </svg>
  )
}

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Hero0({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  const c = copy[role]
  return (
    <div className="flex flex-col items-start gap-6">
      <RoleToggle role={role} onChange={setRole} id="hero" />
      <div className="flex w-full flex-col gap-6" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={role} {...fade} className="flex flex-col gap-6">
            <h1 className="heading-1 text-hero max-w-[680px]">
              {c.h1[0]}<br className="hidden sm:block" /> {c.h1[1]}
            </h1>
            <p className="body-3 max-w-[680px] text-muted">{c.sub}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex flex-col items-start gap-3">
        <ButtonLink to={cta[role].to} className="button-lg py-3 px-4">
          {cta[role].label}
          <ArrowRight size={20} />
        </ButtonLink>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={role} {...fade} className="flex items-center gap-2 caption-2 text-muted">
            <CheckCircle size={16} className="text-accent" aria-hidden />
            {c.proof}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

const SkipLink = ({ className = '' }: { className?: string }) => (
  <a href={`#${STORY_NEXT_ID}`} className={`inline-flex items-center gap-1 caption-2 text-muted transition-colors duration-300 ease-brand hover:text-fg ${className}`}>
    Skip the story
    <ArrowRight size={16} aria-hidden />
  </a>
)

/** One chapter line: opacity and a 12px rise tied to scroll progress. */
function Chapter({ progress, win, active, children }: { progress: MotionValue<number>; win: number[]; active: boolean; children: ReactNode }) {
  const [opacity, y] = useWindow(progress, win)
  return (
    <motion.div style={{ opacity, y }} inert={!active} aria-hidden className="absolute inset-x-4 top-24 sm:inset-x-6 sm:top-1/2 sm:-translate-y-1/2">
      <div className="max-w-[420px]">{children}</div>
    </motion.div>
  )
}

function Counter({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<HTMLSpanElement>(null)
  const opacity = useTransform(progress, [0, 0.84, 0.9, 1], [0, 0, 1, 1], { ease })
  useMotionValueEvent(progress, 'change', (p) => {
    const t = Math.min(Math.max((p - 0.86) / 0.14, 0), 1)
    if (ref.current) ref.current.textContent = `$${Math.round(412 * (1 - (1 - t) ** 3))}K`
  })
  return (
    <motion.p style={{ opacity }} className="mt-4 body-2 text-muted">
      <span ref={ref} className="text-accent">$0K</span> of $750K committed
    </motion.p>
  )
}

export function StoryHero({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  const reduce = useReducedMotion()
  const mobile = useMobile()
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress: native } = useScroll({ target: section, offset: ['start start', 'end end'] })
  // Plain MotionValue copy: keeps every transform on the JS path (no native scroll timeline quirks).
  const scrollYProgress = useMotionValue(0)
  useMotionValueEvent(native, 'change', (v) => scrollYProgress.set(v))
  const [chapter, setChapter] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (p) => setChapter(p < 0.22 ? 0 : p < 0.48 ? 1 : p < 0.74 ? 2 : 3))

  const heroOpacity = useTransform(scrollYProgress, [0, 0.12, 0.2, 1], [1, 1, 0, 0], { ease })
  const heroY = useTransform(scrollYProgress, [0, 0.12, 0.2, 1], [0, 0, -12, -12], { ease })

  if (reduce) {
    return (
      <section className="pt-24 pb-16 sm:pb-24">
        <div className={`${container} grid items-center gap-16 lg:grid-cols-[1.2fr_1fr]`}>
          <div className="flex flex-col gap-8">
            <Hero0 role={role} setRole={setRole} />
            <ul className="flex flex-col gap-2 body-3 text-muted">
              <li>Founders show their traction. Investors set what they fund</li>
              {lines.slice(1).map((l) => <li key={l}>{l}</li>)}
              <li className="text-fg"><span className="text-accent">$412K</span> of $750K committed</li>
            </ul>
            <SkipLink />
          </div>
          <RingsSvg className="mx-auto w-full max-w-md" />
        </div>
      </section>
    )
  }

  const still = <RingsSvg className="absolute bottom-0 right-0 h-1/3 w-full sm:inset-y-0 sm:h-full sm:w-1/2" />

  return (
    <section ref={section} className="relative h-[300vh] sm:h-[400vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-deep">
        {/* Fade the scene out under the text column so tiles never sit behind copy. */}
        <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_25%,black_60%)] sm:[mask-image:linear-gradient(to_right,transparent_20%,black_55%)]" aria-hidden>
          <CanvasBoundary fallback={still}>
            <Suspense fallback={still}>
              <Scene progress={scrollYProgress} mobile={mobile} />
            </Suspense>
          </CanvasBoundary>
        </div>

        <ul className="sr-only">
          <li>{lines[0]}</li>
          <li>{lines[1]}</li>
          <li>{lines[2]}. $412K of $750K committed.</li>
        </ul>

        <div className={`${container} pointer-events-none relative h-full`}>
          <motion.div style={{ opacity: heroOpacity, y: heroY }} inert={chapter !== 0} className="pointer-events-auto absolute inset-x-4 top-24 sm:inset-x-6">
            <Hero0 role={role} setRole={setRole} />
          </motion.div>
          {lines.map((l, i) => (
            <Chapter key={l} progress={scrollYProgress} win={windows[i]} active={chapter === i + 1}>
              <p className="heading-4 sm:heading-3 text-fg">{l}</p>
              {i === 2 && (
                <>
                  <Counter progress={scrollYProgress} />
                  <ButtonLink to="/explore" variant="secondary" className="pointer-events-auto mt-6">
                    Explore startups
                    <ArrowRight size={20} />
                  </ButtonLink>
                </>
              )}
            </Chapter>
          ))}
          <SkipLink className="pointer-events-auto absolute bottom-6 left-4 sm:left-6" />
        </div>
      </div>
    </section>
  )
}
