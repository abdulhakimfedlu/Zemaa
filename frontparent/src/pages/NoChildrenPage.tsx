import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/States'
import { firstName } from '../lib/format'

export function NoChildrenPage({ name }: { name: string }) {
  return (
    <>
      <PageHeader title={`Hello, ${firstName(name)}`} tab="Home" />
      <EmptyState title="No children here yet" text="Ask your child's school to add your phone number." />
    </>
  )
}
