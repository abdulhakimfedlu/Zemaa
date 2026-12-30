import { ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState title="There is nothing here" text="The address may be wrong, or the page was moved." action={<ButtonLink to="/">Go to Dashboard</ButtonLink>} />
    </>
  )
}
