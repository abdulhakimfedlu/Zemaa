import { maxStudents, plans } from '../../data/plans'
import { links } from '../../data/register'
import { pricing } from '../../data/sections'
import { textLink } from '../form/styles'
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
        {plans.map((plan, index) => (
          <PlanCard key={plan.id} plan={plan} previous={plans[index - 1]} />
        ))}
      </ul>
      <p className="mt-10 text-center text-main/80">{pricing.note}</p>
      <p className="mt-2 text-center text-main/80">
        More than {maxStudents.toLocaleString('en')} students?{' '}
        <a href={links.contact} className={textLink}>
          Contact us.
        </a>
      </p>
      <dl className="mx-auto mt-12 grid max-w-[900px] gap-x-10 gap-y-7 sm:grid-cols-2">
        {pricing.questions.map(([question, answer]) => (
          <div key={question}>
            <dt className="font-medium">{question}</dt>
            <dd className="mt-1 leading-7 text-main/70">{answer}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
