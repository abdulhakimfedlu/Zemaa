import { HeroSection } from '../components/home/HeroSection'
import { Footer } from '../components/layout/Footer'
import { AboutSection } from '../components/sections/AboutSection'
import { BlogSection } from '../components/sections/BlogSection'
import { FeatureSection } from '../components/sections/FeatureSection'
import { PricingSection } from '../components/sections/PricingSection'
import { RolesSection } from '../components/sections/RolesSection'

export function HomePage() {
  return (
    <>
      <main>
        <HeroSection />
        <AboutSection />
        <FeatureSection />
        <RolesSection />
        <PricingSection />
        <BlogSection />
      </main>
      <Footer />
    </>
  )
}
