import type { SubscriptionData } from '../../types'
import { TextLink } from '../ui/Link'
import { Notice } from '../ui/Notice'

/** "250 of 300 students", with what to do near or at the limit. */
export function StudentLimit({ subscription, choose }: { subscription: SubscriptionData; choose?: boolean }) {
  const { students, plan, room, biggerPlan } = subscription
  const offer = biggerPlan
    ? `${biggerPlan.name} has room for ${biggerPlan.students.toLocaleString('en')} students.`
    : 'Contact support for more room.'

  return (
    <div className="space-y-3">
      <p className="text-2xl font-medium tracking-[-0.02em]">
        {students.toLocaleString('en')} of {plan.students.toLocaleString('en')} students
      </p>
      {room !== 'open' && (
        <Notice tone="pending" role="status">
          {room === 'full' ? 'You cannot add new students. Everyone already added stays, with nothing hidden or removed. ' : 'You are near your limit. '}
          {offer} {choose && biggerPlan && <TextLink to="/payments">Compare plans</TextLink>}
        </Notice>
      )}
    </div>
  )
}
