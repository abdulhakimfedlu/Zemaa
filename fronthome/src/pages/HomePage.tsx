import { useEffect } from 'react'
import { HeroSection } from '../components/home/HeroSection'
import { Footer } from '../components/layout/Footer'
import { AboutSection } from '../components/sections/AboutSection'
import { BlogSection } from '../components/sections/BlogSection'
import { FeatureSection } from '../components/sections/FeatureSection'
import { PricingSection } from '../components/sections/PricingSection'
import { RolesSection } from '../components/sections/RolesSection'
import { StatusSection } from '../components/sections/StatusSection'

export function HomePage() {
  // A link such as /#status arrives before the section is drawn, so scroll to it once it is.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <>
      <main>
        <HeroSection />
        <AboutSection />
        <FeatureSection />
        <RolesSection />
        <PricingSection />
        <StatusSection />
        <BlogSection />
      </main>
      <Footer />
    </>
  )
}
