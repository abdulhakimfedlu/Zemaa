import { billing, findPlan, maxStudents, planFor, plans, priceText, suggestPlan } from '../../data/plans'
import { links } from '../../data/register'
import { textLink } from '../form/styles'

type PlanFieldProps = { chosen: string; students: string; error?: string; onChange: (plan: string) => void }

/** Suggests a plan from the number of students, and does not let a plan that is too small be picked. */
export function PlanField({ chosen, students, error, onChange }: PlanFieldProps) {
  const number = Number(students) || 0
  const suggested = suggestPlan(number)
  const current = planFor(chosen, students)
  const picked = findPlan(chosen)
  const tooSmall = picked && number > picked.students

  return (
    <fieldset className="sm:col-span-2" aria-describedby="plan-note">
      <legend className="mb-2 font-medium">Plan</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {plans.map((plan) => (
          <label
            key={plan.id}
            className={`flex cursor-pointer gap-3 rounded-2xl border p-4 ${current?.id === plan.id && number <= plan.students ? 'border-main' : 'border-main/20'} ${number > plan.students ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            <input
              type="radio"
              name="plan"
              className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--main))]"
              checked={current?.id === plan.id && number <= plan.students}
              disabled={number > plan.students}
              aria-invalid={error ? true : undefined}
              onChange={() => onChange(plan.id)}
            />
            <span>
              <span className="block font-medium">{plan.name}</span>
              <span className="block text-sm">
                {priceText(plan)} {billing.period}
              </span>
              <span className="block text-sm text-main/60">Up to {plan.students.toLocaleString('en')} students</span>
              {suggested?.id === plan.id && <span className="mt-1 block text-sm font-medium">Suggested for you</span>}
            </span>
          </label>
        ))}
      </div>
      <p id="plan-note" className={`mt-2 text-sm ${error || tooSmall ? 'text-error' : 'text-main/60'}`}>
        {number > maxStudents ? (
          <>
            More than {maxStudents.toLocaleString('en')} students?{' '}
            <a href={links.contact} className={textLink}>
              Contact us.
            </a>
          </>
        ) : (
          error ?? (tooSmall ? `${picked.name} is for up to ${picked.students} students. Choose a bigger plan.` : 'Nothing to pay now. You can change the plan later.')
        )}
      </p>
    </fieldset>
  )
}
