import { pricing } from '../../data/sections'
import { Section } from '../ui/Section'
import { PlanCard } from './PlanCard'
import { PricingBackdrop } from './PricingBackdrop'

export function PricingSection() {
  return (
    <Section
      id="pricing"
      label={pricing.label}
      title={pricing.title}
      description={pricing.description}
      backdrop={<PricingBackdrop />}
    >
      <ul className="mx-auto grid max-w-md gap-4 lg:max-w-none lg:grid-cols-3">
        {pricing.plans.map((plan) => (
          <PlanCard key={plan.name} plan={plan} />
        ))}
      </ul>
      <p className="mt-12 text-center text-white/80">{pricing.note}</p>
    </Section>
  )
}
