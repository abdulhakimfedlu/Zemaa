import type { pricing } from '../../data/sections'
import { Icon } from '../ui/Icon'

type Plan = (typeof pricing.plans)[number]

export function PlanCard({ plan }: { plan: Plan }) {
  const { featured } = plan

  return (
    <li
      className={`glass-panel relative flex flex-col p-7 transition duration-300 ease-out focus-within:z-10 focus-within:scale-[1.04] motion-reduce:transform-none sm:p-8 [@media(hover:hover)]:hover:z-10 [@media(hover:hover)]:hover:scale-[1.06] [@media(hover:hover)]:hover:border-white/70 ${
        featured ? 'border-white/50 lg:-my-5 lg:py-[52px]' : ''
      }`}
    >
      <h3 className="text-xl font-medium tracking-tight">{plan.name}</h3>
      <p className="mt-1 text-white/90">{plan.text}</p>
      <p className="mt-7 flex flex-wrap items-baseline gap-x-2">
        <span className="text-[42px] font-medium leading-none tracking-[-0.04em]">{plan.price}</span>
        {plan.period && <span className="text-white/90">{plan.period}</span>}
      </p>
      <ul className="mb-9 mt-7 space-y-3.5 border-t border-white/20 pt-7">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20">
              <Icon name="check" className="h-3.5 w-3.5" />
            </span>
            {feature}
          </li>
        ))}
      </ul>
      <a
        href="#get-started"
        aria-label={`Get started with the ${plan.name} plan`}
        className={`mt-auto flex h-12 items-center justify-center rounded-full font-medium transition-colors ${
          featured
            ? 'bg-white text-black hover:bg-white/85'
            : 'border border-white/35 bg-white/10 hover:bg-white/20'
        }`}
      >
        Get started
      </a>
    </li>
  )
}
