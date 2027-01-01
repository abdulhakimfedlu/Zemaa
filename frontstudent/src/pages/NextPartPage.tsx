import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'

/** Holds the place of a page until its part is built. */
export function NextPartPage({ title, part }: { title: string; part: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState title="Not built yet" text={`This page comes in part ${part}.`} />
    </>
  )
}
