import { ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'

/** Also shown for a class or student that is not this teacher's. */
export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState title="There is nothing here" text="The address may be wrong, or this is not one of your classes." action={<ButtonLink to="/">Go to Home</ButtonLink>} />
    </>
  )
}
