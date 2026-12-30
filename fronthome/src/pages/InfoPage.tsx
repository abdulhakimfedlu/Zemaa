import type { ReactNode } from 'react'
import { mainButton, plainButton } from '../components/form/styles'
import { PageShell } from '../components/layout/PageShell'

/** A plain page for things that are not ready yet. */
export function InfoPage({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <PageShell title={title}>
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium tracking-[-0.03em]">{title}</h1>
      <p className="mt-4 text-lg leading-7 text-main/70">{text}</p>
      <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
        {children}
        <a href="/" className={children ? plainButton : mainButton}>
          Back to home
        </a>
      </div>
    </PageShell>
  )
}
