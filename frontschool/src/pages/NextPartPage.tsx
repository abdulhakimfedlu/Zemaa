import type { ReactNode } from 'react'
import { ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'

/** Holds the place of a page that a later part builds. */
export function NextPartPage({ title, part, children }: { title: string; part: 'B' | 'C' | 'D'; children?: ReactNode }) {
  return (
    <>
      <PageHeader title={title} />
      {children}
      <EmptyState title="Not built yet" text={`This page comes in part ${part}.`} action={<ButtonLink to="/">Back to Dashboard</ButtonLink>} />
    </>
  )
}
