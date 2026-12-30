import type { ReactNode } from 'react'
import { SectionLabel } from './SectionLabel'

type SectionProps = {
  id: string
  label: string
  title: string
  description: string
  /** `split` puts the heading on the left and the description on the right. */
  heading?: 'centre' | 'split'
  /** Decoration drawn behind the whole section. */
  backdrop?: ReactNode
  children: ReactNode
}

/** Shared frame for the sections below the hero: label, heading, text, then content. */
export function Section({
  id,
  label,
  title,
  description,
  heading = 'centre',
  backdrop,
  children,
}: SectionProps) {
  const split = heading === 'split'

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative scroll-mt-4 overflow-hidden">
      {backdrop}
      <div className="relative mx-auto max-w-[1186px] px-5 py-16 sm:px-8 sm:py-24">
        <div
          className={
            split
              ? 'grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16'
              : 'mx-auto max-w-[680px] text-center'
          }
        >
          <div>
            <SectionLabel>{label}</SectionLabel>
            <h2
              id={`${id}-title`}
              className="mt-5 text-[clamp(1.9rem,5vw,3rem)] font-medium leading-[1.12] tracking-[-0.03em]"
            >
              {title}
            </h2>
          </div>
          <p className={`text-base leading-7 text-white/70 sm:text-lg ${split ? '' : 'mt-4'}`}>
            {description}
          </p>
        </div>
        <div className="mt-10 sm:mt-14">{children}</div>
      </div>
    </section>
  )
}
