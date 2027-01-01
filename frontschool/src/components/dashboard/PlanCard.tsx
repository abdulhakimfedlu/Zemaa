import { count, formatDate } from '../../lib/format'
import { trialUsed } from '../../lib/subscription'
import type { SubscriptionData } from '../../types'
import { ButtonLink } from '../ui/Button'
import { Meter } from '../ui/Meter'
import { Panel } from '../ui/Panel'
import { StatusLabel } from '../ui/StatusLabel'

/** The plan, the days left and the room left, in one look. */
export function PlanCard({ subscription, className = '' }: { subscription: SubscriptionData; className?: string }) {
  const { plan, status, onTrial, daysLeft, trialEndsOn, paidUntil, dueOn, students } = subscription

  return (
    <Panel title={`${plan.name} plan`} action={<StatusLabel status={status} />} className={`flex flex-col ${className}`}>
      <div className="space-y-6">
        {onTrial ? (
          <div className="space-y-3">
            <p className="text-3xl font-medium tracking-[-0.03em]">{daysLeft === 0 ? 'Ends today' : `${count(daysLeft, 'day')} left`}</p>
            <Meter part={trialUsed(subscription)} />
            <p className="text-sm text-faint">Free trial ends {formatDate(trialEndsOn)}</p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-faint">{paidUntil && status === 'Active' ? 'Next payment' : 'Payment was due'}</p>
            <p className="mt-1 text-2xl font-medium tracking-[-0.03em]">{formatDate(dueOn)}</p>
          </div>
        )}
        <div className="space-y-3 border-t border-line pt-5">
          <p className="flex justify-between gap-3">
            <span className="text-soft">Students</span>
            <span className="font-medium">
              {students.toLocaleString('en')} of {plan.students.toLocaleString('en')}
            </span>
          </p>
          <Meter part={students / plan.students} />
        </div>
      </div>
      <div className="mt-auto grid pt-6">
        <ButtonLink to="/payments">Plan and payments</ButtonLink>
      </div>
    </Panel>
  )
}
