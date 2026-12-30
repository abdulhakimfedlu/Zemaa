import { getSchool } from '../api/schoolApi'
import { PayBox } from '../components/payments/PayBox'
import { PlanList } from '../components/payments/PlanList'
import { StudentLimit } from '../components/payments/StudentLimit'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { StatusLabel } from '../components/ui/StatusLabel'
import { count, formatDate } from '../lib/format'
import { useData } from '../lib/useData'

/** What this school pays Zema Learn. Bank transfer and payment history come in part D. */
export function PaymentsPage() {
  const result = useData(getSchool)

  return (
    <>
      <PageHeader title="Payments" text="Your plan with Zema Learn." />
      <Loaded result={result} label="your plan">
        {({ subscription }) => {
          const { status, onTrial, daysLeft, trialEndsOn, payPlan, plan } = subscription
          return (
            <div className="space-y-5">
              <div className="grid items-start gap-5 xl:grid-cols-2">
                <Panel title={onTrial ? 'Free trial' : 'Your plan'} action={<StatusLabel status={status} />}>
                  <p className="leading-6">
                    {onTrial ? (
                      <>
                        Your free trial ends on <strong className="font-medium">{formatDate(trialEndsOn)}</strong>
                        {daysLeft === 0 ? ', which is today.' : `, ${count(daysLeft, 'day')} from now.`}
                      </>
                    ) : (
                      `Your free trial ended on ${formatDate(trialEndsOn)}.`
                    )}
                  </p>
                  <div className="mt-5">
                    <StudentLimit subscription={subscription} />
                  </div>
                </Panel>
                <Panel title="Pay">
                  <PayBox subscription={subscription} />
                </Panel>
              </div>
              <Panel title="Compare plans">
                {payPlan.id !== plan.id && <p className="mb-4 leading-6 text-soft">{payPlan.name} starts with your next payment.</p>}
                <PlanList subscription={subscription} />
              </Panel>
            </div>
          )
        }}
      </Loaded>
    </>
  )
}
