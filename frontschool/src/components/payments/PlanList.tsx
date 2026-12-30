import { billing, plans, priceText } from '../../data/plans'
import { Button } from '../ui/Button'

type PlanListProps = { students: number; current: string; chosen: string; onChoose: (id: string) => void }

/** Picks the plan the next payment is for. Nothing changes until that payment is paid. */
export function PlanList({ students, current, chosen, onChoose }: PlanListProps) {
  return (
    <ul className="grid gap-4 xl:grid-cols-3">
      {plans.map((plan, index) => {
        const tooSmall = students > plan.students
        return (
          <li key={plan.id} className={`flex flex-col rounded-2xl border p-5 ${plan.id === chosen ? 'border-accent' : 'border-line'}`}>
            <h3 className="text-lg font-medium">
              {plan.name} {plan.id === current && <span className="text-sm font-normal text-faint">Your plan</span>}
            </h3>
            <p className="mt-2 text-2xl font-medium tracking-[-0.02em]">
              {priceText(plan)} <span className="text-sm text-faint">{billing.period}</span>
            </p>
            <ul className="mb-5 mt-4 space-y-1.5 border-t border-line pt-4 text-sm leading-6 text-soft">
              {index > 0 && <li className="font-medium text-main">Everything in {plans[index - 1].name}, and:</li>}
              <li>Up to {plan.students.toLocaleString('en')} students</li>
              <li>{plan.admins} school admins</li>
              {plan.extras.map((extra) => (
                <li key={extra.text}>
                  {extra.text}
                  {extra.soon && <span className="text-faint"> (coming soon)</span>}
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              {tooSmall ? (
                <p className="leading-6 text-pending">
                  Too small: you have {students} students, and {plan.name} is for up to {plan.students}.
                </p>
              ) : (
                <Button aria-pressed={plan.id === chosen} onClick={() => onChoose(plan.id)} className="w-full">
                  {plan.id === chosen ? `${plan.name} selected` : `Choose ${plan.name}`}
                </Button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
