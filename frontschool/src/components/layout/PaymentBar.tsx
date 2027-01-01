import { trial } from '../../data/plans'
import { count, formatDate } from '../../lib/format'
import type { SubscriptionData } from '../../types'
import { Link } from '../ui/Link'
import { StatusLabel } from '../ui/StatusLabel'

/** On every page near the end of the free trial, and while a payment is due or overdue. */
export function PaymentBar({ subscription }: { subscription?: SubscriptionData }) {
  if (!subscription) return null
  const { status, onTrial, daysLeft, trialEndsOn, dueOn, paidUntil } = subscription
  const ending = onTrial && !paidUntil && daysLeft <= Math.max(...trial.reminderDays)
  const late = status === 'Payment due' || status === 'Overdue'
  if (!ending && !late) return null

  const overdue = status === 'Overdue'
  const left = daysLeft === 0 ? 'today' : `in ${count(daysLeft, 'day')}`

  return (
    <div role="status" className={`border-b px-4 py-2 sm:px-8 ${overdue ? 'border-stopped/40 bg-stopped/10' : 'border-pending/40 bg-pending/10'}`}>
      <div className="mx-auto flex max-w-[1176px] flex-wrap items-center gap-x-4 gap-y-2">
        <StatusLabel status={status} />
        <p className="min-w-0 flex-1 basis-[180px] leading-6">
          {ending ? `Your free trial ends ${left}, on ${formatDate(trialEndsOn)}.` : `Your payment was due ${formatDate(dueOn)}.`}
        </p>
        <Link to="/payments" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 font-medium hover:bg-tint-strong">
          {ending ? 'Choose a plan' : 'See payments'}
        </Link>
      </div>
    </div>
  )
}
