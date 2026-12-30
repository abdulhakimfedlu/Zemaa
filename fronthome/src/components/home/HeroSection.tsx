import { DashboardPreview } from '../dashboard/DashboardPreview'
import { Navbar } from '../layout/Navbar'
import { HeroBackground } from './HeroBackground'
import { HeroContent } from './HeroContent'

export function HeroSection() {
  return (
    <section id="home" className="relative overflow-hidden bg-ink">
      <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-black via-white to-black" />
      <HeroBackground />
      <Navbar />
      <HeroContent />

      {/* The horizon starts 180px above the dashboard, so its glow reaches the button */}
      <div className="relative mt-[70px] h-[466px] px-4 sm:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[180px] bottom-0">
          <div className="planet absolute inset-0" />
          <div className="horizon absolute inset-0">
            <div className="horizon-light" />
          </div>
          <div className="absolute inset-x-0 top-[70px] h-[260px] bg-[radial-gradient(30%_50%_at_50%_50%,rgb(255_255_255/0.12),transparent)]" />
        </div>
        <DashboardPreview />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[260px] bg-gradient-to-t from-ink via-ink/50 to-transparent"
        />
      </div>
    </section>
  )
}
