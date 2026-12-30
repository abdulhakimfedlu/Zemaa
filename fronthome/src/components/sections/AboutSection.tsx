import { about } from '../../data/sections'
import { Icon } from '../ui/Icon'
import { SectionLabel } from '../ui/SectionLabel'
import { StudentCards } from './StudentCards'

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-4 overflow-hidden">
      <div className="mx-auto grid max-w-[1186px] items-center gap-20 px-5 py-16 sm:px-8 sm:py-28 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <SectionLabel>{about.label}</SectionLabel>
          <h2
            id="about-title"
            className="mt-5 text-[clamp(2.1rem,5.2vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.035em]"
          >
            {about.title}
          </h2>
          <p className="mt-5 max-w-[540px] text-base leading-7 text-white/70 sm:text-lg">
            {about.description}
          </p>
          <ul className="mt-10 space-y-6">
            {about.points.map((point) => (
              <li key={point.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/[0.06]">
                  <Icon name={point.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-medium tracking-tight">{point.title}</h3>
                  <p className="leading-6 text-white/65">{point.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <StudentCards />
      </div>
    </section>
  )
}
