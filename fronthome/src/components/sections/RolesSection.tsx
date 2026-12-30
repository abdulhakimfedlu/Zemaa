import { roles } from '../../data/sections'
import { IconCard } from '../ui/IconCard'
import { Section } from '../ui/Section'
import { RegisterSchoolCard } from './RegisterSchoolCard'

/** The cards become links once the role pages exist. */
export function RolesSection() {
  return (
    <Section id="get-started" label={roles.label} title={roles.title} description={roles.description}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 sm:[&>li:last-child]:col-span-2 lg:[&>li]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3">
        {roles.items.map((role) => (
          <IconCard key={role.title} {...role} />
        ))}
        <RegisterSchoolCard />
      </ul>
    </Section>
  )
}
