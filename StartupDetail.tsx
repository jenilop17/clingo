import { supabase } from './supabase'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, MagnifyingGlass, WarningCircle } from './icons'
import { EASE, Reveal } from './motion'
import { FundingBar, StartupCard } from './StartupCard'
import { Toast } from './Toast'
import { Button, ButtonLink, Chip, Monogram, container, money } from './ui'
import { getStartup, startups, type Startup } from './startups'

const input =
  'w-full rounded-lg border bg-raised px-3 py-2 body-3 text-fg transition-colors duration-300 ease-brand hover:border-muted disabled:opacity-40'

/** Counts the first number in `value` up when scrolled into view. Reduced motion shows the final value. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const m = value.match(/\d[\d,]*\.?\d*/)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView || !m || reduce) return
    const c = animate(0, parseFloat(m[0].replace(/,/g, '')), { duration: 1.2, ease: EASE, onUpdate: setN })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value])
  if (!m || reduce) return <span ref={ref}>{value}</span>
  const dec = m[0].split('.')[1]?.length ?? 0
  const shown = n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[0].includes(',') })
  return <span ref={ref}>{value.replace(m[0], shown)}</span>
}

function IntroForm({ s, onSent }: { s: Startup; onSent: (name: string) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const check = (k: string, v: string) =>
    k === 'name' ? (v.trim() ? '' : 'Enter your name.')
    : k === 'email' ? (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Enter an email like name@company.com.')
    : v.trim().length >= 10 ? '' : 'Add a short note of at least 10 characters.'
  const setErr = (k: string, v: string) => setErrors((e) => ({ ...e, [k]: v }))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget
    const next: Record<string, string> = {}
    for (const k of ['name', 'email', 'note']) next[k] = check(k, (f.elements.namedItem(k) as HTMLInputElement).value)
    setErrors(next)
    const bad = ['name', 'email', 'note'].find((k) => next[k])
    if (bad) return (f.elements.namedItem(bad) as HTMLElement).focus()
    const val = (k: string) => (f.elements.namedItem(k) as HTMLInputElement).value.trim()
    const { error } = await supabase.from('intros').insert({ startup: s.name, name: val('name'), email: val('email'), message: val('note') })
    if (error) return setErr('note', 'We could not send this right now. Please try again.')
    onSent(s.team[0].name.split(' ')[0])
  }

  const f = (k: string, label: string, el: 'input' | 'textarea', extra = {}) => {
    const props = {
      id: `intro-${k}`, name: k, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `intro-${k}-err` : undefined,
      onBlur: (e: { target: { value: string } }) => e.target.value && setErr(k, check(k, e.target.value)),
      onChange: () => errors[k] && setErr(k, ''),
      className: `${input} ${errors[k] ? 'border-danger' : 'border-line'}`,
      ...extra,
    }
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={`intro-${k}`} className="caption-1 text-fg">{label}</label>
        {el === 'input' ? <input {...props} /> : <textarea rows={3} {...props} />}
        {errors[k] && (
          <p id={`intro-${k}-err`} className="caption-4 flex items-center gap-1 text-danger">
            <WarningCircle size={16} aria-hidden /> {errors[k]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form id="intro-form" noValidate onSubmit={submit} className="flex flex-col gap-4" aria-label="Request an intro">
      {f('name', 'Your name', 'input', { type: 'text', autoComplete: 'name' })}
      {f('email', 'Email', 'input', { type: 'email', autoComplete: 'email', autoCapitalize: 'none', spellCheck: false })}
      {f('note', `Note to ${s.team[0].name.split(' ')[0]}`, 'textarea', { maxLength: 400 })}
      <Button type="submit">Send request</Button>
    </form>
  )
}

function Detail({ s }: { s: Startup }) {
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const similar = [
    ...startups.filter((x) => x.id !== s.id && x.sector === s.sector),
    ...startups.filter((x) => x.id !== s.id && x.sector !== s.sector && x.stage === s.stage),
  ].slice(0, 3)

  return (
    <section className="pb-24 pt-24">
      <div className={container}>
        <ButtonLink to="/explore" variant="ghost" className="-ml-3"><ArrowLeft size={20} aria-hidden /> Back to Explore</ButtonLink>

        <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Monogram name={s.name} size="lg" />
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="heading-3 text-fg">{s.name}</h1>
            <p className="body-3 max-w-[680px] text-muted">{s.tagline}</p>
          </div>
        </header>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip>{s.sector}</Chip><Chip>{s.stage}</Chip><Chip>{s.region}</Chip><Chip>Sample data</Chip>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-12 lg:col-span-2">
            <section aria-labelledby="about">
              <h2 id="about" className="heading-6 mb-3 text-fg">About</h2>
              <p className="body-3 text-muted">{s.about}</p>
            </section>

            <section aria-labelledby="traction">
              <h2 id="traction" className="heading-6 mb-3 text-fg">Traction</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {s.traction.map((t) => (
                  <div key={t.label} className="rounded-2xl border border-line bg-surface p-6">
                    <p className="heading-5 text-fg"><CountUp value={t.value} /></p>
                    <p className="caption-2 mt-1 text-muted">{t.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="team">
              <h2 id="team" className="heading-6 mb-3 text-fg">Team</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {s.team.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
                    <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full border border-line bg-raised title-3 text-fg">
                      {p.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                    </span>
                    <div>
                      <p className="title-3 text-fg">{p.name}</p>
                      <p className="caption-2 text-subtle">{p.role}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="self-start lg:sticky lg:top-24">
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
              <p className="caption-2 text-muted">Committed so far</p>
              <p className="heading-4 text-fg">{money(s.committed)} <span className="body-6 text-muted">of {money(s.seeking)}</span></p>
              <FundingBar committed={s.committed} seeking={s.seeking} large />
              <dl className="flex justify-between caption-2">
                <div><dt className="text-muted">Seeking</dt><dd className="text-fg">{money(s.seeking)}</dd></div>
                <div className="text-right"><dt className="text-muted">Founded</dt><dd className="text-fg">{s.founded}</dd></div>
              </dl>
              {open ? (
                <IntroForm s={s} onSent={(first) => { setOpen(false); setToast(`Intro request sent to ${first}`) }} />
              ) : (
                <Button type="button" aria-expanded={false} aria-controls="intro-form" onClick={() => setOpen(true)}>Request an intro</Button>
              )}
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <Reveal className="mt-24">
            <h2 className="heading-5 mb-6 text-fg">Similar startups</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((x) => <StartupCard key={x.id} startup={x} />)}
            </div>
          </Reveal>
        )}
      </div>
      <Toast message={toast} onClose={() => setToast(null)} />
    </section>
  )
}

export default function StartupDetail() {
  const { id = '' } = useParams()
  const s = getStartup(id)
  if (!s)
    return (
      <section className="pb-24 pt-24">
        <div className={container}>
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-2xl border border-line bg-raised text-accent">
              <MagnifyingGlass size={32} aria-hidden />
            </span>
            <h1 className="heading-5">Startup not found</h1>
            <p className="body-6 text-muted">That listing does not exist or was removed. Browse the current startups instead.</p>
            <ButtonLink to="/explore">Back to Explore</ButtonLink>
          </div>
        </div>
      </section>
    )
  return <Detail key={s.id} s={s} />
}
