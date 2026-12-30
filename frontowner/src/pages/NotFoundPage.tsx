import { ButtonLink } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" text="This page does not exist, or its address has changed." />
      <ButtonLink to="/" look="main">
        Back to dashboard
      </ButtonLink>
    </>
  )
}
