import { supabase } from './supabase'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Eye, EyeSlash } from './icons'
import { Button, ButtonLink, Chip, Monogram } from './ui'
import { EASE } from './motion'
import { REGIONS, SECTORS, STAGES } from './startups'

type Role = 'founder' | 'investor'
const ROLES: Role[] = ['founder', 'investor']
const CHECKS = ['$25K to $100K', '$100K to $500K', '$500K to $2M', '$2M to $10M']
const HINTS: [string, (p: string) => boolean][] = [
  ['At least 8 characters', (p) => p.length >= 8],
  ['One uppercase letter', (p) => /[A-Z]/.test(p)],
  ['One number', (p) => /\d/.test(p)],
]
const STEP_FIELDS: Record<Role, string[][]> = {
  founder: [['name', 'email', 'password'], ['company', 'sector', 'stage', 'region', 'tagline', 'amount']],
  investor: [['name', 'email', 'password'], ['firm', 'check', 'sectors']],
}

const input =
  'w-full rounded-lg border bg-raised px-3 py-2 body-3 text-fg placeholder:text-muted transition-colors duration-300 ease-brand hover:border-muted disabled:opacity-40'

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="title-4 text-fg">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="caption-5 text-subtle">{hint}</p>}
      <div aria-live="polite">{error && <p id={`${id}-err`} className="caption-4 text-danger">{error}</p>}</div>
    </div>
  )
}

const slide = {
  enter: (d: number) => ({ opacity: 0, x: d * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -24 }),
}

export default function Auth() {
  const [params, setParams] = useSearchParams()
  const role: Role = params.get('role') === 'investor' ? 'investor' : 'founder'
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [v, setV] = useState<Record<string, string>>({ sector: '', stage: '', check: '', region: '', tagline: '' })
  const [sectors, setSectors] = useState<string[]>([])
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const headRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  useEffect(() => { document.title = 'Join Tandem' }, [])

  const check = (n: string): string => {
    const s = (v[n] ?? '').trim()
    switch (n) {
      case 'name': return s ? '' : 'Enter your full name.'
      case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? '' : 'Enter a valid work email, like name@company.com.'
      case 'password': return HINTS.every(([, f]) => f(v.password ?? '')) ? '' : 'Password needs every item in the list below.'
      case 'company': return s ? '' : 'Enter your company name.'
      case 'firm': return s ? '' : 'Enter your firm name.'
      case 'sector': return s ? '' : 'Choose a sector.'
      case 'stage': return s ? '' : 'Choose a stage.'
      case 'region': return s ? '' : 'Choose a region.'
      case 'tagline': return s.length >= 10 ? '' : 'Describe what you do in one sentence.'
      case 'check': return s ? '' : 'Choose a check size range.'
      case 'amount': return /^\d+$/.test(s) && +s > 0 ? '' : 'Enter the amount in US dollars, digits only.'
      case 'sectors': return sectors.length ? '' : 'Pick at least one sector.'
    }
    return ''
  }
  const set = (n: string, val: string) => {
    setV((o) => ({ ...o, [n]: val }))
    if (errors[n]) setErrors((e) => ({ ...e, [n]: '' }))
  }
  const blur = (n: string) => { if (v[n]) setErrors((e) => ({ ...e, [n]: check(n) })) }
  const validate = (names: string[]) => {
    const next = { ...errors }
    names.forEach((n) => { next[n] = check(n) })
    setErrors(next)
    const bad = names.find((n) => next[n])
    if (bad) document.getElementById(bad === 'sectors' ? 'sector-0' : bad)?.focus()
    return !bad
  }

  const go = (to: number) => { moved.current = true; setDir(to > step ? 1 : -1); setStep(to) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate(STEP_FIELDS[role][step])) return
    if (step === 0) return go(1)
    setStatus('loading')
    supabase.auth.signUp({
      email: v.email.trim(), password: v.password,
      options: { data: { role, name: v.name, company: v.company ?? v.firm ?? '', sector: v.sector, stage: v.stage, amount: v.amount, check: v.check, sectors } },
    }).then(async ({ error }) => {
      if (error) { setErrors({ email: error.message }); setStatus('idle'); setStep(0); return }
      if (role === 'founder') {
        await supabase.from('startups').insert({ name: v.company.trim(), sector: v.sector, stage: v.stage, region: v.region, blurb: v.tagline.trim().slice(0, 200), raising: v.amount, founder: v.name.trim() })
      }
      setStatus('done')
    })
  }
  const setRole = (r: Role) => { setParams({ role: r }, { replace: true }); setErrors({}) }

  const props = (n: string, extra = '') => ({
    id: n, name: n, value: v[n] ?? '',
    onChange: (e: { target: { value: string } }) => set(n, e.target.value),
    onBlur: () => blur(n),
    required: true,
    'aria-invalid': errors[n] ? (true as const) : undefined,
    'aria-describedby': [errors[n] && `${n}-err`, extra].filter(Boolean).join(' ') || undefined,
    disabled: status === 'loading',
    className: `${input} ${errors[n] ? 'border-danger' : 'border-line'}`,
  })
  const first = (v.name ?? '').trim().split(/\s+/)[0]

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-24 pt-24 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-6">
          {status === 'done' ? (
            <motion.div role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex flex-col items-start gap-4 py-8">
              <CheckCircle size={40} weight="fill" className="text-accent" aria-hidden />
              <h1 className="heading-5">Account created for {first}.</h1>
              <p className="body-3 text-muted">Check your email to confirm your account, then sign in.</p>
              <div className="flex flex-wrap gap-2">
                <ButtonLink to="/explore">Explore startups</ButtonLink>
                <ButtonLink to="/" variant="secondary">Back home</ButtonLink>
              </div>
            </motion.div>
          ) : (
            <>
              <div className="relative mb-6 flex w-full rounded-xl border border-line bg-high p-0.5" role="group" aria-label="I am a">
                {ROLES.map((r) => (
                  <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)} disabled={status === 'loading'}
                    className={`relative flex-1 rounded-lg py-2 button-sm capitalize transition-colors duration-300 ease-brand active:scale-[0.98] disabled:opacity-40 ${role === r ? 'text-on-accent' : 'text-muted hover:text-fg'}`}>
                    {role === r && <motion.span layoutId="role-pill" transition={{ duration: 0.5, ease: EASE }} className="absolute inset-0 rounded-lg bg-accent" />}
                    <span className="relative">{r}</span>
                  </button>
                ))}
              </div>

              <h1 ref={headRef} tabIndex={-1} className="heading-5 outline-none">{step === 0 ? 'Create your account' : role === 'founder' ? 'Tell us about your company' : 'Tell us how you invest'}</h1>
              <ol aria-label="Progress" className="mb-6 mt-3 flex gap-2">
                {['Account', role === 'founder' ? 'Company' : 'Investing'].map((l, i) => (
                  <li key={l} aria-current={i === step ? 'step' : undefined} className="flex-1">
                    <span className={`block h-1 rounded-full transition-colors duration-500 ease-brand ${i <= step ? 'bg-accent' : 'bg-high'}`} />
                    <span className={`mt-1 block caption-4 ${i === step ? 'text-fg' : 'text-muted'}`}>Step {i + 1}: {l}</span>
                  </li>
                ))}
              </ol>

              <form noValidate method="post" onSubmit={submit} aria-busy={status === 'loading'}>
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.div key={`${step}${step ? role : ''}`} custom={dir} variants={slide} initial="enter" animate="center" exit="exit"
                    transition={{ duration: 0.3, ease: EASE }} onAnimationComplete={() => { if (moved.current) { headRef.current?.focus(); moved.current = false } }}
                    className="flex flex-col gap-4">
                    {step === 0 ? (
                      <>
                        <Field id="name" label="Full name" error={errors.name}>
                          <input type="text" autoComplete="name" enterKeyHint="next" {...props('name')} />
                        </Field>
                        <Field id="email" label="Work email" error={errors.email}>
                          <input type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="next" {...props('email')} />
                        </Field>
                        <Field id="password" label="Password" error={errors.password}>
                          <div className="relative">
                            <input type={show ? 'text' : 'password'} autoComplete="new-password" minLength={8} enterKeyHint="next" {...props('password', 'pw-hints')} className={`${props('password').className} pr-12`} />
                            <button type="button" aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}
                              className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors duration-300 ease-brand hover:bg-high hover:text-fg active:scale-[0.98]">
                              {show ? <EyeSlash size={20} /> : <Eye size={20} />}
                            </button>
                          </div>
                          <ul id="pw-hints" className="mt-1 flex flex-col gap-1">
                            {HINTS.map(([t, f]) => {
                              const ok = f(v.password ?? '')
                              return (
                                <li key={t} className={`flex items-center gap-2 caption-5 transition-colors duration-300 ease-brand ${ok ? 'text-fg' : 'text-muted'}`}>
                                  {ok ? <CheckCircle size={16} weight="fill" className="text-accent" aria-hidden /> : <span aria-hidden className="m-0.5 size-3 rounded-full border border-line" />}
                                  {t}<span className="sr-only">{ok ? ', met' : ', not met'}</span>
                                </li>
                              )
                            })}
                          </ul>
                        </Field>
                      </>
                    ) : role === 'founder' ? (
                      <>
                        <Field id="company" label="Company name" error={errors.company}>
                          <input type="text" autoComplete="organization" {...props('company')} />
                        </Field>
                        <Field id="sector" label="Sector" error={errors.sector}>
                          <select {...props('sector')}>
                            <option value="">Select a sector</option>
                            {SECTORS.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </Field>
                        <Field id="stage" label="Stage" error={errors.stage}>
                          <select {...props('stage')}>
                            <option value="">Select a stage</option>
                            {STAGES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </Field>
                        <Field id="region" label="Region" error={errors.region}>
                          <select {...props('region')}>
                            <option value="">Select a region</option>
                            {REGIONS.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </Field>
                        <Field id="tagline" label="What you do" hint="One sentence, up to 200 characters." error={errors.tagline}>
                          <input type="text" maxLength={200} autoComplete="off" {...props('tagline', 'tagline-hint')} />
                        </Field>
                        <Field id="amount" label="Amount seeking (USD)" hint="Digits only, for example 850000." error={errors.amount}>
                          <input type="text" inputMode="numeric" autoComplete="off" enterKeyHint="done" {...props('amount', 'amount-hint')} />
                        </Field>
                      </>
                    ) : (
                      <>
                        <Field id="firm" label="Firm name" error={errors.firm}>
                          <input type="text" autoComplete="organization" {...props('firm')} />
                        </Field>
                        <Field id="check" label="Check size range" error={errors.check}>
                          <select {...props('check')}>
                            <option value="">Select a range</option>
                            {CHECKS.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </Field>
                        <fieldset aria-describedby={errors.sectors ? 'sectors-err' : undefined} className="flex flex-col gap-2">
                          <legend className="title-4 mb-2 text-fg">Preferred sectors</legend>
                          <div className="flex flex-wrap gap-2">
                            {SECTORS.map((s, i) => (
                              <label key={s} className="relative cursor-pointer">
                                <input id={`sector-${i}`} type="checkbox" name="sectors" value={s} className="peer sr-only" disabled={status === 'loading'}
                                  checked={sectors.includes(s)}
                                  onChange={() => { setSectors((o) => (o.includes(s) ? o.filter((x) => x !== s) : [...o, s])); setErrors((e) => ({ ...e, sectors: '' })) }} />
                                <span className="inline-flex rounded-md border border-line bg-high px-3 py-1 caption-1 text-muted transition-colors duration-300 ease-brand hover:text-fg peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-active:scale-[0.98] peer-disabled:opacity-40">{s}</span>
                              </label>
                            ))}
                          </div>
                          <div aria-live="polite">{errors.sectors && <p id="sectors-err" className="caption-4 text-danger">{errors.sectors}</p>}</div>
                        </fieldset>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 flex gap-2">
                  {step === 1 && (
                    <Button type="button" variant="secondary" onClick={() => go(0)} disabled={status === 'loading'} aria-label="Back to step 1">
                      <ArrowLeft size={20} aria-hidden />
                    </Button>
                  )}
                  <Button type="submit" className="flex-1" disabled={status === 'loading'}>
                    {status === 'loading' ? <>Creating account <span aria-hidden className="skeleton h-1 w-8 rounded-full bg-on-accent/30" /></> : step === 0 ? 'Continue' : 'Create account'}
                  </Button>
                </div>
              </form>
              <p className="mt-4 caption-5 text-subtle">Demo only. No data leaves your browser.</p>
            </>
          )}
        </div>

        <aside className="hidden lg:block" aria-label={role === 'founder' ? 'What investors see' : 'What you can filter by'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={role} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3, ease: EASE }}
              className="rounded-2xl border border-line bg-surface p-6">
              {role === 'founder' ? (
                <>
                  <h2 className="heading-5">What investors see</h2>
                  <p className="mt-2 body-3 text-muted">Your profile shows up as a card like this one, with the numbers first.</p>
                  <div className="mt-6 rounded-2xl border border-line bg-raised p-4">
                    <div className="flex items-center gap-3">
                      <Monogram name="Lumen Grid" />
                      <div>
                        <p className="title-3">Lumen Grid</p>
                        <p className="caption-5 text-subtle">Battery analytics for small utilities</p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2"><Chip>ClimateTech</Chip><Chip>Seed</Chip></div>
                    <div className="mt-6 flex items-baseline justify-between">
                      <p className="title-3">$612K raised</p>
                      <p className="caption-5 text-subtle">of $950K</p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-high" role="progressbar" aria-valuenow={64} aria-valuemin={0} aria-valuemax={100} aria-label="Funding progress">
                      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 0.64 }} transition={{ duration: 0.7, ease: EASE, delay: 0.2 }} className="h-full origin-left rounded-full bg-accent" />
                    </div>
                  </div>
                  <p className="mt-4 caption-5 text-subtle">Sample data.</p>
                </>
              ) : (
                <>
                  <h2 className="heading-5">What you can filter by</h2>
                  <p className="mt-2 body-3 text-muted">Narrow the deal flow to what fits your thesis.</p>
                  {([['Sector', SECTORS], ['Stage', STAGES], ['Region', REGIONS], ['Check size', CHECKS]] as [string, string[]][]).map(([t, items]) => (
                    <div key={t} className="mt-6">
                      <p className="title-5 mb-2 text-muted">{t}</p>
                      <div className="flex flex-wrap gap-2">{items.map((c, i) => <Chip key={c} active={i === 0}>{c}</Chip>)}</div>
                    </div>
                  ))}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </section>
  )
}
