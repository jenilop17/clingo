import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from './icons'

type Kind = 'privacy' | 'terms'
type Doc = { title: string; intro: string; sections: [string, string][] }

const DOCS: Record<Kind, Doc> = {
  privacy: {
    title: 'Privacy policy',
    intro: 'Tandem is a fictional demo marketplace. This policy describes what the demo does with information, which is very little.',
    sections: [
      ['Demo status', 'Tandem is a demonstration site. There are no real startups, investors or deals here, and no company behind the listings. Everything you see is sample data.'],
      ['What we collect', 'Nothing leaves your browser. When you fill in the sign up form, the values stay in memory on your device and are discarded when you close or reload the page.'],
      ['Cookies and storage', 'The demo sets no tracking cookies and uses no analytics. It may keep small display preferences in your browser, such as a paused animation.'],
      ['Sharing', 'We do not share, sell or transmit personal information, because we do not receive any. If the demo is ever connected to a real service, this policy will be replaced first.'],
      ['Your choices', 'You can clear anything the site stored by clearing site data in your browser settings. There is no account to delete.'],
      ['Contact', 'Because this is a demo, there is no privacy contact. Questions about the project go to whoever shared the link with you.'],
    ],
  },
  terms: {
    title: 'Terms of use',
    intro: 'These terms apply to the Tandem demo. They are written to be plain and short, and they are not legal advice.',
    sections: [
      ['Demo status', 'Tandem is a fictional demonstration. Nothing on the site is an offer, a solicitation or a recommendation to invest in any company.'],
      ['Accounts', 'Creating an account in the demo does not create a real account. No credentials are stored, and you cannot sign in later.'],
      ['Sample data', 'Companies, people, figures and funding amounts are invented. Any resemblance to a real business is coincidence.'],
      ['Acceptable use', 'Please do not try to disrupt the demo or scrape it for real market data, since none exists. Otherwise, browse freely.'],
      ['No warranty', 'The demo is provided as is, without promises about availability or accuracy. It may change or disappear without notice.'],
      ['Changes', 'We may update these terms as the demo changes. The date at the top shows when they last changed.'],
    ],
  },
}

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, '-')

export default function Legal({ kind }: { kind: Kind }) {
  const doc = DOCS[kind]
  const other: Kind = kind === 'privacy' ? 'terms' : 'privacy'
  const [active, setActive] = useState(slug(doc.sections[0][0]))

  useEffect(() => { document.title = `${doc.title} | Tandem` }, [doc.title])
  useEffect(() => {
    setActive(slug(doc.sections[0][0]))
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-20% 0px -70% 0px' },
    )
    document.querySelectorAll('[data-legal-section]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [doc])

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl gap-12 px-4 pb-24 pt-24 sm:px-6">
      <aside className="hidden w-48 shrink-0 lg:block">
        <nav aria-label="On this page" className="sticky top-32 flex flex-col gap-1">
          <p className="title-5 mb-2 text-muted">On this page</p>
          {doc.sections.map(([t]) => (
            <a key={t} href={`#${slug(t)}`} onClick={jump(slug(t))} aria-current={active === slug(t) ? 'location' : undefined}
              className={`rounded-lg px-2 py-1 caption-1 transition-colors duration-300 ease-brand active:scale-[0.98] ${active === slug(t) ? 'bg-high text-fg' : 'text-muted hover:text-fg'}`}>
              {t}
            </a>
          ))}
        </nav>
      </aside>

      <article className="min-w-0 max-w-2xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 rounded-lg caption-1 text-muted transition-colors duration-300 ease-brand hover:text-fg active:scale-[0.98]">
          <ArrowLeft size={16} aria-hidden /> Back home
        </Link>
        <h1 className="heading-3">{doc.title}</h1>
        <p className="mt-2 caption-2 text-subtle">Last updated 12 November 2026</p>
        <p className="mt-6 body-3 text-muted">{doc.intro}</p>
        {doc.sections.map(([t, body]) => (
          <section key={t} id={slug(t)} data-legal-section className="mt-12 scroll-mt-24">
            <h2 className="heading-6">{t}</h2>
            <p className="mt-2 body-3 text-muted">{body}</p>
          </section>
        ))}
        <Link to={`/${other}`} className="mt-12 inline-flex items-center gap-2 rounded-lg title-4 text-fg transition-colors duration-300 ease-brand hover:text-accent active:scale-[0.98]">
          Read the {DOCS[other].title.toLowerCase()} <ArrowRight size={16} aria-hidden />
        </Link>
      </article>
    </div>
  )
}
