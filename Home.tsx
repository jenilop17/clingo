import { useState } from 'react'
import { Benefits } from './Benefits'
import { Faq } from './Faq'
import { FinalCta } from './FinalCta'
import { HowItWorks } from './HowItWorks'
import { Marquee } from './Marquee'
import type { Role } from './RoleToggle'
import { StoryHero } from './StoryHero'
import { Stats } from './Stats'
import { Tagline } from './Tagline'
import { Testimonials } from './Testimonials'

export default function Home() {
  // Role is lifted so hero, how it works and the final CTA stay in sync.
  const [role, setRole] = useState<Role>('founder')
  return (
    <>
      <StoryHero role={role} setRole={setRole} />
      <Stats />
      <Marquee />
      <Tagline />
      <HowItWorks role={role} setRole={setRole} />
      <Benefits />
      <Testimonials />
      <Faq />
      <FinalCta role={role} />
    </>
  )
}
