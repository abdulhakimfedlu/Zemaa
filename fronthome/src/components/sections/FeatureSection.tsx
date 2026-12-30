import type { ReactNode } from 'react'
import { features } from '../../data/sections'
import { Section } from '../ui/Section'
import {
  AnnouncementVisual,
  DeadlineVisual,
  EnrollmentVisual,
  MaterialVisual,
  ReportVisual,
  ScoreVisual,
} from './FeatureVisuals'

type TileProps = { title: string; text: string; className: string; children: ReactNode }

function Tile({ title, text, className, children }: TileProps) {
  return (
    <li
      className={`flex flex-col justify-between gap-8 rounded-3xl border border-white/10 bg-[radial-gradient(120%_90%_at_100%_0%,rgb(255_255_255/0.12),rgb(255_255_255/0.03)_60%)] p-6 transition-colors hover:border-white/30 sm:p-8 ${className}`}
    >
      <div>
        <h3 className="text-2xl font-medium tracking-[-0.02em]">{title}</h3>
        <p className="mt-2 max-w-[420px] leading-6 text-white/65">{text}</p>
      </div>
      <div aria-hidden="true">{children}</div>
    </li>
  )
}

export function FeatureSection() {
  return (
    <Section
      id="feature"
      heading="split"
      label={features.label}
      title={features.title}
      description={features.description}
    >
      <ul className="grid gap-4 lg:grid-cols-6">
        <Tile {...features.scores} className="lg:col-span-4">
          <ScoreVisual />
        </Tile>
        <Tile {...features.deadlines} className="lg:col-span-2">
          <DeadlineVisual />
        </Tile>
        <Tile {...features.materials} className="lg:col-span-2">
          <MaterialVisual />
        </Tile>
        <Tile {...features.reports} className="lg:col-span-4">
          <ReportVisual />
        </Tile>
        <Tile {...features.enrollment} className="lg:col-span-3">
          <EnrollmentVisual />
        </Tile>
        <Tile {...features.announcements} className="lg:col-span-3">
          <AnnouncementVisual />
        </Tile>
      </ul>
    </Section>
  )
}
