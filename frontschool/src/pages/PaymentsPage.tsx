import { getSchool } from '../api/schoolApi'
import { PlanList } from '../components/payments/PlanList'
import { StudentLimit } from '../components/payments/StudentLimit'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { billing, priceText } from '../data/plans'
import { formatDate } from '../lib/format'
import { useData } from '../lib/useData'

/** The school's plan with Zema Learn. Paying online is not built yet. */
export function PaymentsPage() {
  const result = useData(getSchool)

  return (
    <>
      <PageHeader title="Payments" text="Your plan with Zema Learn." />
      <Loaded result={result} label="your plan">
        {({ subscription }) => {
          const { plan, status, onTrial, daysLeft, trialEndsOn, paidUntil, dueOn } = subscription
          return (
            <div className="space-y-5">
              <Panel title={`${plan.name} plan`} action={<StatusLabel status={status} />}>
                <p className="text-2xl font-medium tracking-[-0.02em]">
                  {priceText(plan)} <span className="text-sm text-faint">{billing.period}</span>
                </p>
                <p className="mt-2 leading-6">
                  {onTrial && `Your free trial ends on ${formatDate(trialEndsOn)}${daysLeft === 0 ? ', which is today' : ''}. `}
                  {paidUntil ? `Next payment: ${formatDate(paidUntil)}.` : !onTrial && `Payment was due ${formatDate(dueOn)}.`}
                </p>
                <p className="mt-2 leading-6 text-soft">Online payment is not available yet. To pay, contact Zema Learn.</p>
                <div className="mt-5">
                  <StudentLimit subscription={subscription} />
                </div>
              </Panel>
              <Panel title="Compare plans">
                <PlanList subscription={subscription} />
              </Panel>
            </div>
          )
        }}
      </Loaded>
    </>
  )
}
