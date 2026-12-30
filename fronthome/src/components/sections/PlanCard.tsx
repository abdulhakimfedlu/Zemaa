import { billing, mostSchoolsConfirmed, priceText, trial, type Plan } from '../../data/plans'
import { links } from '../../data/register'
import { Icon } from '../ui/Icon'

export function PlanCard({ plan, previous }: { plan: Plan; previous?: Plan }) {
  const { recommended } = plan
  const items = [{ text: `Up to ${plan.students.toLocaleString('en')} students` }, { text: `${plan.admins} school admins` }, ...plan.extras]

  return (
    <li
      className={`glass-panel relative flex flex-col p-7 transition duration-300 ease-out focus-within:z-10 focus-within:scale-[1.04] motion-reduce:transform-none sm:p-8 [@media(hover:hover)]:hover:z-10 [@media(hover:hover)]:hover:scale-[1.04] [@media(hover:hover)]:hover:border-main/70 ${
        recommended ? 'border-main/50' : ''
      }`}
    >
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-medium uppercase tracking-wide">{plan.name}</h3>
        {recommended && (
          <span className="rounded-full bg-main px-3 py-1 text-xs font-medium text-contrast">
            {mostSchoolsConfirmed ? 'Most schools' : 'Recommended'}
          </span>
        )}
      </div>
      <p className="mt-1 text-main/90">{plan.audience}</p>
      <p className="mt-7 flex flex-wrap items-baseline gap-x-2">
        <span className="text-[38px] font-medium leading-none tracking-[-0.04em]">{priceText(plan)}</span>
        <span className="text-main/90">{billing.period}</span>
      </p>
      <div className="mb-9 mt-7 border-t border-main/20 pt-7">
        {previous && <p className="mb-4 font-medium">Everything in {previous.name}, and:</p>}
        <ul className="space-y-3.5">
          {items.map((item) => (
            <li key={item.text} className="flex items-start gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-main/20">
                <Icon name="check" className="h-3.5 w-3.5" />
              </span>
              <span>
                {item.text}
                {'soon' in item && item.soon && (
                  <span className="ml-2 inline-block whitespace-nowrap rounded-full border border-main/25 px-2 text-xs text-main/70">Coming soon</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <a
        href={`${links.register}?plan=${plan.id}`}
        aria-label={`Start free for ${trial.months} months with ${plan.name}`}
        className={`mt-auto flex min-h-12 items-center justify-center rounded-full px-4 text-center font-medium transition-colors ${
          recommended ? 'bg-main text-contrast hover:bg-main/85' : 'border border-main/35 bg-main/10 hover:bg-main/20'
        }`}
      >
        Start free for {trial.months} months
      </a>
    </li>
  )
}
