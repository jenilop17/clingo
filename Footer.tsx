import { Link } from 'react-router-dom'
import { container, Logo } from './ui'

const cols = [
  { title: 'Product', links: [['Explore startups', '/explore'], ['Pitch your startup', '/auth?role=founder'], ['Join as investor', '/auth?role=investor']] },
  { title: 'Legal', links: [['Privacy policy', '/privacy'], ['Terms of use', '/terms']] },
]

export function Footer() {
  return (
    <footer className="border-t border-line bg-deep">
      <div className={`${container} flex flex-col gap-10 py-16 md:flex-row md:justify-between`}>
        <div className="flex max-w-xs flex-col gap-3">
          <Logo />
          <p className="body-6 text-muted">A demo marketplace where founders get discovered and investors find their next conviction. All listings are sample data.</p>
        </div>
        <div className="flex gap-16">
          {cols.map((c) => (
            <div key={c.title} className="flex flex-col gap-3">
              <h2 className="title-4 text-fg">{c.title}</h2>
              <ul className="flex flex-col gap-2">
                {c.links.map(([label, to]) => (
                  <li key={to}><Link to={to} className="body-6 text-muted transition-colors duration-300 ease-brand hover:text-fg">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className={`${container} pb-8 caption-5 text-subtle`}>© 2026 Tandem. Demo project, not a real investment platform.</p>
    </footer>
  )
}
