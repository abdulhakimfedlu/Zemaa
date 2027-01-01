import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'

/** Holds the place of a page until its part is built. */
export function NextPartPage({ title, text }: { title: string; text: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState title="Coming soon" text={text} />
    </>
  )
}
